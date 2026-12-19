import { Component, inject, signal } from '@angular/core';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';
import { ScrollOrchestratorService } from '../../../core/services/scroll-orchestrator.service';

/**
 * Fixed nav per the original: gradient peach mark + lowercase gradient
 * wordmark top-left; frosted translucent pill top-centre holding
 * Product / Use Cases / Resources / Pricing in thin white text; Login,
 * outlined Book a Call and solid white Get Started top-right.
 * Dropdowns are large white mega-menus (grey uppercase headings, dark
 * navy titles, grey subcopy, procedural gradient thumbnail panel at the
 * right) opening on hover/focus and via click, Escape closes, and on
 * mobile everything collapses behind a menu button.
 */
@Component({
  selector: 'app-navbar',
  standalone: true,
  template: `
    <header class="nav" [class.compact]="scroll.scrolled()" (keydown.escape)="closeAll()">
      <a class="brand" href="#top" (click)="go($event, '#top')" aria-label="PeachWeb — home">
        <svg class="mark" viewBox="0 0 52 52" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="peach-mark" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#ffd9a0" />
              <stop offset=".45" stop-color="#ff9e7d" />
              <stop offset=".78" stop-color="#ff7eb6" />
              <stop offset="1" stop-color="#b18cff" />
            </linearGradient>
          </defs>
          <path
            d="M26 12c4-5 13-4 17 3 5 9 1 24-8 30-7 5-19 4-25-4C3 33 5 19 13 13c4-3 9-3 13-1Z"
            fill="url(#peach-mark)"
          />
          <path
            d="M26 13c1-6 7-10 14-9-1 7-7 11-14 9Z"
            fill="#5eead4"
          />
          <path
            d="M26 14c-2 8-2 18 2 27"
            fill="none"
            stroke="rgba(120,40,80,.35)"
            stroke-width="2.4"
            stroke-linecap="round"
          />
        </svg>
        <span class="wordmark">{{ config.brand.wordmark }}</span>
      </a>

      <nav class="links" aria-label="Primary">
        @for (item of config.nav; track item.label) {
          @if (item.groups) {
            <div class="dropdown" [class.open]="openMenu() === item.label">
              <button
                type="button"
                class="link dropdown-toggle"
                aria-haspopup="true"
                [attr.aria-expanded]="openMenu() === item.label"
                (click)="toggle(item.label)"
              >
                {{ item.label }}<span class="chev" aria-hidden="true"></span>
              </button>
              <div class="menu" role="menu" [attr.aria-label]="item.label">
                <div class="menu-cols">
                  @for (group of item.groups; track $index) {
                    <div class="menu-group" [class.wide]="group.items.length > 4">
                      @if (group.heading) {
                        <p class="menu-heading" aria-hidden="true">{{ group.heading }}</p>
                      }
                      <div class="menu-items">
                        @for (link of group.items; track link.label) {
                          <a
                            role="menuitem"
                            class="menu-item"
                            [href]="link.anchor"
                            (click)="go($event, link.anchor)"
                          >
                            <span class="menu-label">{{ link.label }}</span>
                            <span class="menu-desc">{{ link.description }}</span>
                          </a>
                        }
                      </div>
                    </div>
                  }
                </div>
                @if (item.preview) {
                  <div class="preview preview-{{ item.preview.kind }}" aria-hidden="true">
                    @switch (item.preview.kind) {
                      @case ('product') {
                        <svg viewBox="0 0 340 200" focusable="false">
                          <defs>
                            <linearGradient id="pv-shoe" x1="0" y1="0" x2="1" y2="1">
                              <stop offset="0" stop-color="#7df3ff" />
                              <stop offset=".5" stop-color="#2f7bff" />
                              <stop offset="1" stop-color="#7c4dff" />
                            </linearGradient>
                          </defs>
                          <circle cx="262" cy="42" r="58" fill="rgba(0,240,255,.28)" />
                          <circle cx="58" cy="158" r="44" fill="rgba(124,77,255,.4)" />
                          <g class="pv-shoe-g">
                            <path
                              d="M28 128c6-32 34-50 76-58l46-10c18-20 38-30 56-22 16 7 26 24 40 38 30 10 60 22 70 38 4 8-2 16-14 17L48 136c-14 0-22-2-20-8Z"
                              fill="url(#pv-shoe)"
                            />
                            <path
                              d="M24 140l294-6c8 0 10 12 0 15L44 154c-14 0-24-6-20-14Z"
                              fill="#eaf7ff"
                            />
                            <path
                              d="M70 118c60-26 140-34 222-14-72-4-152 6-208 24Z"
                              fill="rgba(255,255,255,.85)"
                            />
                            <path
                              d="M164 62l26 12M182 50l26 12M202 42l24 12"
                              stroke="rgba(255,255,255,.9)"
                              stroke-width="6"
                              stroke-linecap="round"
                            />
                          </g>
                        </svg>
                      }
                      @case ('usecases') {
                        <svg viewBox="0 0 340 200" focusable="false">
                          <defs>
                            <linearGradient id="pv-cube" x1="0" y1="0" x2="1" y2="1">
                              <stop offset="0" stop-color="#b18cff" />
                              <stop offset="1" stop-color="#5328ff" />
                            </linearGradient>
                            <linearGradient id="pv-ring" x1="0" y1="0" x2="1" y2="0">
                              <stop offset="0" stop-color="#00f0ff" />
                              <stop offset="1" stop-color="#ff7eb6" />
                            </linearGradient>
                          </defs>
                          <circle cx="170" cy="96" r="72" fill="none" stroke="url(#pv-ring)" stroke-width="14" opacity=".85" />
                          <path d="M170 44l46 26v52l-46 26-46-26V70Z" fill="url(#pv-cube)" opacity=".92" />
                          <path d="M170 44l46 26-46 26-46-26Z" fill="rgba(255,255,255,.35)" />
                          <path d="M170 96v52l-46-26V70Z" fill="rgba(10,6,50,.28)" />
                          <circle cx="66" cy="48" r="9" fill="#00f0ff" />
                          <circle cx="284" cy="142" r="12" fill="#ff7eb6" />
                          <circle cx="262" cy="40" r="5" fill="#fff" />
                        </svg>
                      }
                      @default {
                        <svg viewBox="0 0 340 200" focusable="false">
                          <defs>
                            <linearGradient id="pv-peach" x1="0" y1="0" x2="1" y2="1">
                              <stop offset="0" stop-color="#ffe3b3" />
                              <stop offset=".5" stop-color="#ff9e7d" />
                              <stop offset="1" stop-color="#ff6b9d" />
                            </linearGradient>
                          </defs>
                          <circle cx="252" cy="44" r="66" fill="rgba(255,255,255,.22)" />
                          <circle cx="60" cy="164" r="52" fill="rgba(255,107,157,.35)" />
                          <path
                            d="M170 58c14-16 44-14 58 8 16 26 4 72-26 92-22 15-58 12-76-12-16-22-12-62 10-82 11-10 24-12 34-6Z"
                            fill="url(#pv-peach)"
                          />
                          <path d="M172 60c2-20 22-34 44-32-2 22-20 36-44 32Z" fill="#5eead4" />
                          <path
                            d="M170 66c-6 26-6 58 6 86"
                            fill="none"
                            stroke="rgba(140,50,80,.35)"
                            stroke-width="7"
                            stroke-linecap="round"
                          />
                        </svg>
                      }
                    }
                    <div class="preview-copy">
                      <p class="preview-title">{{ item.preview.title }}</p>
                      <p class="preview-body">{{ item.preview.body }}</p>
                    </div>
                  </div>
                }
              </div>
            </div>
          } @else {
            <a class="link" [href]="item.anchor" (click)="go($event, item.anchor)">
              {{ item.label }}
            </a>
          }
        }
      </nav>

      <div class="ctas">
        <a class="login" href="#get-started" (click)="go($event, '#get-started')">
          {{ config.brand.loginCta }}
        </a>
        <a class="btn-outline" href="#experts" (click)="go($event, '#experts')">
          {{ config.brand.secondaryCta }}
        </a>
        <a class="btn-solid" href="#get-started" (click)="go($event, '#get-started')">
          {{ config.brand.primaryCta }}
        </a>
        <button
          type="button"
          class="menu-button"
          aria-label="Toggle navigation menu"
          [attr.aria-expanded]="mobileOpen()"
          aria-controls="mobile-nav-panel"
          (click)="mobileOpen.set(!mobileOpen())"
        >
          <span aria-hidden="true"></span>
          <span aria-hidden="true"></span>
          <span aria-hidden="true"></span>
        </button>
      </div>

      @if (mobileOpen()) {
        <nav class="mobile-panel" id="mobile-nav-panel" aria-label="Mobile">
          @for (item of config.nav; track item.label) {
            @if (item.groups) {
              <p class="mobile-heading">{{ item.label }}</p>
              @for (group of item.groups; track $index) {
                @if (group.heading) {
                  <p class="mobile-subheading">{{ group.heading }}</p>
                }
                @for (link of group.items; track link.label) {
                  <a class="mobile-link" [href]="link.anchor" (click)="go($event, link.anchor)">
                    {{ link.label }}
                    <span class="menu-desc">{{ link.description }}</span>
                  </a>
                }
              }
            } @else {
              <a class="mobile-link strong" [href]="item.anchor" (click)="go($event, item.anchor)">
                {{ item.label }}
              </a>
            }
          }
          <div class="mobile-ctas">
            <a class="btn-outline dark" href="#get-started" (click)="go($event, '#get-started')">
              {{ config.brand.loginCta }}
            </a>
            <a class="btn-outline dark" href="#experts" (click)="go($event, '#experts')">
              {{ config.brand.secondaryCta }}
            </a>
            <a class="btn-solid dark" href="#get-started" (click)="go($event, '#get-started')">
              {{ config.brand.primaryCta }}
            </a>
          </div>
        </nav>
      }
    </header>
  `,
  styles: [
    `
      .nav{position:fixed;top:0;left:0;right:0;z-index:60;display:flex;align-items:center;
        justify-content:space-between;gap:1rem;padding:16px clamp(18px,3.5vw,52px);
        transition:background .35s ease,padding .35s ease}
      .nav.compact{padding-top:10px;padding-bottom:10px;
        background:linear-gradient(180deg,rgba(12,8,48,.62),rgba(12,8,48,.28) 78%,transparent);
        backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
      .brand{display:flex;align-items:center;gap:.5rem;text-decoration:none;flex:none}
      .mark{width:34px;height:34px;filter:drop-shadow(0 4px 14px rgba(255,126,182,.45))}
      .wordmark{font-size:1.42rem;font-weight:800;letter-spacing:-.045em;line-height:1;
        background:linear-gradient(92deg,#ffd9a0,#ff9e7d 38%,#ff7eb6 72%,#b18cff);
        -webkit-background-clip:text;background-clip:text;color:transparent}
      .links{position:absolute;left:50%;transform:translateX(-50%);display:flex;align-items:center;
        gap:.15rem;padding:5px;border-radius:999px;background:rgba(255,255,255,.13);
        border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(18px) saturate(1.4);
        -webkit-backdrop-filter:blur(18px) saturate(1.4);
        box-shadow:0 10px 34px rgba(8,6,40,.28)}
      .link{color:rgba(255,255,255,.94);text-decoration:none;font-size:.95rem;font-weight:300;
        letter-spacing:.01em;white-space:nowrap;padding:.52rem 1.05rem;border-radius:999px;
        transition:background .2s ease,color .2s ease}
      .link:hover,.link:focus-visible{background:rgba(255,255,255,.18);color:#fff}
      .dropdown{position:relative}
      .dropdown-toggle{background:none;border:0;font:inherit;cursor:pointer;
        display:inline-flex;align-items:center;gap:.42rem}
      .chev{width:7px;height:7px;border-right:1.6px solid currentColor;
        border-bottom:1.6px solid currentColor;transform:rotate(45deg) translateY(-1px);opacity:.8}
      .menu{position:fixed;top:82px;left:50%;width:min(900px,calc(100vw - 40px));
        transform:translate(-50%,10px);display:grid;grid-template-columns:1fr 292px;gap:1.6rem;
        padding:1.7rem;background:#fff;border-radius:26px;
        box-shadow:0 34px 90px rgba(6,8,44,.38),0 4px 18px rgba(6,8,44,.16);
        opacity:0;visibility:hidden;transition:opacity .22s ease,transform .22s ease,visibility .22s}
      .menu::before{content:'';position:absolute;left:0;right:0;top:-30px;height:30px}
      .dropdown:hover .menu,.dropdown:focus-within .menu,.dropdown.open .menu{
        opacity:1;visibility:visible;transform:translate(-50%,0)}
      .menu-cols{display:flex;gap:2.2rem}
      .menu-group{min-width:168px}
      .menu-group.wide{flex:1}
      .menu-heading{margin:.15rem .75rem .65rem;color:#9aa0b4;font-size:.7rem;font-weight:700;
        letter-spacing:.16em;text-transform:uppercase}
      .menu-items{display:flex;flex-direction:column}
      .wide .menu-items{display:grid;grid-template-columns:1fr 1fr;column-gap:.6rem}
      .menu-item{display:flex;flex-direction:column;gap:.1rem;padding:.62rem .75rem;
        border-radius:13px;text-decoration:none;transition:background .18s ease}
      .menu-item:hover,.menu-item:focus-visible{background:#f3f4fb}
      .menu-label{color:#151b3d;font-weight:600;font-size:.98rem;letter-spacing:-.01em}
      .menu-desc{color:#767c92;font-size:.86rem;font-weight:400}
      .preview{position:relative;border-radius:19px;overflow:hidden;min-height:272px;
        display:flex;align-items:flex-end}
      .preview svg{position:absolute;inset:0;width:100%;height:100%}
      .preview-product{background:radial-gradient(120% 120% at 78% 8%,#1d5cff,#0a1e5e 58%,#060d38)}
      .preview-usecases{background:radial-gradient(120% 120% at 20% 0%,#3b2a8f,#150b45 60%,#09052a)}
      .preview-resources{background:linear-gradient(155deg,#ffb59e,#ff7e9d 55%,#c86dd7)}
      .pv-shoe-g{filter:drop-shadow(0 16px 22px rgba(0,190,255,.5));transform:rotate(-7deg);
        transform-origin:170px 110px}
      .preview-copy{position:relative;padding:1.05rem 1.15rem;color:#fff;
        text-shadow:0 2px 14px rgba(6,8,44,.45)}
      .preview-title{margin:0;font-weight:700;font-size:1.05rem;letter-spacing:-.01em}
      .preview-body{margin:.2rem 0 0;font-size:.86rem;color:rgba(255,255,255,.86);line-height:1.45}
      .ctas{display:flex;align-items:center;gap:.85rem;flex:none;margin-left:auto}
      .login{color:rgba(255,255,255,.94);text-decoration:none;font-size:.95rem;font-weight:300;
        padding:.5rem .35rem}
      .login:hover,.login:focus-visible{color:#fff;text-decoration:underline;text-underline-offset:4px}
      .btn-outline,.btn-solid{display:inline-flex;align-items:center;padding:.62rem 1.3rem;
        border-radius:999px;font-size:.94rem;font-weight:500;text-decoration:none;white-space:nowrap;
        transition:transform .22s ease,background .22s ease,box-shadow .22s ease}
      .btn-outline{color:#fff;border:1px solid rgba(255,255,255,.5);
        background:rgba(255,255,255,.07);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
      .btn-outline:hover{background:rgba(255,255,255,.18);transform:translateY(-1px)}
      .btn-solid{background:#fff;color:#151b3d;box-shadow:0 8px 28px rgba(6,8,44,.3)}
      .btn-solid:hover{transform:translateY(-1px);box-shadow:0 12px 34px rgba(6,8,44,.38)}
      .btn-outline.dark{color:#151b3d;border-color:rgba(21,27,61,.3);background:transparent}
      .btn-solid.dark{background:#151b3d;color:#fff}
      .menu-button{display:none;flex-direction:column;gap:5px;padding:.6rem;border-radius:12px;
        border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.1);cursor:pointer}
      .menu-button span{display:block;width:20px;height:2px;border-radius:2px;background:#fff}
      .mobile-panel{position:absolute;top:calc(100% + 6px);left:14px;right:14px;
        max-height:calc(100svh - 110px);overflow-y:auto;padding:1.15rem 1.3rem 1.4rem;
        border-radius:24px;background:#fff;box-shadow:0 30px 80px rgba(6,8,44,.4);
        display:flex;flex-direction:column}
      .mobile-heading{margin:1.05rem 0 .3rem;color:#151b3d;font-size:1.05rem;font-weight:700}
      .mobile-heading:first-child{margin-top:0}
      .mobile-subheading{margin:.75rem 0 .15rem;color:#9aa0b4;font-size:.7rem;font-weight:700;
        letter-spacing:.16em;text-transform:uppercase}
      .mobile-link{display:flex;flex-direction:column;gap:.05rem;padding:.5rem 0;color:#151b3d;
        text-decoration:none;font-weight:600;border-bottom:1px solid #eceef6}
      .mobile-link.strong{padding:.85rem 0;font-size:1.05rem;font-weight:700}
      .mobile-ctas{display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1.25rem}
      @media (max-width:1180px){.links{display:none}.menu-button{display:flex}}
      @media (max-width:760px){.login,.ctas .btn-outline{display:none}}
      @media (max-width:480px){.ctas .btn-solid{display:none}.wordmark{font-size:1.28rem}}
    `,
  ],
})
export class NavbarComponent {
  protected readonly config = PEACHWEB_CONFIG;
  protected readonly scroll = inject(ScrollOrchestratorService);
  protected readonly openMenu = signal<string | null>(null);
  protected readonly mobileOpen = signal(false);

  protected toggle(label: string): void {
    this.openMenu.set(this.openMenu() === label ? null : label);
  }

  protected closeAll(): void {
    this.openMenu.set(null);
    this.mobileOpen.set(false);
  }

  protected go(event: Event, target: string): void {
    event.preventDefault();
    this.closeAll();
    this.scroll.scrollTo(target);
  }
}
