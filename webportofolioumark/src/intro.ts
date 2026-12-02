export const INTRO_GATHER = 1600
export const INTRO_HOLD = 2000
export const INTRO_CHANGE = 1000
export const INTRO_DISSOLVE = 1800
export const INTRO_DURATION =
  INTRO_GATHER + INTRO_HOLD + INTRO_CHANGE + INTRO_HOLD + INTRO_DISSOLVE

type IntroProgress = {
  scatter: number
  phrase: number
  morph: number
  complete: boolean
  label: 'WELCOME' | 'TO MY PORTOFOLIO' | ''
}

const smoothstep = (progress: number) => {
  const clamped = Math.min(1, Math.max(0, progress))
  return clamped * clamped * (3 - 2 * clamped)
}

export function introProgress(elapsed: number): IntroProgress {
  const changeStart = INTRO_GATHER + INTRO_HOLD
  const dissolveStart = changeStart + INTRO_CHANGE + INTRO_HOLD
  const complete = elapsed >= INTRO_DURATION

  return {
    scatter: 1 - smoothstep(elapsed / INTRO_GATHER),
    phrase: smoothstep((elapsed - changeStart) / INTRO_CHANGE),
    morph: 1 - smoothstep((elapsed - dissolveStart) / INTRO_DISSOLVE),
    complete,
    label: complete ? '' : elapsed < changeStart ? 'WELCOME' : 'TO MY PORTOFOLIO',
  }
}
