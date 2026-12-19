import { Component, inject } from '@angular/core';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';
import { ScrollOrchestratorService } from '../../../core/services/scroll-orchestrator.service';

/**
 * Builder showcase: a large rounded editor mockup (dark UI — toolbar,
 * layers panel, centre canvas with a glowing blue procedural sneaker,
 * properties panel with swatches/sliders, peach Publish button) with a
 * floating white "Experience ->" pill at its bottom-left.
 */
@Component({
  selector: 'app-builder-showcase',
  standalone: true,
  template: `
    <div class="builder-wrap">
      <div class="builder" data-interactive>
        <div class="toolbar">
          <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="site-name">{{ config.intro.builder.siteName }}</span>
          <span class="toolbar-tools" aria-hidden="true">
            <i></i><i></i><i></i><i></i>
          </span>
          <span class="publish">{{ config.intro.builder.publish }}</span>
          <span class="avatar" aria-hidden="true"></span>
        </div>

        <div class="editor">
          <aside class="panel layers" aria-hidden="true">
            <p class="panel-title">Layers</p>
            <ul>
              <li><span class="layer-icon"></span>Hero Section</li>
              <li class="selected"><span class="layer-icon shoe"></span>Sneaker 3D</li>
              <li><span class="layer-icon text"></span>Headline</li>
              <li><span class="layer-icon text"></span>Subline</li>
              <li><span class="layer-icon pill"></span>CTA Button</li>
              <li><span class="layer-icon"></span>Background</li>
              <li><span class="layer-icon"></span>Particles</li>
            </ul>
            <p class="panel-title spaced">Pages</p>
            <ul>
              <li class="selected"><span class="layer-icon"></span>Home</li>
              <li><span class="layer-icon"></span>Product</li>
            </ul>
          </aside>

          <div class="canvas">
            <p class="canvas-eyebrow">AEROGLIDE X1</p>
            <p class="canvas-headline">{{ config.intro.builder.headline }}</p>
            <svg class="canvas-shoe" viewBox="0 0 340 200" aria-hidden="true" focusable="false">
              <defs>
                <linearGradient id="builder-shoe" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="#8df4ff" />
                  <stop offset=".5" stop-color="#2f7bff" />
                  <stop offset="1" stop-color="#7c4dff" />
                </linearGradient>
              </defs>
              <circle cx="268" cy="40" r="56" fill="rgba(0,240,255,.22)" />
              <circle cx="52" cy="162" r="42" fill="rgba(124,77,255,.35)" />
              <g class="shoe-g">
                <path
                  d="M28 128c6-32 34-50 76-58l46-10c18-20 38-30 56-22 16 7 26 24 40 38 30 10 60 22 70 38 4 8-2 16-14 17L48 136c-14 0-22-2-20-8Z"
                  fill="url(#builder-shoe)"
                />
                <path d="M24 140l294-6c8 0 10 12 0 15L44 154c-14 0-24-6-20-14Z" fill="#eaf7ff" />
                <path d="M70 118c60-26 140-34 222-14-72-4-152 6-208 24Z" fill="rgba(255,255,255,.88)" />
                <path
                  d="M164 62l26 12M182 50l26 12M202 42l24 12"
                  stroke="rgba(255,255,255,.92)"
                  stroke-width="6"
                  stroke-linecap="round"
                />
              </g>
            </svg>
            <p class="canvas-sub">{{ config.intro.builder.subline }}</p>
            <div class="canvas-cta">
              <span class="canvas-price">{{ config.intro.builder.price }}</span>
              <span class="canvas-btn">Shop Now</span>
            </div>
            <span class="selection" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          </div>

          <aside class="panel props" aria-hidden="true">
            <p class="panel-title">Properties</p>
            <p class="prop-label">Material Colour</p>
            <div class="swatches">
              <i class="on" style="background:linear-gradient(140deg,#00f0ff,#2f7bff)"></i>
              <i style="background:linear-gradient(140deg,#b18cff,#5328ff)"></i>
              <i style="background:linear-gradient(140deg,#ffb59e,#ff6b9d)"></i>
              <i style="background:linear-gradient(140deg,#5eead4,#0ea47a)"></i>
              <i style="background:linear-gradient(140deg,#f6f5ff,#9aa0b4)"></i>
            </div>
            @for (slider of sliders; track slider.label) {
              <p class="prop-label">{{ slider.label }}</p>
              <div class="slider"><span [style.width.%]="slider.value"></span><i [style.left.%]="slider.value"></i></div>
            }
            <p class="prop-label">Auto-rotate</p>
            <div class="toggle-row"><span class="toggle on"><i></i></span><span>On scroll</span></div>
            <p class="prop-label">Environment</p>
            <div class="env-row"><i class="on"></i><i></i><i></i></div>
          </aside>
        </div>
      </div>

      <a class="experience-pill" href="#showcase" (click)="go($event, '#showcase')">
        {{ config.intro.experienceLabel }} <span aria-hidden="true">&rarr;</span>
      </a>
    </div>
  `,
  styles: [
    `
      .builder-wrap{position:relative;margin-bottom:2.6rem}
      .builder{border-radius:26px;overflow:hidden;background:#131331;color:#e8e9fb;
        border:1px solid rgba(255,255,255,.13);
        box-shadow:0 44px 110px rgba(4,4,36,.55),inset 0 1px 0 rgba(255,255,255,.09)}
      .toolbar{display:flex;align-items:center;gap:1rem;padding:.8rem 1.15rem;
        background:#1a1a3e;border-bottom:1px solid rgba(255,255,255,.09)}
      .dots{display:flex;gap:.45rem}
      .dots i{width:11px;height:11px;border-radius:50%;background:#3a3a6e}
      .dots i:first-child{background:#ff7e9d}.dots i:nth-child(2){background:#ffd9a0}
      .dots i:nth-child(3){background:#5eead4}
      .site-name{font-size:.92rem;font-weight:600;letter-spacing:-.01em;white-space:nowrap}
      .toolbar-tools{display:flex;gap:.5rem;margin:0 auto}
      .toolbar-tools i{width:30px;height:22px;border-radius:7px;background:rgba(255,255,255,.08);
        border:1px solid rgba(255,255,255,.1)}
      .publish{padding:.5rem 1.25rem;border-radius:999px;color:#2a1030;font-weight:700;
        font-size:.9rem;background:linear-gradient(92deg,#ffd9a0,#ff9e7d 55%,#ff7eb6);
        box-shadow:0 8px 24px rgba(255,126,182,.4);white-space:nowrap}
      .avatar{width:32px;height:32px;border-radius:50%;flex:none;
        background:radial-gradient(circle at 35% 30%,#fff,#b18cff 60%,#5328ff)}
      .editor{display:grid;grid-template-columns:208px 1fr 224px;min-height:520px}
      .panel{padding:1.15rem 1rem;background:#171738}
      .layers{border-right:1px solid rgba(255,255,255,.08)}
      .props{border-left:1px solid rgba(255,255,255,.08)}
      .panel-title{margin:0 0 .8rem;color:#9aa0c8;font-size:.7rem;font-weight:700;
        letter-spacing:.16em;text-transform:uppercase}
      .panel-title.spaced{margin-top:1.6rem}
      .layers ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.2rem}
      .layers li{display:flex;align-items:center;gap:.6rem;padding:.52rem .65rem;border-radius:10px;
        font-size:.9rem;color:rgba(232,233,251,.82);white-space:nowrap}
      .layers li.selected{background:rgba(83,40,255,.32);color:#fff;
        box-shadow:inset 0 0 0 1px rgba(177,140,255,.5)}
      .layer-icon{width:18px;height:18px;border-radius:6px;flex:none;
        background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.16)}
      .layer-icon.shoe{background:linear-gradient(140deg,#00f0ff,#2f7bff)}
      .layer-icon.text{height:8px;border-radius:4px}
      .layer-icon.pill{width:24px;height:12px;border-radius:999px;background:#ff9e7d}
      .canvas{position:relative;display:flex;flex-direction:column;align-items:center;
        justify-content:center;text-align:center;padding:2.6rem 2rem;overflow:hidden;
        background:radial-gradient(90% 80% at 50% 18%,#1d3a9e,#0d1b5e 55%,#070f3d)}
      .canvas::before{content:'';position:absolute;inset:0;
        background:radial-gradient(42% 34% at 50% 56%,rgba(0,240,255,.3),transparent 72%)}
      .canvas-eyebrow{position:relative;margin:0;color:#7df3ff;font-size:.78rem;font-weight:700;
        letter-spacing:.34em}
      .canvas-headline{position:relative;margin:.7rem 0 0;color:#fff;font-weight:300;
        font-size:clamp(2rem,4.2vw,3.4rem);letter-spacing:-.02em;line-height:1.08}
      .canvas-shoe{position:relative;width:min(520px,88%);margin:.6rem 0 .2rem}
      .shoe-g{filter:drop-shadow(0 22px 30px rgba(0,190,255,.5));transform:rotate(-7deg);
        transform-origin:170px 110px}
      .canvas-sub{position:relative;margin:0;color:rgba(232,233,251,.8);font-weight:300}
      .canvas-cta{position:relative;display:flex;align-items:center;gap:1rem;margin-top:1.3rem}
      .canvas-price{color:#fff;font-size:1.25rem;font-weight:600}
      .canvas-btn{padding:.62rem 1.6rem;border-radius:999px;background:#fff;color:#151b3d;
        font-weight:600;font-size:.95rem}
      .selection{position:absolute;left:16%;right:16%;top:38%;bottom:16%;
        border:1.6px dashed rgba(125,243,255,.65);border-radius:14px;pointer-events:none}
      .selection i{position:absolute;width:11px;height:11px;border-radius:3px;background:#fff;
        border:2px solid #2f7bff}
      .selection i:nth-child(1){left:-7px;top:-7px}.selection i:nth-child(2){right:-7px;top:-7px}
      .selection i:nth-child(3){left:-7px;bottom:-7px}.selection i:nth-child(4){right:-7px;bottom:-7px}
      .prop-label{margin:1.15rem 0 .55rem;color:rgba(232,233,251,.75);font-size:.84rem}
      .swatches{display:flex;gap:.55rem}
      .swatches i{width:32px;height:32px;border-radius:10px;border:1px solid rgba(255,255,255,.2)}
      .swatches i.on{box-shadow:0 0 0 2px #171738,0 0 0 4px #00f0ff}
      .slider{position:relative;height:6px;border-radius:6px;background:rgba(255,255,255,.14)}
      .slider span{position:absolute;left:0;top:0;bottom:0;border-radius:6px;
        background:linear-gradient(90deg,#00f0ff,#7c4dff)}
      .slider i{position:absolute;top:50%;width:16px;height:16px;border-radius:50%;background:#fff;
        transform:translate(-50%,-50%);box-shadow:0 3px 10px rgba(4,4,36,.5)}
      .toggle-row{display:flex;align-items:center;gap:.65rem;font-size:.88rem;
        color:rgba(232,233,251,.85)}
      .toggle{width:42px;height:24px;border-radius:999px;background:rgba(255,255,255,.16);
        display:inline-flex;align-items:center;padding:3px}
      .toggle.on{background:linear-gradient(92deg,#ff9e7d,#ff7eb6);justify-content:flex-end}
      .toggle i{width:18px;height:18px;border-radius:50%;background:#fff}
      .env-row{display:flex;gap:.55rem}
      .env-row i{flex:1;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.16);
        background:linear-gradient(160deg,#2a2a5e,#141432)}
      .env-row i.on{box-shadow:inset 0 0 0 2px #00f0ff}
      .experience-pill{position:absolute;left:26px;bottom:0;transform:translateY(50%);z-index:2;
        display:inline-flex;align-items:center;gap:.55rem;padding:.85rem 1.7rem;border-radius:999px;
        background:#fff;color:#151b3d;font-weight:600;font-size:1rem;text-decoration:none;
        box-shadow:0 18px 44px rgba(4,4,36,.45);
        transition:transform .22s ease,box-shadow .22s ease}
      .experience-pill:hover{transform:translateY(50%) translateX(4px);
        box-shadow:0 22px 52px rgba(4,4,36,.5)}
      @media (max-width:1020px){.editor{grid-template-columns:64px 1fr 200px}
        .layers li{font-size:0;justify-content:center}.layers .panel-title{display:none}}
      @media (max-width:720px){.editor{grid-template-columns:1fr;min-height:0}
        .panel{display:none}.toolbar-tools{display:none}
        .canvas{padding:2.2rem 1.2rem 2.8rem}.experience-pill{left:16px}}
    `,
  ],
})
export class BuilderShowcaseComponent {
  protected readonly config = PEACHWEB_CONFIG;
  protected readonly sliders = [
    { label: 'Scale', value: 68 },
    { label: 'Rotation', value: 42 },
    { label: 'Glow', value: 84 },
    { label: 'Float Speed', value: 55 },
  ];
  private readonly scroll = inject(ScrollOrchestratorService);

  protected go(event: Event, target: string): void {
    event.preventDefault();
    this.scroll.scrollTo(target);
  }
}
