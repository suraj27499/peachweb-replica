/**
 * Single source of truth for copy, palette, camera waypoints and asset URLs.
 * Structure/copy mirror peachweb.io's homepage (studied 2026-12-20):
 * nav + dropdowns, hero, intro/steps, awards, launch band, gallery,
 * use cases, unlocking band, experts (+ steps), final CTA, footer.
 * Post-build customisation should only require editing this file.
 */
export interface CameraWaypoint {
  scrollProgress: number;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  bgHex: string;
}

export interface NavLink {
  label: string;
  description: string;
  anchor: string;
}

export interface NavGroup {
  /** Optional sub-heading inside a dropdown (e.g. "Uses", "Categories"). */
  heading?: string;
  items: NavLink[];
}

export interface NavItem {
  label: string;
  anchor: string;
  groups?: NavGroup[];
  /** Mega-menu thumbnail panel: procedural gradient art kind + caption. */
  preview?: { kind: 'product' | 'usecases' | 'resources'; title: string; body: string };
}

export interface Step {
  title: string;
  body: string;
}

export interface AwardCard {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  anchor: string;
}

export interface UseCase {
  title: string;
  body: string;
  hue: number;
}

export interface ShowcaseItem {
  title: string;
  category: string;
  hue: number;
}

export interface CtaBand {
  id: string;
  headingLead: string;
  headingAccent: string;
  ctas: { label: string; anchor: string; primary: boolean }[];
}

export interface FooterColumn {
  heading: string;
  links: { label: string; anchor: string }[];
}

export const PEACHWEB_CONFIG = {
  brand: {
    name: 'PeachWeb',
    tagline: 'No-Code Builder for WebGL 3D Websites',
    primaryCta: 'Get Started',
    secondaryCta: 'Book a Call',
    loginCta: 'Login',
    /** Lowercase wordmark shown in the black preloader. */
    wordmark: 'peachweb',
    needHelp: 'Need help?',
  },
  nav: [
    {
      label: 'Product',
      anchor: '#get-started',
      preview: {
        kind: 'product',
        title: 'The 3D Builder',
        body: 'Design, animate and publish WebGL sites visually.',
      },
      groups: [
        {
          heading: 'Product',
          items: [
            { label: 'Features', description: 'About the builder', anchor: '#get-started' },
          ],
        },
        {
          heading: 'Uses',
          items: [
            { label: 'Ecommerce', description: 'Increase conversion', anchor: '#use-cases' },
            { label: 'Storytelling', description: 'Immersive stories', anchor: '#use-cases' },
            { label: 'Creative & Tech', description: 'Stand out', anchor: '#use-cases' },
            { label: 'Portfolio', description: 'Be creative', anchor: '#use-cases' },
          ],
        },
      ],
    },
    {
      label: 'Use Cases',
      anchor: '#use-cases',
      preview: {
        kind: 'usecases',
        title: 'Made with PeachWeb',
        body: 'Award-winning 3D websites, built without code.',
      },
      groups: [
        {
          heading: 'Explore',
          items: [{ label: 'Gallery', description: 'Browse 3D websites', anchor: '#showcase' }],
        },
        {
          heading: 'Categories',
          items: [
            { label: 'Ecommerce', description: 'Increase conversion', anchor: '#use-cases' },
            { label: 'Storytelling', description: 'Immersive stories', anchor: '#use-cases' },
            { label: 'Creative and Tech', description: 'Stand out', anchor: '#use-cases' },
            { label: 'Portfolio', description: 'Be creative', anchor: '#use-cases' },
          ],
        },
      ],
    },
    {
      label: 'Resources',
      anchor: '#showcase',
      preview: {
        kind: 'resources',
        title: 'Learn & Grow',
        body: 'Templates, tutorials and a community of creators.',
      },
      groups: [
        {
          heading: 'Resources',
          items: [
            { label: 'Marketplace', description: 'Awesome templates', anchor: '#showcase' },
            { label: 'Tutorials', description: 'Watch lessons', anchor: '#get-started' },
            { label: 'Discord', description: 'Help & Support', anchor: '#footer' },
            { label: 'Blog', description: 'Latest news', anchor: '#footer' },
            { label: 'Hire an Expert', description: 'Get professional help', anchor: '#experts' },
            { label: 'Contact Sales', description: 'Have any questions?', anchor: '#experts' },
          ],
        },
      ],
    },
    { label: 'Pricing', anchor: '#experts' },
  ] as NavItem[],
  preloaderSteps: [
    'Loading Experience',
    'Adding Animations',
    'Adding Effects',
    'Adding Lights',
    'Animating Jellyfish',
    'Creating Sea World',
  ],
  hero: {
    title: '3D Websites in Minutes',
    subtitle: 'No-Code Builder for WebGL 3D Websites',
    cue: 'Scroll down & dive in',
  },
  intro: {
    heading: 'No-Code Builder for WebGL 3D Websites.',
    primaryCta: "Get started — it's free",
    experienceLabel: 'Experience',
    builder: {
      siteName: 'Untitled 3D Site',
      headline: 'Run Beyond Gravity',
      subline: 'Featherlight knit. Orbital energy return.',
      price: '$189',
      publish: 'Publish',
    },
  },
  steps: [
    {
      title: 'Tell us About Yourself',
      body: 'Answer a few quick questions so your starting point is tailored to your brand and goals.',
    },
    {
      title: 'Pick Your Theme',
      body: 'Choose from award-calibre 3D themes and templates, then make the look your own.',
    },
    {
      title: 'Edit & Launch',
      body: 'Swap in your content, fine-tune the scene visually, and publish — no code needed.',
    },
  ] as Step[],
  awards: [
    {
      eyebrow: 'Award Winning',
      title: '4x No-Code Site of the Month',
      body: 'Beating Wix, Webflow and Wordpress.',
      cta: 'Get Started',
      anchor: '#get-started',
    },
    {
      eyebrow: 'Trend Setting',
      title: 'Top Web Design Trend 2025',
      body: 'Muzli claims Interactive 3D elements are transforming web design.',
      cta: 'Explore Now',
      anchor: '#showcase',
    },
  ] as AwardCard[],
  launchBand: {
    id: 'launch',
    headingLead: 'Launch your Visually Stunning',
    headingAccent: 'Interactive 3D Website.',
    ctas: [
      { label: 'Book a Call', anchor: '#experts', primary: false },
      { label: 'Browse Gallery', anchor: '#showcase', primary: true },
    ],
  } as CtaBand,
  showcaseCategories: ['Ecommerce', 'Tech', 'Creative', 'Storytelling'],
  showcase: [
    { title: 'Abyssal Commerce', category: 'Ecommerce', hue: 199 },
    { title: 'Coral Chronicle', category: 'Storytelling', hue: 16 },
    { title: 'Orbital SaaS', category: 'Tech', hue: 258 },
    { title: 'Neon Atelier', category: 'Creative', hue: 322 },
    { title: 'Glass Botanica', category: 'Ecommerce', hue: 152 },
    { title: 'Paper Planets', category: 'Storytelling', hue: 36 },
    { title: 'Deep Signal', category: 'Tech', hue: 214 },
    { title: 'Velvet Runway', category: 'Ecommerce', hue: 282 },
    { title: 'Mono Portfolio', category: 'Creative', hue: 190 },
  ] as ShowcaseItem[],
  useCases: [
    {
      title: 'Ecommerce',
      body: 'Turn product pages into interactive 3D showcases that help shoppers buy with confidence.',
      hue: 199,
    },
    {
      title: 'Tech',
      body: 'Give launches and product stories fluid, high-impact WebGL visuals.',
      hue: 258,
    },
    {
      title: 'Creative',
      body: 'Build portfolio pieces and campaign sites with award-level motion.',
      hue: 322,
    },
    {
      title: 'Storytelling',
      body: 'Unfold scroll-driven 3D stories that pull visitors in chapter by chapter.',
      hue: 16,
    },
  ] as UseCase[],
  unlockingBand: {
    id: 'unlocking',
    headingLead: 'Unlocking Award Winning',
    headingAccent: 'Websites in Minutes.',
    ctas: [{ label: 'Talk to Us', anchor: '#experts', primary: true }],
  } as CtaBand,
  experts: {
    titleLead: 'Get your 3D Website',
    titleAccent: 'with our Experts.',
    body: 'Work with Peach experts and a ready library of UI blocks, layouts, animations, 3D models and WebGL effects to get a polished site live fast.',
    services: ['UI Blocks', 'Layouts', 'Animations', '3D Models', 'WebGL Effects'],
  },
  marqueeKeywords: [
    'Wow Factor',
    'Stand Out',
    'Captivate',
    'Innovative',
    'Best Visuals',
    'Engaging',
    'Interactive',
    'WebGL',
    'Cinematic',
    'Storytelling',
  ],
  finalBand: {
    id: 'start',
    headingLead: 'Start building',
    headingAccent: 'magic today.',
    ctas: [
      { label: 'Book a Call', anchor: '#experts', primary: false },
      { label: 'Get Started', anchor: '#get-started', primary: true },
    ],
  } as CtaBand,
  footer: {
    columns: [
      {
        heading: 'Product',
        links: [{ label: 'Features', anchor: '#get-started' }],
      },
      {
        heading: 'Resources',
        links: [
          { label: 'Marketplace', anchor: '#showcase' },
          { label: 'Tutorials', anchor: '#get-started' },
          { label: 'Discord', anchor: '#footer' },
          { label: 'Contact Sales', anchor: '#experts' },
        ],
      },
      {
        heading: 'Use Cases',
        links: [
          { label: 'Ecommerce', anchor: '#use-cases' },
          { label: 'Storytelling', anchor: '#use-cases' },
          { label: 'Creative and Tech', anchor: '#use-cases' },
          { label: 'Portfolio', anchor: '#use-cases' },
        ],
      },
      {
        heading: 'Plans',
        links: [{ label: 'Pricing', anchor: '#experts' }],
      },
    ] as FooterColumn[],
    socials: ['Discord', 'YouTube', 'X', 'LinkedIn', 'Instagram'],
    copyright: 'Peach Worlds Ltd © 2025',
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
