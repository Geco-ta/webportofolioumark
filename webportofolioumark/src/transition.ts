export const MORPH_IN = 950
export const MORPH_HOLD = 550
export const MORPH_OUT = 1050
export const TRANSITION_DURATION = MORPH_IN + MORPH_HOLD + MORPH_OUT
export type ParticleTransition = { label: string; startedAt: number }
const smooth = (value: number) => { const t = Math.max(0, Math.min(1, value)); return t * t * (3 - 2 * t) }
export function morphProgress(elapsed: number) {
  if (elapsed < MORPH_IN) return smooth(elapsed / MORPH_IN)
  if (elapsed < MORPH_IN + MORPH_HOLD) return 1
  return 1 - smooth((elapsed - MORPH_IN - MORPH_HOLD) / MORPH_OUT)
}
