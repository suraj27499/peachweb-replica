import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { PEACHWEB_CONFIG } from '../../core/config/peachweb-site.config';
import { AssetLoaderService } from '../../core/services/asset-loader.service';
import { ScrollOrchestratorService } from '../../core/services/scroll-orchestrator.service';
import { PreloaderComponent } from '../../shared/components/preloader/preloader.component';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { WebglCanvasComponent } from '../../shared/components/webgl-canvas/webgl-canvas.component';
import { HeroSectionComponent } from './sections/hero-section.component';
import { IntroStepsComponent } from './sections/intro-steps.component';
import { AwardsComponent } from './sections/awards.component';
import { CtaBandComponent } from './sections/cta-band.component';
import { ShowcaseGalleryComponent } from './sections/showcase-gallery.component';
import { UseCasesComponent } from './sections/use-cases.component';
import { ExpertsComponent } from './sections/experts.component';
import { KeywordMarqueeComponent } from './sections/keyword-marquee.component';
import { FooterComponent } from './sections/footer.component';

/**
 * Homepage section order mirrors peachweb.io: centred hero over the
 * jellyfish scene, intro (large heading, pastel portal, builder
 * showcase, steps), awards, launch band, gallery, use cases,
 * unlocking band, experts (+ steps), keyword marquee, final CTA band,
 * footer.
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    PreloaderComponent,
    NavbarComponent,
    WebglCanvasComponent,
    HeroSectionComponent,
    IntroStepsComponent,
    AwardsComponent,
    CtaBandComponent,
    ShowcaseGalleryComponent,
    UseCasesComponent,
    ExpertsComponent,
    KeywordMarqueeComponent,
    FooterComponent,
  ],
  template: `
    <app-preloader />
    <app-webgl-canvas />
    <app-navbar />
    <main class="scroll-layer">
      <app-hero-section />
      <app-intro-steps />
      <app-awards />
      <app-cta-band [band]="config.launchBand" />
      <app-showcase-gallery />
      <app-use-cases />
      <app-cta-band [band]="config.unlockingBand" />
      <app-experts />
      <app-keyword-marquee />
      <app-cta-band [band]="config.finalBand" />
      <app-footer />
    </main>
  `,
  styles: [
    `
      .scroll-layer {
        position: relative;
        z-index: 10;
        pointer-events: none;
      }
      .scroll-layer :is(a, button, .card, .tile, .chip, [data-interactive]) {
        pointer-events: auto;
      }
    `,
  ],
})
export class HomeComponent implements OnInit, OnDestroy {
  protected readonly config = PEACHWEB_CONFIG;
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
