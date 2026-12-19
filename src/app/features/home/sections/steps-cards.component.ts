import { Component, inject, signal } from '@angular/core';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';
import { WebglEngineService } from '../../../core/services/webgl-engine.service';

/**
 * The original's Step 1–3 visual cards, reused by the intro section and
 * again under Experts. Hovering a card raises the scene glow, preserving
 * the old features-bento hover behaviour.
 */
@Component({
  selector: 'app-steps-cards',
  standalone: true,
  template: `
    <ol class="steps">
      @for (step of config.steps; track step.title; let i = $index) {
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
                <span class="avatar"></span>
                <span class="line w70"></span>
                <span class="line w45"></span>
                <span class="pill-row"><i></i><i></i><i></i></span>
              }
              @case (1) {
                <span class="swatches"><i class="s1"></i><i class="s2"></i><i class="s3"></i></span>
                <span class="line w70"></span>
                <span class="line w45"></span>
              }
              @default {
                <span class="browser"><i></i><i></i><i></i></span>
                <span class="orb"></span>
                <span class="line w45"></span>
              }
            }
          </div>
          <p class="step-label">Step {{ i + 1 }}</p>
          <h3>{{ step.title }}</h3>
          <p class="body">{{ step.body }}</p>
        </li>
      }
    </ol>
  `,
  styles: [
    `
      .steps{display:grid;grid-template-columns:repeat(3,1fr);gap:1.1rem;
        margin:2.6rem 0 0;padding:0;list-style:none}
      .step-card{padding:1.35rem;border-radius:20px;color:#fff;
        border:1px solid rgba(255,255,255,.11);
        background:radial-gradient(120% 90% at 85% -10%,rgba(255,158,125,.28),transparent 55%),
          linear-gradient(165deg,#2a1e63,#150b45 68%,#0d0630);
        box-shadow:0 26px 60px rgba(4,4,36,.42);
        transition:transform .35s ease,border-color .35s ease}
      .step-card:nth-child(2){background:radial-gradient(120% 90% at 85% -10%,rgba(0,240,255,.26),transparent 55%),
          linear-gradient(165deg,#1d2a6e,#120a4a 68%,#0b0630)}
      .step-card:nth-child(3){background:radial-gradient(120% 90% at 85% -10%,rgba(177,140,255,.32),transparent 55%),
          linear-gradient(165deg,#331e6e,#180b4d 68%,#0e0633)}
      .step-card.active{transform:translateY(-6px);border-color:rgba(255,255,255,.38)}
      .visual{position:relative;height:112px;border-radius:14px;margin-bottom:1.15rem;
        overflow:hidden;padding:.95rem;display:flex;flex-direction:column;gap:.6rem;
        background:radial-gradient(circle at 78% 18%,rgba(255,255,255,.22),transparent 55%),
          linear-gradient(155deg,rgba(255,255,255,.12),rgba(10,5,44,.55) 78%);
        border:1px solid rgba(255,255,255,.13)}
      .avatar{width:38px;height:38px;border-radius:50%;
        background:radial-gradient(circle at 35% 30%,#fff,#ffb59e 58%,#ff7eb6);
        box-shadow:0 0 24px rgba(255,126,182,.55)}
      .line{display:block;height:8px;border-radius:999px;background:rgba(255,255,255,.34)}
      .line.w70{width:70%}.line.w45{width:45%}
      .pill-row{display:flex;gap:.45rem;margin-top:auto}
      .pill-row i{width:48px;height:19px;border-radius:999px;
        border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.09)}
      .swatches{display:flex;gap:.55rem}
      .swatches i{width:50px;height:62px;border-radius:11px;
        border:1px solid rgba(255,255,255,.28)}
      .swatches .s1{background:linear-gradient(160deg,#00f0ff,#20174e)}
      .swatches .s2{background:linear-gradient(160deg,#ffb59e,#ff6b9d)}
      .swatches .s3{background:linear-gradient(160deg,#b18cff,#120644)}
      .browser{display:flex;gap:.4rem}
      .browser i{width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.5)}
      .orb{position:absolute;width:72px;height:72px;border-radius:50% 50% 46% 54%;
        right:10%;top:24%;
        background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.95),rgba(177,140,255,.55) 55%,transparent 78%);
        box-shadow:0 0 40px rgba(177,140,255,.6)}
      .step-label{color:#ffb59e;font-size:.76rem;font-weight:700;letter-spacing:.15em;
        text-transform:uppercase;margin:0}
      .step-card:nth-child(2) .step-label{color:#7df3ff}
      .step-card:nth-child(3) .step-label{color:#cdb8ff}
      h3{color:#fff;margin:.5rem 0;font-size:1.24rem;font-weight:600;letter-spacing:-.02em}
      .body{color:rgba(255,255,255,.74);line-height:1.6;margin:0;font-size:.97rem}
      @media (max-width:900px){.steps{grid-template-columns:1fr}}
    `,
  ],
})
export class StepsCardsComponent {
  protected readonly config = PEACHWEB_CONFIG;
  protected readonly hovered = signal(-1);
  private readonly engine = inject(WebglEngineService);

  protected hover(index: number): void {
    this.hovered.set(index);
    // Hovering a card morphs the crystal cluster's glow 0.6 -> 1.4.
    this.engine.setGlow(index >= 0 ? 1.4 : 0.6);
  }
}
