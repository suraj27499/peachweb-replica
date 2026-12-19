import { Component, computed, inject } from '@angular/core';
import { AssetLoaderService } from '../../../core/services/asset-loader.service';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';

@Component({
  selector: 'app-preloader',
  standalone: true,
  template: `
    <div class="preloader" [class.hidden]="loader.done()" aria-hidden="true">
      <div class="orb"></div>
      <p class="step">{{ step() }}…</p>
      <p class="pct">{{ loader.progress() }}%</p>
      <div class="bar"><span [style.width.%]="loader.progress()"></span></div>
    </div>
  `,
  styles: [
    `
      .preloader {
        position: fixed;
        inset: 0;
        z-index: 100;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1rem;
        background: radial-gradient(ellipse at 50% 40%, #0a2e4a 0%, #050816 70%);
        transition: opacity 0.9s ease, visibility 0.9s;
      }
      .preloader.hidden {
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
      }
      .orb {
        width: 72px;
        height: 72px;
        border-radius: 50% 50% 46% 54%;
        background: radial-gradient(circle at 35% 30%, rgba(254, 180, 123, 0.95), rgba(236, 72, 153, 0.75) 55%, rgba(56, 189, 248, 0.5));
        filter: blur(0.5px);
        box-shadow: 0 0 60px rgba(236, 72, 153, 0.55), 0 0 120px rgba(56, 189, 248, 0.35);
        animation: pulse 1.6s ease-in-out infinite;
      }
      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.12, 0.94); }
      }
      .step {
        color: #e2e8f0;
        font-size: 1.05rem;
        letter-spacing: 0.02em;
        margin: 0;
      }
      .pct {
        color: #7dd3fc;
        font-size: 2.4rem;
        font-weight: 800;
        margin: 0;
        font-variant-numeric: tabular-nums;
      }
      .bar {
        width: min(280px, 70vw);
        height: 4px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.12);
        overflow: hidden;
      }
      .bar span {
        display: block;
        height: 100%;
        border-radius: inherit;
        background: linear-gradient(90deg, #ff7e5f, #feb47b, #ec4899);
        transition: width 0.15s linear;
      }
    `,
  ],
})
export class PreloaderComponent {
  protected readonly loader = inject(AssetLoaderService);
  protected readonly step = computed(
    () => PEACHWEB_CONFIG.preloaderSteps[this.loader.stepIndex()],
  );
}
