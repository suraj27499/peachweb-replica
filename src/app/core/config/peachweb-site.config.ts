/**
 * Single source of truth for copy, palette, camera waypoints and asset URLs.
 * Post-build customisation should only require editing this file.
 */
export interface CameraWaypoint {
  scrollProgress: number;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  bgHex: string;
}

export interface CardContent {
  title: string;
  body: string;
  tag: string;
  icon: string;
}

export const PEACHWEB_CONFIG = {
  brand: {
    name: 'PeachWeb',
    tagline: 'No-Code Builder for WebGL 3D Websites',
    primaryCta: 'Get Started',
    secondaryCta: 'Book a Call',
  },
  nav: ['Use Cases', 'Resources', 'Pricing', 'Features', 'Gallery', 'Blog'],
  preloaderSteps: [
    'Loading Experience',
    'Adding Animations',
    'Adding Effects',
    'Adding Lights',
    'Animating Jellyfish',
    'Creating Sea World',
  ],
  hero: {
    titleA: '3D Websites',
    titleB: 'in Minutes',
    subcopy:
      'No-Code Builder for WebGL 3D Websites — Powering award winners & nominees',
    cue: 'Scroll down & dive in',
  },
  awards: [
    { value: '4x', label: 'No-Code Site of the Month — beating Wix, Webflow and WordPress' },
    { value: '2025', label: 'Top Web Design Trend (Muzli)' },
    { value: '60fps', label: 'WebGL performance, no code required' },
  ],
  clients: ['Nike', 'Sigma Software', 'Humanity Protocol', 'Futurama', 'Awwwards', 'CSSDA'],
  features: [
    {
      title: 'Drag & Drop 3D Scene Editor',
      body: 'Place models, lights and cameras visually. What you see in the editor is exactly what ships to the browser.',
      tag: 'No Code',
      icon: '◈',
    },
    {
      title: 'Animation Keyframe Timeline',
      body: 'Choreograph scroll-driven camera moves and object animation on a familiar timeline, frame by frame.',
      tag: 'Motion',
      icon: '◎',
    },
    {
      title: 'Peach Node Editor (Custom GLSL)',
      body: 'Drop into low code when you need bespoke shaders — wire nodes, preview live, publish instantly.',
      tag: 'Low Code',
      icon: '⬡',
    },
  ] as CardContent[],
  useCases: [
    {
      title: 'Ecommerce',
      body: '3D product landing pages that let shoppers orbit, zoom and customise before they buy.',
      tag: 'Product',
      icon: '⬢',
    },
    {
      title: 'Tech',
      body: 'High-FPS fluid WebGL visuals for launches, dashboards and developer storytelling.',
      tag: 'SaaS',
      icon: '◇',
    },
    {
      title: 'Creative',
      body: 'Keyframe portfolio animations and award-calibre scenes without a WebGL team.',
      tag: 'Portfolio',
      icon: '✦',
    },
    {
      title: 'Storytelling',
      body: 'Scroll-triggered worlds that unfold chapter by chapter as visitors dive deeper.',
      tag: 'Editorial',
      icon: '◐',
    },
  ] as CardContent[],
  showcase: [
    { title: 'Abyssal Commerce', category: 'Ecommerce', hue: 199 },
    { title: 'Neon Atelier', category: 'Creative', hue: 322 },
    { title: 'Orbital SaaS', category: 'Tech', hue: 258 },
    { title: 'Coral Chronicle', category: 'Storytelling', hue: 16 },
    { title: 'Glass Botanica', category: 'Ecommerce', hue: 152 },
    { title: 'Deep Signal', category: 'Tech', hue: 214 },
  ],
  experts: {
    title: 'Get your 3D Website with our Experts',
    body: 'UI blocks, layouts, 3D models and WebGL effects — designed, built and optimised by the team behind the platform.',
    services: ['UI Blocks', 'Layouts', '3D Models', 'WebGL Effects'],
    stats: [
      { value: 'AWS', label: 'CDN-scale global delivery' },
      { value: '4x', label: 'Site of the Month wins' },
      { value: '0', label: 'Lines of code required' },
    ],
    testimonials: [
      {
        quote: 'We shipped an award-nominated 3D landing page in days, not months.',
        name: 'Creative Director',
        role: 'Digital Studio',
      },
      {
        quote: 'The scroll choreography alone lifted our time-on-page dramatically.',
        name: 'Head of Growth',
        role: 'SaaS Brand',
      },
    ],
  },
  palette: {
    abyssBase: '#050816',
    oceanNavy: '#0b132b',
    coreRgb: [0.1, 0.22, 0.62] as [number, number, number],
    rimRgb: [0.96, 0.45, 0.71] as [number, number, number],
    cyanRgb: [0.22, 0.88, 0.98] as [number, number, number],
  },
  assets: {
    /** Null = procedural jellyfish mesh (default, no external assets). */
    customJellyfishGlbUrl: null as string | null,
    hdriUrl: null as string | null,
  },
  waypoints: [
    { scrollProgress: 0.0, position: [0, 1.0, 8.2], lookAt: [0.6, 0.8, 0], fov: 45, bgHex: '#06283d' },
    { scrollProgress: 0.18, position: [0.9, 0.4, 5.6], lookAt: [0.4, 0.2, 0], fov: 48, bgHex: '#07203a' },
    { scrollProgress: 0.34, position: [-1.4, -1.6, 4.2], lookAt: [0, -1.8, 0], fov: 48, bgHex: '#090d2e' },
    { scrollProgress: 0.54, position: [1.5, -3.4, 5.0], lookAt: [0, -3.4, 0], fov: 46, bgHex: '#0a1030' },
    { scrollProgress: 0.72, position: [-0.8, -5.0, 5.8], lookAt: [0, -5.0, 0], fov: 45, bgHex: '#081426' },
    { scrollProgress: 0.88, position: [0, -6.2, 6.8], lookAt: [0, -6.4, 0], fov: 44, bgHex: '#06182e' },
    { scrollProgress: 1.0, position: [0, -7.2, 7.5], lookAt: [0, -7.2, 0], fov: 45, bgHex: '#050816' },
  ] as CameraWaypoint[],
} as const;

export type PeachWebConfig = typeof PEACHWEB_CONFIG;
