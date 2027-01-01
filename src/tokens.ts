export const MOTION_TOKENS = {
  easeOut: 'cubic-bezier(0.22, 1, 0.36, 1)' as const,
  easeInOut: 'cubic-bezier(0.65, 0, 0.35, 1)' as const,
  easeOutTuple: [0.22, 1, 0.36, 1] as const,
  durations: {
    hover: 200,
    feedback: 250,
    smallText: 500,
    fade: 900,
    largeReveal: 1200,
    loaderMax: 550,
  },
  stagger: {
    tight: 0.08,
    standard: 0.12,
  },
  physics: {
    fixedStep: 1 / 120,
    gravity: 1,
    damping: 0.35,
    pullRange: 0.75,
  },
  breakpoints: {
    tablet: 810,
    desktop: 1200,
  },
} as const;
