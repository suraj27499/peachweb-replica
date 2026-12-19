import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';
import { WebglEngineService } from '../../../core/services/webgl-engine.service';

@Component({
  selector: 'app-webgl-canvas',
  standalone: true,
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
  styles: [
    `
      :host {
        position: fixed;
        inset: 0;
        z-index: 0;
        display: block;
      }
      canvas {
        width: 100%;
        height: 100%;
        display: block;
      }
    `,
  ],
})
export class WebglCanvasComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true })
  private readonly canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly engine = inject(WebglEngineService);

  ngAfterViewInit(): void {
    this.engine.init(this.canvasRef.nativeElement);
  }

  ngOnDestroy(): void {
    this.engine.dispose();
  }
}
