import { Component, signal } from '@angular/core';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';

interface Tile {
  title: string;
  category: string;
  hue: number;
  ratio: string;
  variant: number;
}

/**
 * Masonry gallery under the launch band: three columns of rounded,
 * caption-free thumbnail cards at varied heights/offsets, each a CSS
 * gradient scene in a different hue. Categories stay as data only
 * (data-category) — the original shows no filter chips or captions.
 */
@Component({
  selector: 'app-showcase-gallery',
  standalone: true,
  template: `
    <section class="section showcase" id="showcase" aria-label="Browse 3D Websites">
      <div class="masonry">
        @for (item of tiles; track item.title; let i = $index) {
          <article
            class="tile"
            data-interactive
            [attr.data-category]="item.category"
            [attr.aria-label]="item.title"
            (mouseenter)="hovered.set(i)"
            (mouseleave)="hovered.set(-1)"
          >
            <div
              class="thumb"
              [class.lit]="hovered() === i"
              [attr.data-variant]="item.variant"
              [style.--hue]="item.hue"
              [style.aspect-ratio]="item.ratio"
              aria-hidden="true"
            >
              <span class="orb"></span>
              <span class="ring"></span>
              <span class="arch"></span>
              <span class="bars"><i></i><i></i><i></i></span>
              <span class="horizon"></span>
            </div>
          </article>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .showcase { padding-top: 2.2rem; }
      .masonry {
        columns: 3;
        column-gap: 1.3rem;
      }
      .tile {
        break-inside: avoid;
        margin-bottom: 1.3rem;
        border-radius: 22px;
        transition: transform 0.4s ease;
      }
      /* Staggered column starts, as in the original masonry. */
      .tile:nth-child(5) { margin-top: 3.4rem; }
      .tile:nth-child(9) { margin-top: 1.7rem; }
      .tile:hover { transform: translateY(-5px); }
      .thumb {
        position: relative;
        overflow: hidden;
        border-radius: 22px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background:
          radial-gradient(circle at 72% 22%, hsla(var(--hue), 95%, 72%, 0.9), transparent 55%),
          radial-gradient(circle at 18% 84%, hsla(calc(var(--hue) + 60), 90%, 58%, 0.6), transparent 55%),
          linear-gradient(162deg, hsl(var(--hue), 68%, 24%), #120644 84%);
        box-shadow: 0 24px 54px rgba(3, 1, 20, 0.5);
        transition: filter 0.4s ease;
      }
      .thumb.lit { filter: saturate(1.35) brightness(1.13); }
      .orb {
        position: absolute;
        right: 13%; top: 15%;
        width: 34%; aspect-ratio: 1;
        border-radius: 50% 50% 46% 54%;
        background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.95), hsla(var(--hue),95%,66%,.55) 55%, transparent 76%);
        box-shadow: 0 0 54px hsla(var(--hue), 95%, 66%, 0.75);
        transition: transform 0.5s ease;
      }
      .thumb.lit .orb { transform: scale(1.1) translateY(-5px); }
      .ring {
        position: absolute;
        right: 4%; top: 5%;
        width: 52%; aspect-ratio: 1;
        border-radius: 50%;
        border: 1px solid hsla(var(--hue), 95%, 84%, 0.5);
      }
      .arch {
        position: absolute;
        left: 10%; bottom: 0;
        width: 34%; height: 58%;
        border-radius: 999px 999px 0 0;
        border: 1px solid hsla(var(--hue), 95%, 84%, 0.45);
        background: linear-gradient(180deg, hsla(var(--hue), 90%, 70%, 0.32), transparent 78%);
        display: none;
      }
      .bars {
        position: absolute;
        left: 9%; bottom: 10%;
        display: none;
        align-items: flex-end;
        gap: 7px;
      }
      .bars i {
        width: 13px;
        border-radius: 6px 6px 0 0;
        background: linear-gradient(180deg, hsla(var(--hue), 95%, 82%, 0.95), hsla(var(--hue), 90%, 55%, 0.55));
      }
      .bars i:nth-child(1) { height: 44px; }
      .bars i:nth-child(2) { height: 74px; }
      .bars i:nth-child(3) { height: 56px; }
      .horizon {
        position: absolute;
        left: -12%; right: -12%; bottom: -26%;
        height: 52%;
        border-radius: 50% 50% 0 0;
        background: linear-gradient(180deg, hsla(calc(var(--hue) + 40), 85%, 62%, 0.5), transparent 82%);
        display: none;
      }
      /* Varied compositions per tile. */
      .thumb[data-variant='1'] .arch { display: block; }
      .thumb[data-variant='1'] .orb { right: auto; left: 52%; }
      .thumb[data-variant='2'] .bars { display: flex; }
      .thumb[data-variant='2'] .ring { right: auto; left: 6%; }
      .thumb[data-variant='3'] .horizon { display: block; }
      .thumb[data-variant='3'] .orb { right: 34%; top: 9%; width: 27%; }
      @media (max-width: 1000px) {
        .masonry { columns: 2; }
        .tile:nth-child(5), .tile:nth-child(9) { margin-top: 0; }
        .tile:nth-child(7) { margin-top: 2.6rem; }
      }
      @media (max-width: 560px) {
        .masonry { columns: 1; }
        .tile:nth-child(7) { margin-top: 0; }
      }
    `,
  ],
})
export class ShowcaseGalleryComponent {
  protected readonly hovered = signal(-1);

  private readonly ratios = [
    '4 / 5', '4 / 3', '1 / 1', '3 / 4', '16 / 11', '4 / 5',
    '1 / 1.12', '4 / 3', '3 / 3.6', '16 / 12', '4 / 4.6', '4 / 3',
  ];

  /** Config tiles plus three extra hues to fill the masonry columns. */
  protected readonly tiles: Tile[] = [
    ...PEACHWEB_CONFIG.showcase,
    { title: 'Tidal Atelier', category: 'Creative', hue: 174, },
    { title: 'Solar Reef', category: 'Storytelling', hue: 44 },
    { title: 'Ultraviolet Store', category: 'Ecommerce', hue: 276 },
  ].map((item, i) => ({
    ...item,
    ratio: this.ratios[i % this.ratios.length],
    variant: i % 4,
  }));
}
