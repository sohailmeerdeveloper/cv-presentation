/**
 * Scene 8 — Handoff to Asim's half.
 *
 * A brief beat: a new line draws *diagonally* (distinct from Scene 3's
 * horizontal one) with a pencil riding its tip, stops with a pulsing dot,
 * then a single heading-weight line fades in.
 */
import { motion } from 'motion/react'
import { FloatingShapes, PathTraveler } from '../components/Ambient'
import { colors, fadeRise, motionTokens } from '../styles/theme'

const LINE = motionTokens.lineDraw.duration

/** A small pencil, drawn pointing to its tip at (0,0). */
function Pencil() {
  return (
    <g transform="rotate(-135) translate(0 0)">
      <path d="M0 0 L10 -6 L10 6 Z" fill={colors.skin} />
      <path d="M0 0 L4 -2.4 L4 2.4 Z" fill={colors.ink} />
      <rect x="10" y="-6" width="64" height="12" fill={colors.accent} />
      <rect x="74" y="-6" width="8" height="12" fill={colors.mute} />
      <rect x="82" y="-6" width="10" height="12" rx="3" fill="#F3A3A3" />
    </g>
  )
}

export function Scene08Handoff() {
  return (
    <div className="stage">
      <FloatingShapes opacity={0.3} />

      {/* diagonal line from the top-left toward the centre, with a pencil */}
      <div className="absolute inset-0">
        <PathTraveler
          d="M 70 40 C 260 60, 360 170, 500 220 S 760 300, 880 280"
          viewBox="0 0 1000 562"
          duration={LINE}
          strokeWidth={4}
          loopDuration={5}
          tip={<Pencil />}
          className="h-full w-full"
        />
      </div>

      <div className="absolute inset-0 flex items-end justify-center pb-[22vh]">
        <motion.h2
          variants={fadeRise}
          custom={LINE + 0.05}
          initial="hidden"
          animate="show"
          exit="exit"
          className="heading max-w-[80vw] text-center text-title text-ink"
        >
          So how do you actually <span className="text-accent">build</span> one?
        </motion.h2>
      </div>
    </div>
  )
}
