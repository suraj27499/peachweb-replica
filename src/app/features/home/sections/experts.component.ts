import { Component, inject, signal } from '@angular/core';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';
import { ScrollOrchestratorService } from '../../../core/services/scroll-orchestrator.service';
import { WebglEngineService } from '../../../core/services/webgl-engine.service';

/**
 * Experts block: left-aligned huge thin heading, Book a Call + See Pricing,
 * then the three steps again as larger visual cards built locally here
 * (theme thumbnail grid / skeleton form / dark site preview) so the shared
 * intro steps-cards component stays untouched. Hover raises scene glow.
 */
@Component({
  selector: 'app-experts',
  standalone: true,
  template: `
    <section class="section experts" id="experts">
      <h2>
        Get your 3D Website
        <span class="accent">with our Experts.</span>
      </h2>
      <p class="body">{{ config.experts.body }}</p>
      <div class="cta-row">
        <a class="btn ghost large" href="#start" (click)="go($event, '#start')">Book a Call</a>
        <a class="btn primary large" href="#start" (click)="go($event, '#start')">See Pricing</a>
      </div>

      <ol class="steps">
        @for (step of steps; track step.title; let i = $index) {
          <li
            class="card step-card"
            data-interactive
            [attr.data-hover-index]="i"
            [class.active]="hovered() === i"
            (mouseenter)="hover(i)"
            (mouseleave)="hover(-1)"
          >
            <div class="visual" [attr.data-step]="i" aria-hidden="true">
              @switch (i) {
                @case (0) {
                  <span class="theme-grid">
                    <i class="t1"></i><i class="t2"></i><i class="t3"></i><i class="t4"></i>
                  </span>
                }
                @case (1) {
                  <span class="form-mock">
                    <span class="avatar"></span>
                    <span class="field w85"></span>
                    <span class="field w65"></span>
                    <span class="field w75"></span>
                    <span class="choice-row"><i class="on"></i><i></i><i></i></span>
                    <span class="submit"></span>
                  </span>
                }
                @default {
                  <span class="site-preview">
                    <span class="chrome"><i></i><i></i><i></i></span>
                    <span class="preview-orb"></span>
                    <span class="preview-ring"></span>
                    <span class="preview-line w55"></span>
                    <span class="preview-line w38"></span>
                    <span class="preview-pill"></span>
                  </span>
                }
              }
            </div>
            <p class="step-label">Step {{ i + 1 }}</p>
            <h3>{{ step.title }}</h3>
            <p class="step-body">{{ step.body }}</p>
          </li>
        }
      </ol>
    </section>
  `,
  styles: [
    `
      h2 {
        max-width: 820px;
        font-size: clamp(2.6rem, 5.6vw, 4.9rem);
        font-weight: 250;
        line-height: 1.06;
        letter-spacing: -0.032em;
      }
      .accent {
        font-family: 'Instrument Serif', Georgia, serif;
        font-style: italic;
        font-weight: 400;
        letter-spacing: -0.01em;
      }
      .body {
        color: rgba(240, 242, 255, 0.8);
        line-height: 1.65;
        max-width: 640px;
        font-size: 1.1rem;
        margin: 1.3rem 0 0;
      }
      .cta-row { display: flex; gap: 0.8rem; flex-wrap: wrap; margin-top: 2.1rem; }
      .steps {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1.3rem;
        margin: 3.4rem 0 0;
        padding: 0;
        list-style: none;
      }
      .step-card {
        padding: 1.7rem;
        border-radius: 26px;
        border: 1px solid rgba(195, 179, 255, 0.22);
        background: linear-gradient(170deg, rgba(42, 26, 99, 0.72), rgba(18, 10, 52, 0.82));
        box-shadow: 0 28px 64px rgba(3, 1, 20, 0.5);
        transition: transform 0.4s ease, border-color 0.4s ease;
      }
      .step-card.active {
        transform: translateY(-8px);
        border-color: rgba(0, 240, 255, 0.55);
      }
      .visual {
        position: relative;
        height: 300px;
        border-radius: 18px;
        margin-bottom: 1.7rem;
        overflow: hidden;
        padding: 1.2rem;
        border: 1px solid rgba(255, 255, 255, 0.13);
        background:
          radial-gradient(circle at 80% 14%, rgba(0, 240, 255, 0.3), transparent 55%),
          linear-gradient(158deg, rgba(255, 255, 255, 0.1), rgba(14, 7, 46, 0.72) 78%);
      }
      /* Step 1: 2x2 theme thumbnails */
      .theme-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.8rem;
        height: 100%;
      }
      .theme-grid i {
        position: relative;
        border-radius: 14px;
        border: 1px solid rgba(255, 255, 255, 0.28);
        overflow: hidden;
      }
      .theme-grid i::after {
        content: '';
        position: absolute;
        right: 14%; top: 16%;
        width: 42%; aspect-ratio: 1;
        border-radius: 50% 50% 46% 54%;
        background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.95), rgba(255,255,255,.18) 62%, transparent 78%);
      }
      .theme-grid .t1 { background: linear-gradient(155deg, #00c8e0, #173a7a); }
      .theme-grid .t2 { background: linear-gradient(155deg, #b18cff, #2a1160); }
      .theme-grid .t3 { background: linear-gradient(155deg, #ffb59e, #8a2a5e); }
      .theme-grid .t4 { background: linear-gradient(155deg, #5ff2dd, #0d4a5e); }
      /* Step 2: skeleton form mockup */
      .form-mock { display: flex; flex-direction: column; gap: 0.85rem; height: 100%; }
      .avatar {
        width: 54px; height: 54px; border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #fff, rgba(0, 240, 255, 0.65) 60%, transparent 80%);
        box-shadow: 0 0 30px rgba(0, 240, 255, 0.55);
      }
      .field {
        display: block; height: 34px; border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.3);
        background: rgba(255, 255, 255, 0.09);
        position: relative;
      }
      .field::after {
        content: ''; position: absolute; left: 12px; top: 50%;
        width: 44%; height: 8px; border-radius: 999px;
        transform: translateY(-50%);
        background: rgba(255, 255, 255, 0.42);
      }
      .field.w85 { width: 85%; } .field.w65 { width: 65%; } .field.w75 { width: 75%; }
      .choice-row { display: flex; gap: 0.55rem; }
      .choice-row i {
        width: 66px; height: 26px; border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.35);
        background: rgba(255, 255, 255, 0.07);
      }
      .choice-row i.on { background: #fff; border-color: #fff; }
      .submit {
        margin-top: auto; width: 128px; height: 38px;
        border-radius: 999px;
        background: linear-gradient(90deg, #00e2ff, #6e5bff);
        box-shadow: 0 12px 28px rgba(0, 200, 255, 0.35);
      }
      /* Step 3: dark site preview */
      .site-preview {
        position: absolute; inset: 1.2rem;
        border-radius: 14px;
        overflow: hidden;
        padding: 1rem;
        background:
          radial-gradient(circle at 74% 24%, rgba(255, 143, 199, 0.5), transparent 52%),
          radial-gradient(circle at 18% 86%, rgba(0, 226, 255, 0.4), transparent 52%),
          linear-gradient(160deg, #1c1149, #07031f 82%);
        border: 1px solid rgba(255, 255, 255, 0.16);
      }
      .chrome { display: flex; gap: 6px; }
      .chrome i { width: 10px; height: 10px; border-radius: 50%; background: rgba(255,255,255,.5); }
      .preview-orb {
        position: absolute; right: 14%; top: 22%;
        width: 108px; height: 108px;
        border-radius: 50% 50% 46% 54%;
        background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.95), rgba(255,143,199,.55) 55%, transparent 76%);
        box-shadow: 0 0 56px rgba(255, 143, 199, 0.7);
      }
      .preview-ring {
        position: absolute; right: 5%; top: 12%;
        width: 176px; height: 176px; border-radius: 50%;
        border: 1px solid rgba(255, 205, 230, 0.5);
      }
      .preview-line {
        display: block; height: 12px; border-radius: 999px;
        background: rgba(255, 255, 255, 0.85); margin-top: 12px;
      }
      .preview-line.w55 { width: 55%; margin-top: 132px; }
      .preview-line.w38 { width: 38%; opacity: 0.6; }
      .preview-pill {
        display: block; width: 108px; height: 32px; margin-top: 20px;
        border-radius: 999px; background: #fff;
      }
      .step-label {
        color: #00f0ff;
        font-size: 0.8rem;
        font-weight: 600;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        margin: 0;
      }
      h3 {
        color: #fff;
        margin: 0.65rem 0 0.6rem;
        font-size: 1.65rem;
        font-weight: 350;
        letter-spacing: -0.02em;
      }
      .step-body { color: rgba(240, 242, 255, 0.76); line-height: 1.6; margin: 0; }
      @media (max-width: 980px) {
        .steps { grid-template-columns: 1fr; }
        .visual { height: 260px; }
      }
    `,
  ],
})
export class ExpertsComponent {
  protected readonly config = PEACHWEB_CONFIG;
  protected readonly hovered = signal(-1);
  private readonly engine = inject(WebglEngineService);
  private readonly scroll = inject(ScrollOrchestratorService);

  protected readonly steps = [
    {
      title: 'Pick Your Theme',
      body: 'Choose from award-calibre 3D themes and templates, then make the look your own.',
    },
    {
      title: 'Tell us About Yourself',
      body: 'Answer a few quick questions so your starting point is tailored to your brand and goals.',
    },
    {
      title: 'Edit & Launch',
      body: 'Swap in your content, fine-tune the scene visually, and publish — no code needed.',
    },
  ];

  protected hover(index: number): void {
    this.hovered.set(index);
    // Hovering a card raises the scene glow, as the shared steps cards do.
    this.engine.setGlow(index >= 0 ? 1.4 : 0.6);
  }

  protected go(event: Event, target: string): void {
    event.preventDefault();
    this.scroll.scrollTo(target);
  }
}
