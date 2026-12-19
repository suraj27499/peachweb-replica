import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';

/**
 * Pastel portal approximation (procedural CSS/SVG only): a tall rounded
 * portal with a dawn gradient sky, purple-pink dunes, reflective water,
 * rising bubbles and a leaping fish silhouette with its reflection,
 * flanked by pale pink panels on the dark navy page. The portal scales
 * down slightly as it travels through the viewport (rAF-throttled,
 * transform-only; static under prefers-reduced-motion).
 */
@Component({
  selector: 'app-pastel-portal',
  standalone: true,
  template: `
    <div class="portal-band" aria-hidden="true">
      <div class="flank flank-left">
        <span class="flank-pill"></span>
        <span class="flank-line w70"></span>
        <span class="flank-line w45"></span>
        <span class="flank-orb"></span>
      </div>

      <div class="portal" #portal>
        <div class="scene">
          <div class="sun"></div>
          <svg class="dunes" viewBox="0 0 600 220" preserveAspectRatio="none" focusable="false">
            <path d="M0 130 C120 70 230 150 350 105 C460 64 540 110 600 88 L600 220 L0 220 Z" fill="#c99bd8" opacity=".75" />
            <path d="M0 168 C110 118 250 182 380 142 C480 112 550 148 600 132 L600 220 L0 220 Z" fill="#9a6fc4" opacity=".9" />
            <path d="M0 198 C140 160 300 208 440 178 C520 162 570 182 600 174 L600 220 L0 220 Z" fill="#6d4ba8" />
          </svg>
          <div class="water">
            <svg class="dunes-reflect" viewBox="0 0 600 220" preserveAspectRatio="none" focusable="false">
              <path d="M0 130 C120 70 230 150 350 105 C460 64 540 110 600 88 L600 220 L0 220 Z" fill="#e7b7dd" />
              <path d="M0 178 C130 128 280 192 420 150 C510 124 560 154 600 142 L600 220 L0 220 Z" fill="#b388d9" />
            </svg>
            <span class="streaks"></span>
          </div>
          <div class="bubbles">
            <span></span><span></span><span></span><span></span>
            <span></span><span></span><span></span><span></span>
          </div>
          <div class="fish-wrap">
            <svg class="fish" viewBox="0 0 220 120" focusable="false">
              <defs>
                <linearGradient id="fish-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="#ff9ec4" />
                  <stop offset=".55" stop-color="#a86fd6" />
                  <stop offset="1" stop-color="#4b3a9e" />
                </linearGradient>
              </defs>
              <path
                d="M16 80C56 30 128 10 176 32l30-20-7 36c9 10 9 20 0 30l8 34-32-22C128 112 56 110 16 80Z"
                fill="url(#fish-grad)"
              />
              <path d="M84 66c14 4 24 14 28 28-16-2-28-12-32-26Z" fill="rgba(255,255,255,.4)" />
              <circle cx="50" cy="62" r="4.5" fill="#fdf2f8" />
            </svg>
            <svg class="fish fish-reflect" viewBox="0 0 220 120" focusable="false">
              <path
                d="M16 80C56 30 128 10 176 32l30-20-7 36c9 10 9 20 0 30l8 34-32-22C128 112 56 110 16 80Z"
                fill="#8a63c9"
              />
            </svg>
            <span class="splash"></span>
            <span class="splash s2"></span>
          </div>
        </div>
      </div>

      <div class="flank flank-right">
        <span class="flank-orb"></span>
        <span class="flank-line w70"></span>
        <span class="flank-line w45"></span>
        <span class="flank-pill"></span>
      </div>
    </div>
  `,
  styles: [
    `
      .portal-band{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;
        gap:clamp(14px,2.4vw,34px)}
      .flank{height:72%;min-height:380px;border-radius:26px;padding:2rem;
        display:flex;flex-direction:column;gap:1rem;overflow:hidden;
        background:linear-gradient(165deg,#fdeef4,#f7d9ec 55%,#eecdf2);
        box-shadow:inset 0 0 0 1px rgba(255,255,255,.55),0 30px 70px rgba(4,4,36,.35)}
      .flank-right{align-items:flex-end;text-align:right}
      .flank-pill{width:92px;height:30px;border-radius:999px;
        background:linear-gradient(92deg,#ff9e7d,#ff7eb6);opacity:.85}
      .flank-line{display:block;height:12px;border-radius:999px;background:rgba(120,70,140,.2)}
      .flank-line.w70{width:70%}.flank-line.w45{width:45%}
      .flank-orb{margin-top:auto;width:150px;height:150px;border-radius:50%;
        background:radial-gradient(circle at 34% 30%,#fff,#f6c6e3 55%,#c99bd8);
        box-shadow:0 24px 50px rgba(168,111,214,.4)}
      .flank-right .flank-orb{margin-top:0;margin-bottom:auto}
      .portal{position:relative;z-index:1;width:min(560px,74vw);
        height:clamp(540px,80svh,740px);border-radius:290px 290px 30px 30px;overflow:hidden;
        box-shadow:0 44px 110px rgba(4,4,36,.55),inset 0 0 0 1px rgba(255,255,255,.5);
        will-change:transform}
      .scene{position:absolute;inset:-5% 0;
        background:linear-gradient(180deg,#fef3f6 0%,#fbe3f1 26%,#f0d2f2 44%,#d9bdf0 56%,#b493dd 62%)}
      .sun{position:absolute;left:50%;top:17%;width:190px;height:190px;
        transform:translateX(-50%);border-radius:50%;
        background:radial-gradient(circle,#fff 0%,#ffe9f4 38%,rgba(255,214,236,.55) 62%,transparent 74%)}
      .dunes{position:absolute;left:0;right:0;top:34%;width:100%;height:26%}
      .water{position:absolute;left:0;right:0;top:56%;bottom:0;overflow:hidden;
        background:linear-gradient(180deg,#d9b8ec 0%,#a97fd4 30%,#6d4ba8 72%,#45307e 100%)}
      .water::before{content:'';position:absolute;inset:0;
        background:radial-gradient(46% 30% at 50% 4%,rgba(255,240,250,.75),transparent 70%)}
      .dunes-reflect{position:absolute;left:0;right:0;top:0;width:100%;height:52%;
        transform:scaleY(-1);opacity:.32;filter:blur(3px)}
      .streaks{position:absolute;inset:0;opacity:.5;
        background:repeating-linear-gradient(180deg,transparent 0 14px,rgba(255,255,255,.2) 14px 15px,transparent 15px 30px);
        -webkit-mask-image:linear-gradient(180deg,#000,transparent 88%);
        mask-image:linear-gradient(180deg,#000,transparent 88%)}
      .bubbles span{position:absolute;border-radius:50%;
        border:1.6px solid rgba(255,255,255,.75);
        background:radial-gradient(circle at 32% 30%,rgba(255,255,255,.85),rgba(255,255,255,.12) 60%);
        animation:rise 7s ease-in-out infinite alternate}
      .bubbles span:nth-child(1){left:16%;top:64%;width:26px;height:26px}
      .bubbles span:nth-child(2){left:24%;top:78%;width:15px;height:15px;animation-delay:-2s}
      .bubbles span:nth-child(3){left:72%;top:68%;width:34px;height:34px;animation-delay:-4s}
      .bubbles span:nth-child(4){left:82%;top:82%;width:17px;height:17px;animation-delay:-1s}
      .bubbles span:nth-child(5){left:12%;top:30%;width:13px;height:13px;animation-delay:-3s}
      .bubbles span:nth-child(6){left:86%;top:26%;width:20px;height:20px;animation-delay:-5s}
      .bubbles span:nth-child(7){left:64%;top:14%;width:11px;height:11px;animation-delay:-2.6s}
      .bubbles span:nth-child(8){left:34%;top:86%;width:21px;height:21px;animation-delay:-.6s}
      @keyframes rise{from{transform:translateY(10px)}to{transform:translateY(-16px)}}
      .fish-wrap{position:absolute;left:50%;top:43%;width:min(300px,58%);
        transform:translateX(-50%) rotate(-9deg)}
      .fish{display:block;width:100%;filter:drop-shadow(0 14px 22px rgba(75,58,158,.45))}
      .fish-reflect{transform:scaleY(-1);opacity:.3;filter:blur(2.5px);margin-top:14px;
        -webkit-mask-image:linear-gradient(180deg,#000,transparent 72%);
        mask-image:linear-gradient(180deg,#000,transparent 72%)}
      .splash{position:absolute;left:16%;bottom:38%;width:120px;height:22px;border-radius:50%;
        border:2px solid rgba(255,255,255,.8);transform:rotate(9deg)}
      .splash.s2{left:8%;bottom:34%;width:170px;height:30px;opacity:.5}
      @media (max-width:900px){
        .portal-band{grid-template-columns:1fr}
        .flank{display:none}
        .portal{width:100%;height:clamp(480px,72svh,640px);border-radius:220px 220px 26px 26px}
      }
      @media (prefers-reduced-motion:reduce){.bubbles span{animation:none}}
    `,
  ],
})
export class PastelPortalComponent implements AfterViewInit, OnDestroy {
  @ViewChild('portal') private portalEl?: ElementRef<HTMLElement>;
  private readonly zone = inject(NgZone);
  private raf = 0;
  private ticking = false;

  private readonly onScroll = (): void => {
    if (this.ticking) return;
    this.ticking = true;
    this.raf = requestAnimationFrame(() => {
      this.ticking = false;
      this.update();
    });
  };

  ngAfterViewInit(): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.zone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.onScroll, { passive: true });
      window.addEventListener('resize', this.onScroll, { passive: true });
      this.update();
    });
  }

  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
    cancelAnimationFrame(this.raf);
  }

  /** Scale 1.05 -> 0.94 as the portal travels up through the viewport. */
  private update(): void {
    const el = this.portalEl?.nativeElement;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
    const scale = 1.05 - 0.11 * progress;
    el.style.transform = `scale(${scale.toFixed(4)})`;
  }
}
