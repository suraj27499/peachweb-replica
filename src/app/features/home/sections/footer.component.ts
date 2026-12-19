import { Component, inject } from '@angular/core';
import { ScrollOrchestratorService } from '../../../core/services/scroll-orchestrator.service';

interface FooterColumn {
  heading: string;
  links: { label: string; anchor: string }[];
}

/**
 * Footer over the reef backdrop (continuing the final CTA band): four link
 * columns with grey uppercase headings, copyright bottom-left, circular
 * Discord / YouTube / X icons bottom-right. Also hosts the fixed side
 * elements — white Awwwards "W. / Honors" tab on the right edge and the
 * dark "Need help?" pill bottom-right — since the footer is always in DOM.
 * Columns/socials hardcoded: shared config lacks Home/Blog and lists
 * extra socials.
 */
@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <a
      class="awwwards-tab"
      href="#"
      (click)="noop($event)"
      aria-label="Awwwards Honors"
    >
      <span class="w-mark" aria-hidden="true">W.</span>
      <span class="honors" aria-hidden="true">Honors</span>
    </a>
    <button type="button" class="need-help" (click)="goTo('#experts')">Need help?</button>

    <footer class="section footer" id="footer">
      <span class="bubble fb1" aria-hidden="true"></span>
      <span class="bubble fb2" aria-hidden="true"></span>
      <nav class="columns" aria-label="Footer">
        @for (column of columns; track column.heading) {
          <div class="column">
            <h3>{{ column.heading }}</h3>
            <ul>
              @for (link of column.links; track link.label) {
                <li>
                  <a [href]="link.anchor" (click)="go($event, link.anchor)">{{ link.label }}</a>
                </li>
              }
            </ul>
          </div>
        }
      </nav>
      <div class="bottom">
        <span class="copyright">Peach Worlds Ltd © 2025</span>
        <ul class="socials" aria-label="Social links">
          <li>
            <a href="#" (click)="noop($event)" aria-label="Discord">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5.6 5.1A16.6 16.6 0 0 1 9.7 3.6l.2.4a13.4 13.4 0 0 0-1.8.9 12.9 12.9 0 0 1 7.8 0 13.4 13.4 0 0 0-1.8-.9l.2-.4a16.6 16.6 0 0 1 4.1 1.5C21 9.1 21.6 13 21.3 16.8a16.8 16.8 0 0 1-5.1 2.6l-.4-.7c.6-.2 1.1-.5 1.7-.8l-.4-.3a12.2 12.2 0 0 1-10.2 0l-.4.3c.6.3 1.1.6 1.7.8l-.4.7a16.8 16.8 0 0 1-5.1-2.6C2.4 13 3 9.1 5.6 5.1ZM8.7 14.6c.9 0 1.7-.9 1.7-1.9s-.7-1.9-1.7-1.9-1.7.9-1.7 1.9.8 1.9 1.7 1.9Zm6.6 0c.9 0 1.7-.9 1.7-1.9s-.7-1.9-1.7-1.9-1.7.9-1.7 1.9.8 1.9 1.7 1.9Z" />
              </svg>
            </a>
          </li>
          <li>
            <a href="#" (click)="noop($event)" aria-label="YouTube">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.6.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.4 7.6.4 7.6.4s5.9 0 7.6-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8ZM10 15.2V8.8L15.5 12 10 15.2Z" />
              </svg>
            </a>
          </li>
          <li>
            <a href="#" (click)="noop($event)" aria-label="X">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.3l-4.9-6.4L5.2 21H2.1l7.3-8.3L2 3h6.4l4.4 5.9L17.8 3Zm-1.1 16.1h1.7L7.4 4.8H5.6l11.1 14.3Z" />
              </svg>
            </a>
          </li>
        </ul>
      </div>
      <svg class="reef" viewBox="0 0 1240 150" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 150v-34c70-22 130-4 200-16 80-14 140 8 220 0 90-8 150-26 240-20 80 5 140 24 220 18 90-6 160-24 240-14 50 6 90 16 120 12v54Z"
          fill="#071a38" opacity="0.9" />
        <g fill="#0d2c52">
          <path d="M90 150c-4-38 6-60-4-94 15 19 18 39 16 58 7-16 18-27 30-32-9 21-14 42-12 68Z" />
          <path d="M1080 150c-3-34 6-54-2-86 13 17 16 35 14 52 7-14 16-24 28-28-8 19-13 38-11 62Z" />
        </g>
        <g stroke="#c24e6e" stroke-width="8" stroke-linecap="round" fill="none" opacity="0.85">
          <path d="M220 150v-44m0 18-22-19m22 7 20-22" />
          <path d="M960 150v-48m0 20-24-20m24 8 22-24" />
        </g>
        <g fill="#e07f5f" opacity="0.9">
          <circle cx="380" cy="132" r="10" /><circle cx="404" cy="141" r="7" />
          <circle cx="800" cy="136" r="9" /><circle cx="822" cy="144" r="6" />
        </g>
      </svg>
    </footer>
  `,
  styles: [
    `
      /* Fixed side elements (hosted here; footer is always in the DOM) */
      .awwwards-tab {
        position: fixed;
        right: 0;
        top: 50%;
        z-index: 60;
        transform: translateY(-50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.55rem;
        padding: 0.9rem 0.55rem 1rem;
        background: #fff;
        color: #111;
        text-decoration: none;
        border-radius: 10px 0 0 10px;
        box-shadow: -8px 12px 34px rgba(2, 1, 16, 0.45);
        pointer-events: auto;
        transition: padding-right 0.25s ease;
      }
      .awwwards-tab:hover { padding-right: 0.85rem; }
      .w-mark { font-size: 1.3rem; font-weight: 800; letter-spacing: -0.04em; line-height: 1; }
      .honors {
        writing-mode: vertical-rl;
        font-size: 0.72rem;
        font-weight: 600;
        letter-spacing: 0.22em;
        text-transform: uppercase;
      }
      .need-help {
        position: fixed;
        right: 1.3rem;
        bottom: 1.3rem;
        z-index: 60;
        padding: 0.78rem 1.5rem;
        border: 1px solid rgba(255, 255, 255, 0.22);
        border-radius: 999px;
        background: rgba(10, 8, 32, 0.92);
        color: #fff;
        font: inherit;
        font-size: 0.95rem;
        font-weight: 600;
        cursor: pointer;
        pointer-events: auto;
        box-shadow: 0 16px 40px rgba(2, 1, 16, 0.6);
        backdrop-filter: blur(10px);
        transition: transform 0.25s ease, background 0.25s ease;
      }
      .need-help:hover { transform: translateY(-2px); background: rgba(24, 16, 64, 0.95); }
      .need-help:focus-visible, .awwwards-tab:focus-visible {
        outline: 2px solid #00f0ff;
        outline-offset: 3px;
      }
      /* Footer over reef */
      .footer {
        position: relative;
        padding-top: 4.5rem;
        padding-bottom: 8.5rem;
        background:
          radial-gradient(ellipse 75% 60% at 50% 0%, rgba(0, 110, 165, 0.22), transparent 65%),
          linear-gradient(180deg, #0a2447 0%, #081c3a 45%, #06122e 100%);
        box-shadow: 0 0 0 100vmax #081c3a;
        clip-path: inset(0 -100vmax 0 -100vmax);
      }
      .columns {
        position: relative;
        z-index: 2;
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 2.5rem;
        max-width: 980px;
      }
      .column h3 {
        margin: 0 0 1.15rem;
        color: rgba(210, 216, 235, 0.55);
        font-size: 0.78rem;
        font-weight: 600;
        letter-spacing: 0.18em;
        text-transform: uppercase;
      }
      .column ul, .socials { list-style: none; margin: 0; padding: 0; }
      .column li { margin-bottom: 0.72rem; }
      .column a {
        color: #fff;
        text-decoration: none;
        font-size: 1rem;
        font-weight: 350;
      }
      .column a:hover { color: #00f0ff; }
      .bottom {
        position: relative;
        z-index: 2;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1.2rem;
        flex-wrap: wrap;
        margin-top: 4rem;
        color: rgba(220, 226, 245, 0.75);
        font-size: 0.94rem;
      }
      .socials { display: flex; gap: 0.8rem; }
      .socials a {
        display: grid;
        place-items: center;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: rgba(255, 255, 255, 0.06);
        transition: background 0.25s ease, transform 0.25s ease;
      }
      .socials a:hover { background: rgba(0, 240, 255, 0.16); transform: translateY(-2px); }
      .socials svg { width: 19px; height: 19px; fill: #fff; }
      .reef {
        position: absolute;
        left: 0; right: 0; bottom: 0;
        width: 100%; height: 150px;
        pointer-events: none;
      }
      .bubble {
        position: absolute;
        border-radius: 50%;
        border: 1px solid rgba(180, 235, 255, 0.55);
        background: radial-gradient(circle at 32% 28%, rgba(255,255,255,.9), rgba(160,225,255,.12) 62%);
      }
      .fb1 { right: 12%; top: 70px; width: 20px; height: 20px; }
      .fb2 { right: 18%; top: 130px; width: 12px; height: 12px; }
      @media (max-width: 820px) {
        .columns { grid-template-columns: repeat(2, 1fr); gap: 2rem 1.5rem; }
        .footer { padding-bottom: 9.5rem; }
        .awwwards-tab { padding: 0.7rem 0.42rem 0.8rem; }
        .w-mark { font-size: 1.05rem; }
        .need-help { right: 1rem; bottom: 1rem; padding: 0.68rem 1.25rem; }
      }
    `,
  ],
})
export class FooterComponent {
  private readonly scroll = inject(ScrollOrchestratorService);

  protected readonly columns: FooterColumn[] = [
    {
      heading: 'Product',
      links: [
        { label: 'Home', anchor: '#top' },
        { label: 'Features', anchor: '#get-started' },
      ],
    },
    {
      heading: 'Resources',
      links: [
        { label: 'Marketplace', anchor: '#showcase' },
        { label: 'Tutorials', anchor: '#get-started' },
        { label: 'Blog', anchor: '#footer' },
        { label: 'Discord', anchor: '#footer' },
        { label: 'Contact Sales', anchor: '#experts' },
      ],
    },
    {
      heading: 'Use Cases',
      links: [
        { label: 'Ecommerce', anchor: '#use-cases' },
        { label: 'Storytelling', anchor: '#use-cases' },
        { label: 'Creative and Tech', anchor: '#use-cases' },
        { label: 'Portfolio', anchor: '#use-cases' },
      ],
    },
    {
      heading: 'Plans',
      links: [{ label: 'Pricing', anchor: '#experts' }],
    },
  ];

  protected go(event: Event, target: string): void {
    event.preventDefault();
    this.scroll.scrollTo(target);
  }

  protected goTo(target: string): void {
    this.scroll.scrollTo(target);
  }

  /** Socials / Awwwards tab live off-site on the original; replica inert. */
  protected noop(event: Event): void {
    event.preventDefault();
  }
}
