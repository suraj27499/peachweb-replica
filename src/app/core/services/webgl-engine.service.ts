import { Injectable, NgZone, inject } from '@angular/core';
import * as THREE from 'three';
import { BloomEffect, EffectComposer, EffectPass, RenderPass } from 'postprocessing';
import { PEACHWEB_CONFIG } from '../config/peachweb-site.config';
import { buildSeaWorld, SeaWorld } from './sea-world-scene.builder';

/**
 * Original peachweb.io indigo identity. Waypoint bgHex values live in config
 * (teal/ocean family); the engine blends them strongly toward these so the
 * scene always sits in deep indigo regardless of config values.
 */
const INDIGO_DEEP = new THREE.Color('#120644');
const INDIGO = new THREE.Color('#20174e');
const VIOLET = new THREE.Color('#5328ff');

/** Frame-rate-independent exponential damping: v += (target - v)(1 - e^-λΔt). */
export function damp(current: number, target: number, lambda: number, delta: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * Math.min(delta, 0.05)));
}

/**
 * Fish mascot swim path keyed to scroll progress, in world space (the
 * camera descends y 1 -> -7.2 over the page): bottom centre of the hero,
 * across the awards, a large blurred foreground pass mid-page (scaled up,
 * faded, halo on), then down to the footer reef.
 */
interface FishKeyframe {
  p: number;
  x: number;
  y: number;
  z: number;
  scale: number;
  opacity: number;
  halo: number;
}

const FISH_PATH: FishKeyframe[] = [
  { p: 0.0, x: 0.1, y: -1.85, z: 0.6, scale: 1, opacity: 1, halo: 0 },
  { p: 0.14, x: 2.7, y: -1.35, z: -0.3, scale: 0.95, opacity: 1, halo: 0 },
  { p: 0.3, x: -2.5, y: -2.75, z: -0.2, scale: 1, opacity: 1, halo: 0 },
  { p: 0.44, x: 0.6, y: -3.75, z: 1.4, scale: 1.5, opacity: 0.75, halo: 0.18 },
  { p: 0.55, x: 1.15, y: -4.15, z: 2.45, scale: 1.95, opacity: 0.45, halo: 0.4 },
  { p: 0.67, x: -2.9, y: -5.35, z: -0.6, scale: 0.95, opacity: 1, halo: 0 },
  { p: 0.85, x: 1.9, y: -7.0, z: -0.4, scale: 1, opacity: 1, halo: 0 },
  { p: 1.0, x: 0.15, y: -8.35, z: 0.25, scale: 1.05, opacity: 1, halo: 0 },
];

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
  /** Fish heading (rotation.y): 0 swims +X, PI swims -X. */
  private fishHeading = 0;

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
    this.renderer.toneMappingExposure = 1.0;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x120644, 0.028);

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

    this.scene.add(new THREE.AmbientLight(0xc3b3ff, 1.0));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(4, 6, 6);
    this.scene.add(key);
    const pink = new THREE.PointLight(0xff4fd8, 30, 18);
    pink.position.set(3, 1, 3);
    this.scene.add(pink);
    const cyan = new THREE.PointLight(0x00f0ff, 26, 18);
    cyan.position.set(-3, -4, 3);
    this.scene.add(cyan);

    if (!this.isMobile && !this.reducedMotion) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      // High threshold + gentle intensity: only the brightest rim/heart
      // highlights bloom, so bells keep their pink-violet-cyan colour and
      // the indigo backdrop is not lifted into periwinkle.
      const bloom = new BloomEffect({
        luminanceThreshold: 0.75,
        luminanceSmoothing: 0.25,
        intensity: 0.55,
        mipmapBlur: true,
      });
      this.composer.addPass(new EffectPass(this.camera, bloom));
    }
    // Custom ShaderMaterials lack the colorspace chunk: the composer
    // sRGB-encodes the whole frame, direct rendering (mobile / reduced
    // motion) does not. Tell the shaders to encode themselves in direct
    // mode so desktop and mobile land on the same deep indigo instead of
    // desktop washing out to periwinkle or mobile dropping to near-black.
    this.world.uniforms.outputEncode.value = this.composer ? 0 : 1;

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

  /**
   * Swim the fish mascot along FISH_PATH for the smoothed scroll progress:
   * smoothstep-eased interpolation between keyframes, heading flipped to
   * the travel direction, gentle bobbing, CPU tail wag + fin flap. Under
   * reduced motion the fish is a static small presence in the hero.
   */
  private updateFish(progress: number, delta: number): void {
    if (!this.world) return;
    const fish = this.world.fish;

    if (this.reducedMotion) {
      const home = FISH_PATH[0];
      fish.group.position.set(home.x, home.y, home.z);
      fish.group.rotation.set(0, 0, 0);
      fish.group.scale.setScalar(0.85);
      fish.tail.rotation.y = 0;
      fish.fins.forEach((fin) => (fin.rotation.x = 0));
      fish.materials.forEach(({ material, baseOpacity }) => (material.opacity = baseOpacity));
      fish.haloMaterial.opacity = 0;
      return;
    }

    let i = 0;
    while (i < FISH_PATH.length - 2 && progress > FISH_PATH[i + 1].p) i++;
    const a = FISH_PATH[i];
    const b = FISH_PATH[i + 1];
    const span = Math.max(b.p - a.p, 0.0001);
    const raw = THREE.MathUtils.clamp((progress - a.p) / span, 0, 1);
    const t = raw * raw * (3 - 2 * raw); // smoothstep ease between keyframes
    const lerp = (from: number, to: number): number => THREE.MathUtils.lerp(from, to, t);

    const bob = Math.sin(this.elapsed * 2.1) * 0.09;
    fish.group.position.set(
      lerp(a.x, b.x) + Math.sin(this.elapsed * 0.9) * 0.05,
      lerp(a.y, b.y) + bob,
      lerp(a.z, b.z),
    );
    fish.group.scale.setScalar(lerp(a.scale, b.scale));

    // Face the travel direction; damping through PI/2 reads as a turn.
    const dx = b.x - a.x;
    if (Math.abs(dx) > 0.01) {
      this.fishHeading = damp(this.fishHeading, dx >= 0 ? 0 : Math.PI, 3.5, delta);
    }
    fish.group.rotation.y = this.fishHeading + Math.sin(this.elapsed * 7.5 - 0.6) * 0.07;
    fish.group.rotation.z = Math.sin(this.elapsed * 2.1 + 0.8) * 0.05;

    // Tail wag + fin flap; scroll velocity makes the fish swim harder.
    const velocity = Math.abs(this.world.uniforms.scrollVelocity.value);
    const wagAmp = 0.5 + Math.min(velocity * 0.0006, 0.3);
    fish.tail.rotation.y = Math.sin(this.elapsed * 7.5) * wagAmp;
    fish.fins.forEach((fin, index) => {
      fin.rotation.x = (index === 0 ? 1 : -1) * Math.sin(this.elapsed * 7.5 + 0.7) * 0.45;
    });

    // Foreground pass: fade the body and raise the blur halo.
    const opacity = lerp(a.opacity, b.opacity);
    fish.materials.forEach(
      ({ material, baseOpacity }) => (material.opacity = baseOpacity * opacity),
    );
    fish.haloMaterial.opacity = lerp(a.halo, b.halo);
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
    // God rays are strongest at the surface (hero) and fade with depth.
    u.godRays.value = THREE.MathUtils.lerp(
      1, 0.3, THREE.MathUtils.clamp(this.scrollCurrent, 0, 1),
    );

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
    // Config waypoint colour, pulled into the indigo identity: deep indigo
    // at the bottom, indigo with a violet lift at the top. Waypoint-to-
    // waypoint variation survives as a subtle shift, never teal.
    const configBg = new THREE.Color(a.bgHex).lerp(new THREE.Color(b.bgHex), t);
    const bg = configBg.clone().lerp(INDIGO_DEEP, 0.88);
    this.scene.background = bg;
    if (this.scene.fog instanceof THREE.FogExp2) this.scene.fog.color.copy(bg);
    u.bgBottom.value.copy(bg);
    // Barely-there top lift: indigo #20174e with only a whisper of violet,
    // so the hero stays deep dark like the original (and like mobile,
    // which has no bloom/composer brightening).
    u.bgTop.value.copy(configBg).lerp(INDIGO, 0.85).lerp(VIOLET, 0.04);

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
    this.updateFish(p, dt);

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
        // Sprites share an internal geometry — leave it alone; their
        // material (and its canvas texture) is still disposed below.
        if (!(obj instanceof THREE.Sprite)) mesh.geometry?.dispose();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        const disposeMaterial = (m: THREE.Material): void => {
          (m as THREE.Material & { map?: THREE.Texture | null }).map?.dispose();
          m.dispose();
        };
        if (Array.isArray(material)) material.forEach(disposeMaterial);
        else if (material) disposeMaterial(material);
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
