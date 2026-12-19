import { Component } from '@angular/core';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';

/**
 * Dark navy keyword section: a tall portrait card with a CSS/SVG jellyfish
 * sea scene in the centre, keyword marquees streaming around it (top row
 * leftward, bottom row rightward). Lists are duplicated for seamless loops
 * — copies aria-hidden — and motion pauses under prefers-reduced-motion.
 */
@Component({
  selector: 'app-keyword-marquee',
  standalone: true,
  template: `
    <section class="marquee" aria-label="What PeachWeb sites deliver">
      <div class="track track-a" aria-hidden="false">
        @for (copy of copies; track copy) {
          <ul class="row" [attr.aria-hidden]="copy === 1 ? true : null">
            @for (keyword of keywordsA; track keyword; let i = $index) {
              <li class="keyword" [class.accent]="i % 2 === 1">
                {{ keyword }}<span class="dot" aria-hidden="true"></span>
              </li>
            }
          </ul>
        }
      </div>

      <div class="sea-card" data-interactive aria-hidden="true">
        <span class="rays"></span>
        <svg class="jelly" viewBox="0 0 200 300" fill="none">
          <defs>
            <radialGradient id="jellydome" cx="0.38" cy="0.3" r="0.9">
              <stop offset="0" stop-color="#ffe3f1" />
              <stop offset="0.45" stop-color="#ff9ecb" />
              <stop offset="1" stop-color="#b45fd0" />
            </radialGradient>
            <linearGradient id="jellytent" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#ff9ecb" stop-opacity="0.9" />
              <stop offset="1" stop-color="#5fd8f2" stop-opacity="0.15" />
            </linearGradient>
          </defs>
          <g stroke="url(#jellytent)" stroke-width="5" stroke-linecap="round" fill="none">
            <path d="M52 118c-8 34 8 52-2 84-7 24 4 40-2 62" />
            <path d="M78 126c-6 32 8 48 0 78-6 24 5 38 0 58" />
            <path d="M104 128c-4 30 8 46 2 74-5 24 5 36 2 56" />
            <path d="M128 124c-4 30 9 46 3 76-5 23 5 36 1 54" />
            <path d="M150 116c-2 32 10 48 5 78-4 22 5 36 2 54" />
          </g>
          <path d="M100 22c40 0 66 30 66 68 0 14-8 22-20 22-9 0-12-7-22-7s-13 7-24 7-14-7-24-7-13 7-22 7c-12 0-20-8-20-22 0-38 26-68 66-68Z"
            fill="url(#jellydome)" opacity="0.94" />
          <ellipse cx="76" cy="58" rx="22" ry="14" fill="#ffffff" opacity="0.55" transform="rotate(-18 76 58)" />
          <path d="M52 96c14 10 30 15 48 15s34-5 48-15" stroke="#fff0f8" stroke-width="4"
            stroke-linecap="round" opacity="0.7" fill="none" />
        </svg>
        <span class="bubble sb1"></span>
        <span class="bubble sb2"></span>
        <span class="bubble sb3"></span>
        <span class="bubble sb4"></span>
        <span class="sea-floor"></span>
      </div>

      <div class="track track-b">
        @for (copy of copies; track copy) {
          <ul class="row" aria-hidden="true">
            @for (keyword of keywordsB; track keyword; let i = $index) {
              <li class="keyword" [class.accent]="i % 2 === 0">
                {{ keyword }}<span class="dot" aria-hidden="true"></span>
              </li>
            }
          </ul>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .marquee {
        position: relative;
        overflow: hidden;
        padding: 6.5rem 0;
        background:
          radial-gradient(ellipse 70% 55% at 50% 42%, rgba(20, 90, 150, 0.4), transparent 68%),
          linear-gradient(180deg, #06122e 0%, #071a38 55%, #06122e 100%);
      }
      .track {
        position: absolute;
        left: 0;
        display: flex;
        width: max-content;
        z-index: 1;
        mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent);
        -webkit-mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent);
      }
      .track-a { top: 13%; animation: marquee-left 38s linear infinite; }
      .track-b { bottom: 11%; animation: marquee-right 44s linear infinite; }
      .marquee:hover .track { animation-play-state: paused; }
      @keyframes marquee-left { to { transform: translateX(-50%); } }
      @keyframes marquee-right {
        from { transform: translateX(-50%); }
        to { transform: translateX(0); }
      }
      .row {
        display: flex;
        align-items: center;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .keyword {
        display: flex;
        align-items: center;
        gap: 2.4rem;
        padding-right: 2.4rem;
        white-space: nowrap;
        color: rgba(246, 245, 255, 0.94);
        font-size: clamp(2rem, 4.6vw, 3.6rem);
        font-weight: 250;
        letter-spacing: -0.025em;
        line-height: 1.15;
        text-shadow: 0 6px 34px rgba(0, 20, 60, 0.65);
      }
      .keyword.accent {
        font-family: 'Instrument Serif', Georgia, serif;
        font-style: italic;
        font-weight: 400;
        color: #c3b3ff;
      }
      .dot {
        width: 10px; height: 10px; flex: none;
        border-radius: 50%;
        background: linear-gradient(135deg, #00f0ff, #ff8fc7);
        box-shadow: 0 0 16px rgba(0, 240, 255, 0.6);
      }
      /* Central portrait sea card */
      .sea-card {
        position: relative;
        z-index: 2;
        width: min(370px, 80vw);
        aspect-ratio: 3 / 4.35;
        margin: 0 auto;
        border-radius: 30px;
        overflow: hidden;
        border: 1px solid rgba(160, 225, 255, 0.35);
        background:
          radial-gradient(ellipse 90% 46% at 50% -6%, rgba(140, 230, 255, 0.5), transparent 62%),
          radial-gradient(circle at 50% 44%, rgba(255, 158, 203, 0.34), transparent 58%),
          linear-gradient(180deg, #0d4a7a 0%, #0a3565 42%, #061c42 100%);
        box-shadow: 0 44px 100px rgba(1, 6, 26, 0.75), inset 0 1px 0 rgba(255,255,255,.35);
      }
      .rays {
        position: absolute;
        inset: -20% -30% auto;
        height: 72%;
        background: conic-gradient(from 168deg at 50% -10%,
          transparent 0deg, rgba(190, 240, 255, 0.2) 9deg, transparent 18deg,
          rgba(190, 240, 255, 0.14) 27deg, transparent 36deg,
          rgba(190, 240, 255, 0.2) 45deg, transparent 54deg);
        filter: blur(3px);
      }
      .jelly {
        position: absolute;
        left: 50%;
        top: 9%;
        width: 66%;
        transform: translateX(-50%);
        filter: drop-shadow(0 18px 34px rgba(255, 120, 190, 0.45));
        animation: drift 6s ease-in-out infinite;
      }
      @keyframes drift {
        0%, 100% { transform: translateX(-50%) translateY(0) rotate(-1.5deg); }
        50% { transform: translateX(-50%) translateY(-14px) rotate(1.5deg); }
      }
      .bubble {
        position: absolute;
        border-radius: 50%;
        border: 1px solid rgba(190, 240, 255, 0.7);
        background: radial-gradient(circle at 32% 28%, rgba(255,255,255,.95), rgba(160,225,255,.12) 62%);
        animation: rise 6s ease-in-out infinite;
      }
      .sb1 { left: 13%; bottom: 26%; width: 24px; height: 24px; }
      .sb2 { left: 22%; bottom: 14%; width: 14px; height: 14px; animation-delay: -2s; }
      .sb3 { right: 14%; bottom: 34%; width: 18px; height: 18px; animation-delay: -3.5s; }
      .sb4 { right: 24%; bottom: 18%; width: 11px; height: 11px; animation-delay: -1s; }
      @keyframes rise {
        0%, 100% { transform: translateY(0); opacity: 0.75; }
        50% { transform: translateY(-22px); opacity: 1; }
      }
      .sea-floor {
        position: absolute;
        left: -16%; right: -16%; bottom: -13%;
        height: 30%;
        border-radius: 50% 50% 0 0;
        background:
          radial-gradient(circle at 24% 8%, rgba(255, 158, 122, 0.55), transparent 34%),
          radial-gradient(circle at 78% 4%, rgba(95, 242, 221, 0.4), transparent 30%),
          linear-gradient(180deg, #123a5e, #081c3a);
      }
      @media (max-width: 640px) {
        .marquee { padding: 5rem 0; }
        .track-a { top: 7%; }
        .track-b { bottom: 6%; }
      }
      @media (prefers-reduced-motion: reduce) {
        .track, .jelly, .bubble { animation: none; }
      }
    `,
  ],
})
export class KeywordMarqueeComponent {
  /** Two copies of each row for the seamless -50% loop. */
  protected readonly copies = [0, 1];
  /** First five keywords stream above the card, last five below it. */
  protected readonly keywordsA = PEACHWEB_CONFIG.marqueeKeywords.slice(0, 5);
  protected readonly keywordsB = PEACHWEB_CONFIG.marqueeKeywords.slice(5);
}
