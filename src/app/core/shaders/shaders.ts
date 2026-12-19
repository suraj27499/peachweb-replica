/**
 * Custom GLSL shaders, kept as raw strings so Angular's builder needs no
 * GLSL loader plugin. Mirrors the .glsl specification in the design doc.
 */

export const JELLYFISH_VERT = /* glsl */ `
uniform float uTime;
uniform float uScrollVelocity;
uniform float uHoverPulse;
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
  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  vViewPosition = -mvPosition.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const JELLYFISH_FRAG = /* glsl */ `
uniform float uTime;
uniform vec3 uCoreColor;
uniform vec3 uRimColor;
uniform vec3 uCyanAccent;
uniform float uGlowIntensity;
uniform float uOpacity;
varying vec3 vNormal;
varying vec3 vViewPosition;
varying vec2 vUv;
varying float vY;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewPosition);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  float causticBand = 0.5 + 0.5 * sin(vUv.y * 22.0 - uTime * 2.8 + sin(vUv.x * 14.0 + uTime));
  float stripes = 0.5 + 0.5 * sin(vUv.x * 40.0 + vY * 3.0);
  vec3 biolume = mix(uRimColor, uCyanAccent, causticBand * 0.65);
  vec3 color = mix(uCoreColor, biolume, clamp(fresnel * uGlowIntensity, 0.0, 1.0));
  color += biolume * stripes * 0.05 * uGlowIntensity;
  float alpha = clamp((0.13 + fresnel * 0.58) * uOpacity, 0.0, 1.0);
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
uniform vec3 uTopColor;
uniform vec3 uBottomColor;
uniform float uCaustics;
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
  vec3 base = mix(uBottomColor, uTopColor, pow(vUv.y, 1.4));
  float rays = caustic(vUv * vec2(1.6, 1.0), uTime * 0.35);
  float shaft = pow(max(0.0, 1.0 - abs(vUv.x - 0.68) * 2.2), 2.0) * vUv.y;
  vec3 color = base + vec3(0.22, 0.75, 0.95) * rays * 0.13 * uCaustics;
  color += vec3(0.35, 0.75, 0.95) * shaft * 0.07 * uCaustics;
  gl_FragColor = vec4(color, 1.0);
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
  gl_PointSize = aScale * uPixelRatio * (14.0 / -mv.z);
  vAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 1.4 + aPhase * 3.0));
}
`;

export const PLANKTON_FRAG = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float falloff = smoothstep(0.5, 0.0, length(d));
  gl_FragColor = vec4(uColor, falloff * vAlpha * 0.8);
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
