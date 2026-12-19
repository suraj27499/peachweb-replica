import { Component, computed, inject } from '@angular/core';
import { AssetLoaderService } from '../../../core/services/asset-loader.service';
import { ScrollOrchestratorService } from '../../../core/services/scroll-orchestrator.service';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';

/**
 * Full-screen black preloader matching the live site: centred gradient
 * lowercase "peachweb" wordmark with a round peach mark + leaf (own SVG),
 * cycling status lines, a dotted circular spinner near the bottom centre
 * and a "Need help?" pill bottom-right. Progress keeps real semantics via
 * role="progressbar"; the help pill (and the loader's stall timeout) mean
 * nobody is trapped if loading stalls.
 */
@Component({
  selector: 'app-preloader',
  standalone: true,
  template: `
    <div
      class="preloader"
      [class.hidden]="loader.done()"
      [attr.aria-hidden]="loader.done() ? true : null"
      [inert]="loader.done()"
    >
      <div class="centre">
        <p class="wordmark">
          <svg class="peach-mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="loader-peach" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#ffd9a8" />
                <stop offset="0.45" stop-color="#ffab8a" />
                <stop offset="1" stop-color="#ff7eb0" />
              </linearGradient>
              <linearGradient id="loader-leaf" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0" stop-color="#2fd4c4" />
                <stop offset="1" stop-color="#8fe388" />
              </linearGradient>
            </defs>
            <!-- leaf -->
            <path
              d="M34 14c4.5-6.5 12-9.5 19-9-.4 7-3.6 13.6-10.4 16.6C37.4 24 33 20.4 34 14Z"
              fill="url(#loader-leaf)"
            />
            <!-- stem -->
            <path
              d="M32 20c.2-3.4 1.2-6.2 3-8.6"
              fill="none"
              stroke="#c97b5a"
              stroke-width="2.6"
              stroke-linecap="round"
            />
            <!-- round peach fruit -->
            <path
              d="M32 20c3.2-2.6 8-3.4 12.4-1.6C52.6 21.8 57 29.6 55.4 38.6 53.6 49.4 44.6 57 34.8 57.6c-1 .1-1.9.1-2.8 0C22.2 57 13.2 49.4 11.4 38.6 9.8 29.6 14.2 21.8 22.4 18.4c4.4-1.8 9.2-1 12.4 1.6Z"
              fill="url(#loader-peach)"
            />
            <!-- cleft -->
            <path
              d="M32 21.5c-2.8 4.6-4 10-3.4 16 .5 5.6 2.2 10.6 4.6 14.6"
              fill="none"
              stroke="rgba(190,80,90,0.45)"
              stroke-width="2.4"
              stroke-linecap="round"
            />
            <!-- highlight -->
            <ellipse cx="22" cy="31" rx="5.5" ry="8" fill="rgba(255,255,255,0.35)" transform="rotate(-18 22 31)" />
          </svg>
          <span class="wordmark-text">{{ config.brand.wordmark }}</span>
        </p>
        <p class="step" role="status" aria-live="polite">{{ step() }}…</p>
      </div>

      <div
        class="spinner-wrap"
        role="progressbar"
        aria-label="Loading"
        aria-valuemin="0"
        aria-valuemax="100"
        [attr.aria-valuenow]="loader.progress()"
      >
        <svg class="spinner" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          @for (dot of dots; track dot.angle) {
            <circle
              cx="24"
              cy="5"
              r="2.6"
              fill="#f6f5ff"
              [attr.opacity]="dot.opacity"
              [attr.transform]="'rotate(' + dot.angle + ' 24 24)'"
            />
          }
        </svg>
        <span class="sr-only">{{ loader.progress() }}%</span>
      </div>

      <button type="button" class="help-pill" (click)="needHelp()">
        {{ config.brand.needHelp }}
      </button>
    </div>
  `,
  styles: [
    `
      .preloader {
        position: fixed;
        inset: 0;
        z-index: 100;
        background: #000;
        transition: opacity 0.9s ease, visibility 0.9s;
      }
      .preloader.hidden {
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
      }
      .centre {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1.1rem;
        padding: 1.5rem;
        text-align: center;
      }
      .wordmark {
        display: flex;
        align-items: center;
        gap: 0.35em;
        margin: 0;
        font-size: clamp(2.7rem, 9vw, 4.6rem);
        line-height: 1;
      }
      .peach-mark {
        width: 1.05em;
        height: 1.05em;
        flex: none;
        filter: drop-shadow(0 6px 22px rgba(255, 126, 176, 0.35));
      }
      .wordmark-text {
        font-weight: 800;
        letter-spacing: -0.045em;
        background: linear-gradient(
          92deg,
          #38e1ff 0%,
          #8fd8ff 22%,
          #c3b3ff 46%,
          #ff8fc7 72%,
          #ffb59e 100%
        );
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
      .step {
        color: rgba(246, 245, 255, 0.78);
        font-size: 1.02rem;
        font-weight: 400;
        letter-spacing: 0.01em;
        margin: 0;
        min-height: 1.55em;
      }
      .spinner-wrap {
        position: absolute;
        left: 50%;
        bottom: max(2.2rem, env(safe-area-inset-bottom));
        transform: translateX(-50%);
        width: 46px;
        height: 46px;
      }
      .spinner {
        width: 100%;
        height: 100%;
        animation: spin 1.15s linear infinite;
      }
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
      .help-pill {
        position: absolute;
        right: max(1.4rem, env(safe-area-inset-right));
        bottom: max(1.4rem, env(safe-area-inset-bottom));
        padding: 0.65rem 1.25rem;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: rgba(255, 255, 255, 0.08);
        color: #fff;
        font: inherit;
        font-size: 0.95rem;
        font-weight: 600;
        cursor: pointer;
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        transition: background 0.25s ease, border-color 0.25s ease;
      }
      .help-pill:hover {
        background: rgba(255, 255, 255, 0.16);
        border-color: rgba(255, 255, 255, 0.5);
      }
      .help-pill:focus-visible {
        outline: 2px solid #00f0ff;
        outline-offset: 3px;
      }
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      @media (prefers-reduced-motion: reduce) {
        .spinner { animation: none; }
      }
    `,
  ],
})
export class PreloaderComponent {
  protected readonly config = PEACHWEB_CONFIG;
  protected readonly loader = inject(AssetLoaderService);
  private readonly scroll = inject(ScrollOrchestratorService);

  /** Twelve spinner dots fading around the circle. */
  protected readonly dots = Array.from({ length: 12 }, (_, i) => ({
    angle: i * 30,
    opacity: 0.15 + (i / 11) * 0.85,
  }));

  protected readonly step = computed(
    () => PEACHWEB_CONFIG.preloaderSteps[this.loader.stepIndex()],
  );

  /** "Need help?" dismisses the loader and heads to the experts/contact band. */
  protected needHelp(): void {
    this.loader.skip();
    setTimeout(() => this.scroll.scrollTo('#experts'), 400);
  }
}
