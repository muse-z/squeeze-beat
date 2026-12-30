/** The app's motion tokens: every animation takes its timing from here. */
export const motion = {
  /** A press's scale. */
  pressScale: 0.96,
  /** The target ring while squeezing, against 1 at rest. */
  squeezeScale: 1.1,
  /** The spring the target ring moves on between squeeze and relax. */
  phaseSpring: { stiffness: 260, damping: 18 },
  /** How long the phase label takes to cross-fade, in ms. */
  labelFade: 140,
  /** How long a notice takes to arrive, in ms, and how far it drops, in points. */
  noticeIn: 240,
  noticeDrop: 8,
  /** How many points a note falls each second. */
  fallSpeed: 150,
} as const;
