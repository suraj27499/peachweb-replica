import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { AssetLoaderService } from '../../core/services/asset-loader.service';
import { ScrollOrchestratorService } from '../../core/services/scroll-orchestrator.service';
import { PreloaderComponent } from '../../shared/components/preloader/preloader.component';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { WebglCanvasComponent } from '../../shared/components/webgl-canvas/webgl-canvas.component';
import { HeroSectionComponent } from './sections/hero-section.component';
import { AwardsSocialComponent } from './sections/awards-social.component';
import { FeaturesBentoComponent } from './sections/features-bento.component';
import { UseCasesGridComponent } from './sections/use-cases-grid.component';
import { ShowcaseGalleryComponent } from './sections/showcase-gallery.component';
import { ExpertsFooterComponent } from './sections/experts-footer.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    PreloaderComponent,
    NavbarComponent,
    WebglCanvasComponent,
    HeroSectionComponent,
    AwardsSocialComponent,
    FeaturesBentoComponent,
    UseCasesGridComponent,
    ShowcaseGalleryComponent,
    ExpertsFooterComponent,
  ],
  template: `
    <app-preloader />
    <app-webgl-canvas />
    <app-navbar />
    <main class="scroll-layer">
      <app-hero-section />
      <app-awards-social />
      <app-features-bento />
      <app-use-cases-grid />
      <app-showcase-gallery />
      <app-experts-footer />
    </main>
  `,
  styles: [
    `
      .scroll-layer {
        position: relative;
        z-index: 10;
        pointer-events: none;
      }
      .scroll-layer :is(a, button, .card, .tile, .chip, blockquote) {
        pointer-events: auto;
      }
    `,
  ],
})
export class HomeComponent implements OnInit, OnDestroy {
  private readonly loader = inject(AssetLoaderService);
  private readonly scroll = inject(ScrollOrchestratorService);

  async ngOnInit(): Promise<void> {
    await this.loader.load();
    this.scroll.start();
  }

  ngOnDestroy(): void {
    this.scroll.destroy();
  }
}
