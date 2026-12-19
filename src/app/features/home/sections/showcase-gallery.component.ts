import { Component, signal } from '@angular/core';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';

@Component({
  selector: 'app-showcase-gallery',
  standalone: true,
  template: `
    <section class="section" id="showcase">
      <p class="eyebrow">Gallery</p>
      <h2>Browse 3D Websites</h2>
      <div class="grid">
        @for (item of config.showcase; track item.title; let i = $index) {
          <article
            class="glass tile"
            [class.tall]="i % 3 === 0"
            (mouseenter)="hovered.set(i)"
            (mouseleave)="hovered.set(-1)"
            [style.--hue]="item.hue"
          >
            <div class="thumb" [class.lit]="hovered() === i">
              <span class="orb"></span>
              <span class="ring"></span>
            </div>
            <div class="meta">
              <h3>{{ item.title }}</h3>
              <span class="tag">{{ item.category }}</span>
            </div>
          </article>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1.4rem;
        margin-top: 2.4rem;
      }
      .tile {
        padding: 1rem;
        transition: transform 0.4s ease;
        transform-style: preserve-3d;
      }
      .tile:hover { transform: perspective(900px) rotateX(2deg) rotateY(-2deg) translateY(-4px); }
      .thumb {
        position: relative;
        height: 220px;
        border-radius: 16px;
        overflow: hidden;
        background:
          radial-gradient(circle at 70% 25%, hsla(var(--hue), 95%, 72%, 0.85), transparent 55%),
          radial-gradient(circle at 25% 80%, hsla(calc(var(--hue) + 60), 90%, 60%, 0.6), transparent 55%),
          linear-gradient(160deg, hsl(var(--hue), 70%, 18%), #050816 80%);
        transition: filter 0.4s ease;
      }
      .tile.tall .thumb { height: 300px; }
      .thumb.lit { filter: saturate(1.35) brightness(1.12); }
      .orb {
        position: absolute;
        width: 110px;
        height: 110px;
        border-radius: 50% 50% 46% 54%;
        right: 12%;
        top: 18%;
        background: radial-gradient(circle at 35% 30%, rgba(255, 255, 255, 0.9), hsla(var(--hue), 95%, 65%, 0.55) 55%, transparent 75%);
        box-shadow: 0 0 50px hsla(var(--hue), 95%, 65%, 0.7);
      }
      .ring {
        position: absolute;
        width: 190px;
        height: 190px;
        border-radius: 50%;
        border: 1px solid hsla(var(--hue), 95%, 80%, 0.5);
        right: 4%;
        top: 6%;
      }
      .meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1rem 0.4rem 0.4rem;
      }
      h3 { color: #fff; margin: 0; font-size: 1.15rem; }
      .tag {
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #7dd3fc;
      }
      @media (max-width: 760px) {
        .grid { grid-template-columns: 1fr; }
        .thumb, .tile.tall .thumb { height: 200px; }
      }
    `,
  ],
})
export class ShowcaseGalleryComponent {
  protected readonly config = PEACHWEB_CONFIG;
  protected readonly hovered = signal(-1);
}
