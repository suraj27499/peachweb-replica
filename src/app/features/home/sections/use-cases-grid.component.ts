import { Component, inject, signal } from '@angular/core';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';
import { WebglEngineService } from '../../../core/services/webgl-engine.service';

@Component({
  selector: 'app-use-cases-grid',
  standalone: true,
  template: `
    <section class="section" id="use-cases">
      <p class="eyebrow">Use Cases</p>
      <h2>One builder,<br />every kind of 3D story</h2>
      <div class="grid">
        @for (useCase of config.useCases; track useCase.title; let i = $index) {
          <article
            class="glass card"
            [class.active]="hovered() === i"
            (mouseenter)="hover(i)"
            (mouseleave)="hover(-1)"
          >
            <span class="icon">{{ useCase.icon }}</span>
            <span class="tag">{{ useCase.tag }}</span>
            <h3>{{ useCase.title }}</h3>
            <p>{{ useCase.body }}</p>
          </article>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 1.2rem;
        margin-top: 2.4rem;
      }
      .card { padding: 1.6rem; transition: transform 0.35s ease, border-color 0.35s ease; }
      .card.active {
        transform: translateY(-6px) scale(1.02);
        border-color: rgba(56, 189, 248, 0.6);
      }
      .icon { font-size: 1.8rem; display: block; margin-bottom: 0.9rem; color: #f9a8d4; }
      .tag {
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #7dd3fc;
      }
      h3 { color: #fff; margin: 0.6rem 0; font-size: 1.25rem; }
      p { color: #cbd5e1; line-height: 1.6; margin: 0; }
      @media (max-width: 1000px) {
        .grid { grid-template-columns: repeat(2, 1fr); }
      }
      @media (max-width: 560px) {
        .grid { grid-template-columns: 1fr; }
      }
    `,
  ],
})
export class UseCasesGridComponent {
  protected readonly config = PEACHWEB_CONFIG;
  protected readonly hovered = signal(-1);
  private readonly engine = inject(WebglEngineService);

  protected hover(index: number): void {
    this.hovered.set(index);
    // Bring the matching orbital artifact into focus in the 3D scene.
    this.engine.setArtifactFocus(index);
  }
}
