import { Injectable, NgZone, inject, signal } from '@angular/core';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WebglEngineService } from './webgl-engine.service';

gsap.registerPlugin(ScrollTrigger);

/**
 * Single unified ticker: Lenis smooth scroll, ScrollTrigger updates and the
 * Three.js render all run from one gsap.ticker callback, outside Angular's
 * zone so change detection never fires at 60 Hz.
 */
@Injectable({ providedIn: 'root' })
export class ScrollOrchestratorService {
  private readonly zone = inject(NgZone);
  private readonly engine = inject(WebglEngineService);

  private lenis: Lenis | null = null;
  private tickerFn: ((time: number, deltaTime: number) => void) | null = null;

  readonly progress = signal(0);
  readonly velocity = signal(0);
  readonly scrolled = signal(false);
  readonly scrollingDown = signal(true);

  start(): void {
    if (this.lenis) return;
    this.zone.runOutsideAngular(() => {
      if (!this.engine.reducedMotion) {
        this.lenis = new Lenis({
          duration: 1.25,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });
        this.lenis.on('scroll', (e: { scroll: number; limit: number; velocity: number }) => {
          const progress = e.limit > 0 ? e.scroll / e.limit : 0;
          this.engine.setScrollTargets(progress, e.velocity);
          this.progress.set(progress);
          this.velocity.set(e.velocity);
          const scrolled = e.scroll > 40;
          if (scrolled !== this.scrolled()) {
            this.zone.run(() => this.scrolled.set(scrolled));
          }
          if (Math.abs(e.velocity) > 0.01) this.scrollingDown.set(e.velocity > 0);
          ScrollTrigger.update();
        });
      } else {
        // Reduced motion: native scroll, camera spline frozen in the engine.
        window.addEventListener('scroll', this.onNativeScroll, { passive: true });
        this.onNativeScroll();
      }

      this.tickerFn = (time: number, deltaTime: number) => {
        this.lenis?.raf(time * 1000);
        this.engine.renderFrame(time, Math.min(deltaTime / 1000, 0.05));
      };
      gsap.ticker.add(this.tickerFn);
      gsap.ticker.lagSmoothing(0);
    });
  }

  private onNativeScroll = (): void => {
    const limit = document.documentElement.scrollHeight - window.innerHeight;
    const progress = limit > 0 ? window.scrollY / limit : 0;
    this.engine.setScrollTargets(progress, 0);
    this.progress.set(progress);
    this.scrolled.set(window.scrollY > 40);
  };

  scrollTo(target: string): void {
    if (this.lenis) {
      this.lenis.scrollTo(target, { offset: -72, duration: 1.4 });
    } else {
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  destroy(): void {
    if (this.tickerFn) gsap.ticker.remove(this.tickerFn);
    this.tickerFn = null;
    this.lenis?.destroy();
    this.lenis = null;
    window.removeEventListener('scroll', this.onNativeScroll);
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  }
}
