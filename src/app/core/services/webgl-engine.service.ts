import { Injectable, NgZone, inject } from '@angular/core';
import * as THREE from 'three';
import { BloomEffect, EffectComposer, EffectPass, RenderPass } from 'postprocessing';
import { PEACHWEB_CONFIG } from '../config/peachweb-site.config';
import { buildSeaWorld, SeaWorld } from './sea-world-scene.builder';

/** Frame-rate-independent exponential damping: v += (target - v)(1 - e^-λΔt). */
export function damp(current: number, target: number, lambda: number, delta: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * Math.min(delta, 0.05)));
}

@Injectable({ providedIn: 'root' })
export class WebglEngineService {
  private readonly zone = inject(NgZone);

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private composer: EffectComposer | null = null;
  private world: SeaWorld | null = null;
  private canvas: HTMLCanvasElement | null = null;

  private cameraCurve: THREE.CatmullRomCurve3 | null = null;
  private lookCurve: THREE.CatmullRomCurve3 | null = null;

  private scrollTarget = 0;
  private scrollCurrent = 0;
  private velocityTarget = 0;
  private pointerTarget = { x: 0, y: 0 };
  private pointerCurrent = { x: 0, y: 0 };
  private glowTarget = 0.65;
  private artifactFocus = -1;
  private elapsed = 0;

  readonly isMobile =
    typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;
  readonly reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  init(canvas: HTMLCanvasElement): void {
    if (this.renderer) return;
    this.canvas = canvas;

    const dpr = Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2);
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x06283d, 0.028);

    const first = PEACHWEB_CONFIG.waypoints[0];
    this.camera = new THREE.PerspectiveCamera(
      first.fov,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    );
    this.camera.position.set(...first.position);

    this.cameraCurve = new THREE.CatmullRomCurve3(
      PEACHWEB_CONFIG.waypoints.map((w) => new THREE.Vector3(...w.position)),
    );
    this.lookCurve = new THREE.CatmullRomCurve3(
      PEACHWEB_CONFIG.waypoints.map((w) => new THREE.Vector3(...w.lookAt)),
    );

    this.world = buildSeaWorld(this.isMobile);
    this.world.uniforms.pixelRatio.value = dpr;
    this.scene.add(this.world.group);

    this.scene.add(new THREE.AmbientLight(0x8ecbff, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(4, 6, 6);
    this.scene.add(key);
    const pink = new THREE.PointLight(0xec4899, 30, 18);
    pink.position.set(3, 1, 3);
    this.scene.add(pink);
    const cyan = new THREE.PointLight(0x38bdf8, 26, 18);
    cyan.position.set(-3, -4, 3);
    this.scene.add(cyan);

    if (!this.isMobile && !this.reducedMotion) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      const bloom = new BloomEffect({
        luminanceThreshold: 0.8,
        luminanceSmoothing: 0.25,
        intensity: 0.7,
        mipmapBlur: true,
      });
      this.composer.addPass(new EffectPass(this.camera, bloom));
    }

    this.zone.runOutsideAngular(() => {
      window.addEventListener('resize', this.onResize);
      window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    });

    // Expose a tiny handle for the Playwright audit (memory gate).
    (window as unknown as Record<string, unknown>)['__peachwebEngine'] = this;
  }

  private onResize = (): void => {
    if (!this.renderer || !this.camera) return;
    const dpr = Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.composer?.setSize(window.innerWidth, window.innerHeight);
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    if (this.world) this.world.uniforms.pixelRatio.value = dpr;
  };

  private onPointerMove = (event: PointerEvent): void => {
    this.pointerTarget.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.pointerTarget.y = -((event.clientY / window.innerHeight) * 2 - 1);
  };

  setScrollTargets(progress: number, velocity: number): void {
    this.scrollTarget = THREE.MathUtils.clamp(progress, 0, 1);
    this.velocityTarget = velocity;
  }

  setGlow(intensity: number): void {
    this.glowTarget = intensity;
  }

  setArtifactFocus(index: number): void {
    this.artifactFocus = index;
  }

  /** Called from the single unified gsap.ticker (outside Angular's zone). */
  renderFrame(_time: number, delta: number): void {
    if (!this.renderer || !this.scene || !this.camera || !this.world) return;
    const dt = Math.min(delta, 0.05);
    if (!this.reducedMotion) this.elapsed += dt;

    const progress = this.reducedMotion ? 0 : this.scrollTarget;
    this.scrollCurrent = damp(this.scrollCurrent, progress, 5.0, dt);
    this.pointerCurrent.x = damp(this.pointerCurrent.x, this.pointerTarget.x, 5.0, dt);
    this.pointerCurrent.y = damp(this.pointerCurrent.y, this.pointerTarget.y, 5.0, dt);

    const u = this.world.uniforms;
    u.time.value = this.elapsed;
    u.scrollVelocity.value = damp(u.scrollVelocity.value, this.velocityTarget, 4.0, dt);
    u.glow.value = damp(u.glow.value, this.glowTarget, 6.0, dt);
    u.hoverPulse.value = damp(
      u.hoverPulse.value,
      this.artifactFocus >= 0 || this.glowTarget > 1 ? 1 : 0,
      6.0,
      dt,
    );
    u.caustics.value = this.reducedMotion ? 0.35 : 1;

    // Camera spline + FOV + background interpolation between waypoints.
    const p = THREE.MathUtils.clamp(this.scrollCurrent, 0, 1);
    if (this.cameraCurve && this.lookCurve) {
      const pos = this.cameraCurve.getPoint(p);
      const look = this.lookCurve.getPoint(p);
      this.camera.position.set(
        pos.x + this.pointerCurrent.x * 0.35,
        pos.y + this.pointerCurrent.y * 0.22,
        pos.z,
      );
      this.camera.lookAt(look.x + this.pointerCurrent.x * 0.2, look.y, look.z);
    }
    const wp = PEACHWEB_CONFIG.waypoints;
    let i = 0;
    while (i < wp.length - 2 && p > wp[i + 1].scrollProgress) i++;
    const a = wp[i];
    const b = wp[i + 1];
    const span = Math.max(b.scrollProgress - a.scrollProgress, 0.0001);
    const t = THREE.MathUtils.clamp((p - a.scrollProgress) / span, 0, 1);
    this.camera.fov = THREE.MathUtils.lerp(a.fov, b.fov, t);
    this.camera.updateProjectionMatrix();
    const bg = new THREE.Color(a.bgHex).lerp(new THREE.Color(b.bgHex), t);
    this.scene.background = bg;
    if (this.scene.fog instanceof THREE.FogExp2) this.scene.fog.color.copy(bg);
    u.bgBottom.value.copy(bg);
    u.bgTop.value.copy(bg).lerp(new THREE.Color('#0e5a86'), 0.35);

    // Artifact focus scaling.
    this.world.artifacts.forEach((artifact, index) => {
      const target = index === this.artifactFocus ? 1.45 : 1;
      const s = damp(artifact.scale.x, target, 7.0, dt);
      artifact.scale.setScalar(s);
    });
    const crystalTarget = this.glowTarget > 1 ? 1.18 : 1;
    const cs = damp(this.world.crystalCluster.scale.x, crystalTarget, 7.0, dt);
    this.world.crystalCluster.scale.setScalar(cs);

    this.world.update(this.elapsed, dt);

    if (this.composer) {
      this.composer.render(dt);
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  /** Renderer memory snapshot for the audit gate. */
  memoryInfo(): { geometries: number; textures: number } {
    return {
      geometries: this.renderer?.info.memory.geometries ?? 0,
      textures: this.renderer?.info.memory.textures ?? 0,
    };
  }

  dispose(): void {
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointermove', this.onPointerMove);
    if (this.scene) {
      this.scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) material.forEach((m) => m.dispose());
        else material?.dispose();
      });
    }
    this.composer?.dispose();
    this.renderer?.dispose();
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.composer = null;
    this.world = null;
    this.canvas = null;
  }
}
