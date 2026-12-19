import { Injectable, NgZone, inject, signal } from '@angular/core';
import * as THREE from 'three';
import { PEACHWEB_CONFIG } from '../config/peachweb-site.config';

/** Never trap the visitor behind the preloader: force-finish after this. */
const STALL_TIMEOUT_MS = 10_000;

/**
 * Tracks asset readiness for the preloader. The default scene is fully
 * procedural, so when no external .glb/HDRI is configured the steps advance
 * as each subsystem is prepared; if asset URLs are set in the config, a
 * THREE.LoadingManager reports their real progress. Either way a stall
 * timeout (and the preloader's "Need help?" pill, via skip()) guarantees
 * the loader always dismisses.
 */
@Injectable({ providedIn: 'root' })
export class AssetLoaderService {
  private readonly zone = inject(NgZone);

  readonly progress = signal(0);
  readonly stepIndex = signal(0);
  readonly done = signal(false);

  private finishFn: (() => void) | null = null;

  /** Dismiss the preloader immediately (e.g. "Need help?" pill). */
  skip(): void {
    this.finishFn?.();
  }

  load(): Promise<void> {
    const steps = PEACHWEB_CONFIG.preloaderSteps;
    const { customJellyfishGlbUrl, hdriUrl } = PEACHWEB_CONFIG.assets;
    const external = [customJellyfishGlbUrl, hdriUrl].filter(Boolean) as string[];

    return new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(stallTimer);
        this.zone.run(() => {
          this.progress.set(100);
          this.stepIndex.set(steps.length - 1);
          this.done.set(true);
        });
        resolve();
      };
      this.finishFn = finish;
      const stallTimer = setTimeout(finish, STALL_TIMEOUT_MS);

      if (external.length > 0) {
        const manager = new THREE.LoadingManager();
        manager.onProgress = (_url, loaded, total) => {
          const pct = Math.round((loaded / Math.max(total, 1)) * 100);
          this.progress.set(pct);
          this.stepIndex.set(Math.min(steps.length - 1, Math.floor((pct / 100) * steps.length)));
        };
        manager.onLoad = finish;
        manager.onError = () => finish(); // fall back to procedural scene
        const loader = new THREE.FileLoader(manager);
        external.forEach((url) => loader.load(url, () => undefined, undefined, () => undefined));
        return;
      }

      // Procedural path: advance through the staged steps, paced so each
      // status line is readable as it cycles (~1.8s total).
      this.zone.runOutsideAngular(() => {
        let pct = 0;
        const tick = () => {
          if (settled) return;
          pct = Math.min(100, pct + 3 + Math.random() * 5);
          this.zone.run(() => {
            this.progress.set(Math.floor(pct));
            this.stepIndex.set(
              Math.min(steps.length - 1, Math.floor((pct / 100) * steps.length)),
            );
          });
          if (pct >= 100) {
            finish();
          } else {
            setTimeout(tick, 90);
          }
        };
        tick();
      });
    });
  }
}
