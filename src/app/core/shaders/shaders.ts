/**
 * Custom GLSL shaders, kept as raw strings so Angular's builder needs no
 * GLSL loader plugin. Mirrors the .glsl specification in the design doc.
 *
 * Palette follows the original peachweb.io identity: deep navy/indigo
 * (#20174e / #120644), a large translucent pink/peach hero jellyfish with
 * orange-pink tentacles, purple + cyan companions, electric cyan
 * (#00f0ff) and violet (#5328ff) highlights.
 */

export const JELLYFISH_VERT = /* glsl */ `
uniform float uTime;
uniform float uScrollVelocity;
uniform float uHoverPulse;
uniform float uEdgeFade; // 1 for oral-arm ribbons, 0 for bell / tentacles
varying vec3 vNormal;
varying vec3 vViewPosition;
varying vec2 vUv;
varying float vY;

void main() {
  vUv = uv;
  vY = position.y;
  vec3 pos = position;
  float swimPhase = uTime * 2.1 - pos.y * 2.8;
  float contraction = sin(swimPhase) * 0.16 * smoothstep(1.2, -1.2, pos.y);
  float velocityWarp = clamp(uScrollVelocity * 0.0018, -0.18, 0.18);
  pos.xz *= (1.0 + contraction + velocityWarp + uHoverPulse * 0.08);
  pos.y += cos(uTime * 1.6 + pos.x * 2.2) * 0.07;
  // Oral arms drift and curl toward their tips instead of hanging rigid.
  float tipWeight = uEdgeFade * clamp(0.75 - pos.y, 0.0, 1.6);
  pos.x += sin(uTime * 1.7 + pos.y * 3.2) * 0.09 * tipWeight;
  pos.z += cos(uTime * 1.35 + pos.y * 2.6) * 0.07 * tipWeight;
  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  vViewPosition = -mvPosition.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const JELLYFISH_FRAG = /* glsl */ `
uniform float uTime;
uniform vec3 uCoreColor;   // saturated violet body
uniform vec3 uRimColor;    // hot pink-violet rim
uniform vec3 uCyanAccent;  // electric cyan #00f0ff
uniform vec3 uWarmColor;   // peach crown wash (hero jellyfish)
uniform vec3 uTentacleColor; // tentacle-tip colour (orange-pink on hero)
uniform float uAccentStrength; // how far the skirt melts toward the accent
uniform float uWarmth;     // 1 = peach hero, 0 = purple / cyan companion
uniform float uGlowIntensity;
uniform float uOpacity;
uniform float uEdgeFade;   // 1 for oral-arm ribbons (shader-faded edges)
uniform float uOutputEncode; // 1 when rendering direct (no composer)
varying vec3 vNormal;
varying vec3 vViewPosition;
varying vec2 vUv;
varying float vY;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewPosition);
  // Broader, stronger Fresnel so the bell reads saturated, not washed out.
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.1);
  float causticBand = 0.5 + 0.5 * sin(vUv.y * 22.0 - uTime * 2.8 + sin(vUv.x * 14.0 + uTime));
  float stripes = 0.5 + 0.5 * sin(vUv.x * 40.0 + vY * 3.0);
  // Vertical gradient: pink crown melting toward the accent at the skirt.
  // The hero keeps only a whisper of cyan (low uAccentStrength) so it stays
  // pink/peach; the cyan companion melts fully.
  float skirt = smoothstep(0.9, -1.4, vY);
  vec3 biolume = mix(uRimColor, uCyanAccent,
    clamp((causticBand * 0.38 + skirt * 0.52) * uAccentStrength, 0.0, 1.0));
  // Resting glow (0.6) lands near 0.8: saturated Fresnel colour that stays
  // below clipping instead of blowing out to white under bloom.
  float glow = 0.45 + uGlowIntensity * 0.55;
  vec3 color = mix(uCoreColor, biolume, clamp(fresnel * glow, 0.0, 1.0));
  // Warm inner core near the crown: peach on the hero (uWarmth 1), barely
  // lifted toward white and well under 1.0 so the bell keeps its hue.
  float coreGlow = smoothstep(-0.2, 0.85, vY) * (1.0 - fresnel);
  vec3 coreTint = mix(uRimColor, uWarmColor, uWarmth);
  color += mix(coreTint, vec3(1.0), 0.08) * coreGlow * (0.16 + 0.14 * uWarmth) * glow;
  // Peach wash over the upper bell's Fresnel rim — the warmer crown.
  float crown = smoothstep(0.05, 0.85, vY);
  color = mix(color, mix(color, uWarmColor, 0.6), crown * fresnel * uWarmth * 0.7);
  color += biolume * stripes * 0.05 * glow;
  color *= 1.0 + fresnel * 0.38 * glow;
  // Tentacles / oral arms: colour grades along their length from the rim
  // hue at the root to uTentacleColor at the tip (orange-pink on the hero,
  // magenta / teal on the companions). Applied after the Fresnel lift and
  // scaled under 1.0 so the strands stay saturated, never blown white.
  float tentacle = smoothstep(-0.25, -2.0, vY);
  vec3 tentacleGrad = mix(uRimColor, uTentacleColor, tentacle);
  vec3 tentacleColor = tentacleGrad * (0.5 + 0.42 * fresnel + 0.22 * causticBand) * glow;
  color = mix(color, tentacleColor, tentacle * 0.85);
  float alpha = clamp((0.26 + fresnel * 0.68) * uOpacity, 0.0, 1.0);
  alpha *= mix(1.0, 0.78, tentacle); // tips dissolve into the deep
  // Ribbons fade out on every edge — no visible rectangle.
  float edge = smoothstep(0.0, 0.42, vUv.x) * (1.0 - smoothstep(0.58, 1.0, vUv.x));
  edge *= smoothstep(0.0, 0.5, vUv.y) * (1.0 - smoothstep(0.82, 1.0, vUv.y) * 0.6);
  alpha *= mix(1.0, edge, uEdgeFade);
  // ShaderMaterial has no colorspace chunk: the desktop composer sRGB-
  // encodes the frame, direct (mobile) rendering does not. Encode here in
  // direct mode so both paths land on the same colours.
  color = mix(color, pow(max(color, vec3(0.0)), vec3(0.4545)), uOutputEncode);
  gl_FragColor = vec4(color, alpha);
}
`;

export const CAUSTICS_BG_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const CAUSTICS_BG_FRAG = /* glsl */ `
uniform float uTime;
uniform vec3 uTopColor;    // indigo #20174e family
uniform vec3 uBottomColor; // deep indigo #120644 family
uniform float uCaustics;
uniform float uGodRays;    // 1 at the surface (hero), fading with depth
uniform float uOutputEncode; // 1 when rendering direct (no composer)
varying vec2 vUv;

float caustic(vec2 uv, float t) {
  vec2 p = mod(uv * 6.28318, 6.28318) - 250.0;
  vec2 i = vec2(p);
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < 4; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 4.0;
  c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 7.0);
}

void main() {
  vec3 base = mix(uBottomColor, uTopColor, pow(vUv.y, 1.35));
  // Soft purple-blur glows, as in the original hero backdrop. Kept faint:
  // these are linear-space additions and the desktop composer sRGB-encodes
  // them, so even small coefficients read as a visible violet wash over
  // the deep indigo (#120644 / #20174e).
  float violetGlow = exp(-length((vUv - vec2(0.74, 0.82)) * vec2(1.5, 2.1)) * 3.1);
  float lavenderGlow = exp(-length((vUv - vec2(0.16, 0.62)) * vec2(1.7, 2.3)) * 3.4);
  base += vec3(0.325, 0.157, 1.0) * violetGlow * 0.04;    // #5328ff
  base += vec3(0.765, 0.702, 1.0) * lavenderGlow * 0.015; // #c3b3ff
  // Cyan caustics shimmering through the indigo.
  float rays = caustic(vUv * vec2(1.6, 1.0), uTime * 0.35);
  base += vec3(0.0, 0.94, 1.0) * rays * 0.022 * uCaustics; // #00f0ff
  // Angled god-ray shafts falling from the surface: pale cyan-white,
  // concentrated at the top of the backdrop (the hero slice) and fading
  // as the camera descends; uGodRays deepens that fade with scroll.
  float shaftBand = 0.5 + 0.5 * sin((vUv.x * 1.35 + vUv.y * 0.55) * 14.0 + uTime * 0.22);
  float shafts = pow(shaftBand, 3.0) * pow(vUv.y, 2.4);
  float mainShaft = pow(max(0.0, 1.0 - abs(vUv.x - 0.68) * 2.2), 2.0) * pow(vUv.y, 1.6);
  float sideShaft = pow(max(0.0, 1.0 - abs(vUv.x - 0.3) * 2.8), 2.0) * pow(vUv.y, 1.8);
  base += vec3(0.45, 0.85, 1.0)
    * (shafts * 0.017 + mainShaft * 0.026 + sideShaft * 0.013)
    * uCaustics * uGodRays;
  // Gentle vignette into the deep indigo at the corners.
  float vignette = smoothstep(1.25, 0.35, length(vUv - vec2(0.5, 0.55)));
  base *= mix(0.58, 1.0, vignette);
  // Match the composer path's sRGB encode when rendering direct (mobile),
  // otherwise the linear indigo values write out near-black.
  base = mix(base, pow(max(base, vec3(0.0)), vec3(0.4545)), uOutputEncode);
  gl_FragColor = vec4(base, 1.0);
}
`;

export const PLANKTON_VERT = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
attribute float aScale;
attribute float aPhase;
varying float vAlpha;

void main() {
  vec3 pos = position;
  pos.y += sin(uTime * 0.25 + aPhase) * 0.35 + mod(uTime * 0.05 + aPhase, 2.0);
  pos.x += cos(uTime * 0.18 + aPhase * 1.7) * 0.25;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  // Fine marine snow, not stars: half the old size, capped.
  gl_PointSize = min(aScale * uPixelRatio * (7.0 / -mv.z), 5.0 * uPixelRatio);
  vAlpha = 0.2 + 0.45 * (0.5 + 0.5 * sin(uTime * 1.4 + aPhase * 3.0));
}
`;

export const PLANKTON_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uOutputEncode; // 1 when rendering direct (no composer)
varying float vAlpha;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float falloff = pow(smoothstep(0.5, 0.0, length(d)), 1.8);
  vec3 color = mix(uColor, pow(max(uColor, vec3(0.0)), vec3(0.4545)), uOutputEncode);
  gl_FragColor = vec4(color, falloff * vAlpha * 0.5);
}
`;

/**
 * Rising bubbles: points that drift up and wrap over the full depth of the
 * scene (hero surface to footer reef), wobbling as they climb. The fragment
 * draws a thin bright rim with a specular dot — a bubble, not a speck.
 */
export const BUBBLE_VERT = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
attribute float aScale;
attribute float aPhase;
varying float vAlpha;

void main() {
  vec3 pos = position;
  // Rise ~0.55 units/s, wrapping over a 14-unit column (y -10.5 .. 3.5).
  float rise = mod(pos.y + 10.5 + uTime * (0.4 + aScale * 0.22) + aPhase * 3.0, 14.0);
  pos.y = rise - 10.5;
  pos.x += sin(uTime * 1.6 + aPhase * 6.0 + pos.y * 0.8) * 0.12;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = min(aScale * uPixelRatio * (26.0 / -mv.z), 22.0 * uPixelRatio);
  // Fade in/out at the wrap ends so bubbles never pop.
  vAlpha = smoothstep(0.0, 1.2, rise) * (1.0 - smoothstep(12.8, 14.0, rise));
}
`;

export const BUBBLE_FRAG = /* glsl */ `
uniform float uOutputEncode; // 1 when rendering direct (no composer)
varying float vAlpha;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float dist = length(d) * 2.0; // 0 centre, 1 edge
  if (dist > 1.0) discard;
  float rim = smoothstep(0.72, 0.97, dist) * (1.0 - smoothstep(0.97, 1.0, dist));
  float glint = pow(max(0.0, 1.0 - length(d - vec2(-0.16, 0.16)) * 4.5), 2.0);
  vec3 color = vec3(0.75, 0.95, 1.0);
  color = mix(color, pow(max(color, vec3(0.0)), vec3(0.4545)), uOutputEncode);
  float alpha = (rim * 0.5 + glint * 0.55 + 0.04) * vAlpha;
  gl_FragColor = vec4(color, alpha);
}
`;

export const GALLERY_CARD_FRAG = /* glsl */ `
uniform sampler2D uTexture;
uniform float uHover;
uniform float uScrollVelocity;
uniform float uTime;
varying vec2 vUv;

void main() {
  vec2 uv = vUv;
  float wave = sin(uv.y * 12.0 + uTime * 4.0) * 0.015 * uHover;
  uv.x += wave;
  float shift = clamp(abs(uScrollVelocity) * 0.0004 + uHover * 0.008, 0.0, 0.025);
  float r = texture2D(uTexture, uv + vec2(shift, 0.0)).r;
  float g = texture2D(uTexture, uv).g;
  float b = texture2D(uTexture, uv - vec2(shift, 0.0)).b;
  gl_FragColor = vec4(r, g, b, 1.0);
}
`;
