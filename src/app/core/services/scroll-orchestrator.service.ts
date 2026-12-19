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
  private started = false;
  private watchdog: ReturnType<typeof setTimeout> | null = null;
  private cancelWatchdogOnGesture: (() => void) | null = null;

  readonly progress = signal(0);
  readonly velocity = signal(0);
  readonly scrolled = signal(false);
  readonly scrollingDown = signal(true);

  start(): void {
    if (this.started) return;
    this.started = true;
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
      // Tiny handle for the Playwright audit, mirroring __peachwebEngine.
      (window as unknown as Record<string, unknown>)['__peachwebScroll'] = this;
    });
  }

  private onNativeScroll = (): void => {
    const limit = document.documentElement.scrollHeight - window.innerHeight;
    const progress = limit > 0 ? window.scrollY / limit : 0;
    this.engine.setScrollTargets(progress, 0);
    this.progress.set(progress);
    this.scrolled.set(window.scrollY > 40);
  };

  /**
   * Smooth-scroll to a section anchor (72px navbar offset).
   *
   * Two failure modes are handled genuinely, not just in tests:
   * 1. Desync: Lenis tracks its own animatedScroll, which only resyncs on
   *    native scroll events. A programmatic/native jump (scrollbar drag,
   *    keyboard, browser find, anchor) whose scroll event has not been
   *    processed yet leaves animatedScroll stale, so Lenis computes the
   *    target from the wrong origin — and can even early-return when the
   *    clamped target equals its stale targetScroll, scrolling nowhere.
   *    reset() resyncs Lenis to the actual scroll position first.
   * 2. Stall: the animation is driven from the gsap ticker / rAF. If frames
   *    starve (heavy WebGL frame, throttled/background tab, software
   *    rendering), a 1.4s animation may not tick at all and the CTA appears
   *    dead. A watchdog lands the user on the destination natively if the
   *    smooth scroll has not arrived shortly after its duration; any user
   *    scroll gesture cancels the watchdog so it never fights the user.
   * Reduced motion: no Lenis is created and the jump is instant.
   */
  scrollTo(target: string): void {
    const el = target === '#top' ? null : document.querySelector(target);
    if (target !== '#top' && !el) return;
    const limit = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const desired = Math.min(
      limit,
      Math.max(0, (el ? el.getBoundingClientRect().top + window.scrollY : 0) - 72),
    );
    this.clearWatchdog();

    if (!this.lenis) {
      window.scrollTo({
        top: desired,
        behavior: this.engine.reducedMotion ? 'auto' : 'smooth',
      });
      if (!this.engine.reducedMotion) this.armWatchdog(desired, 1600);
      return;
    }

    this.lenis.reset();
    this.lenis.scrollTo(el ?? 0, {
      offset: -72,
      duration: 1.4,
      onComplete: () => this.clearWatchdog(),
    });
    this.armWatchdog(desired, 1600);
  }

  private armWatchdog(desired: number, delayMs: number): void {
    const cancel = () => this.clearWatchdog();
    this.cancelWatchdogOnGesture = cancel;
    window.addEventListener('wheel', cancel, { passive: true, once: true });
    window.addEventListener('touchmove', cancel, { passive: true, once: true });
    window.addEventListener('keydown', cancel, { once: true });
    this.watchdog = setTimeout(() => {
      this.clearWatchdog();
      if (Math.abs(window.scrollY - desired) <= 4) return;
      // Smooth scroll stalled: fall back to a native instant jump, then
      // resync Lenis so its state matches where the page actually is.
      window.scrollTo({ top: desired, behavior: 'instant' as ScrollBehavior });
      this.lenis?.reset();
    }, delayMs);
  }

  private clearWatchdog(): void {
    if (this.watchdog) clearTimeout(this.watchdog);
    this.watchdog = null;
    if (this.cancelWatchdogOnGesture) {
      window.removeEventListener('wheel', this.cancelWatchdogOnGesture);
      window.removeEventListener('touchmove', this.cancelWatchdogOnGesture);
      window.removeEventListener('keydown', this.cancelWatchdogOnGesture);
      this.cancelWatchdogOnGesture = null;
    }
  }

  destroy(): void {
    this.clearWatchdog();
    this.started = false;
    if (this.tickerFn) gsap.ticker.remove(this.tickerFn);
    this.tickerFn = null;
    this.lenis?.destroy();
    this.lenis = null;
    window.removeEventListener('scroll', this.onNativeScroll);
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  }
}
