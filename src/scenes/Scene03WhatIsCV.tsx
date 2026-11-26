/**
 * Scene 3 — "What is a CV?" + the motivating question.
 *
 * Line-draw across the upper third (stops at ~70% with a pulsing dot) →
 * heading → the Character rises in → waves (elbow pivot) → speech bubble
 * pops: "Hi! I need a job." Idle: blinking, breathing, floating job icons.
 */
import { motion } from 'motion/react'
import { Character } from '../components/Character'
import { DrawLine, FloatingShapes, PulseDot, DotGrid } from '../components/Ambient'
import { SpeechBubble } from '../components/Typography'
import { BriefcaseIcon, DocumentIcon } from '../components/illustrations/Icons'
import { fadeRise, motionTokens } from '../styles/theme'

const LINE = motionTokens.lineDraw.duration

export function Scene03WhatIsCV() {
  return (
    <div className="stage">
      <FloatingShapes opacity={0.4} />
      <DotGrid className="bottom-[8vh] right-[6vw]" />
      {/* line across the upper third, stopping at 70% */}
      <DrawLine d="M 40 205 C 180 150, 300 260, 450 205 S 640 170, 700 200" />
      <PulseDot x="70%" y="20%" delay={LINE} />

      <motion.h2
        variants={fadeRise}
        custom={LINE - 0.1}
        initial="hidden"
        animate="show"
        exit="exit"
        className="heading absolute inset-x-0 top-[25vh] text-center text-title text-ink"
      >
        What is a <span className="text-accent">CV</span>?
      </motion.h2>

      {/* character, centred low */}
      <motion.div
        className="absolute bottom-[3vh] left-1/2"
        style={{ height: '50vh', aspectRatio: '340 / 400', translateX: '-50%' }}
        variants={fadeRise}
        custom={LINE + 0.2}
        initial="hidden"
        animate="show"
        exit="exit"
      >
        <Character outfit="#4A5060" waveKey={1} waveDelay={LINE + 0.8} className="h-full w-full" />

        {/* speech bubble pops as the wave finishes */}
        <div className="absolute" style={{ left: '60%', top: '-16%' }}>
          <SpeechBubble delay={LINE + 0.8 + 1.5}>
            Hi! I need a <span className="text-accent">job.</span>
          </SpeechBubble>
        </div>

        {/* floating "job hunt" props */}
        <motion.div
          className="absolute"
          style={{ left: '-30%', top: '34%', width: '22%' }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1, y: [0, -12, 0], rotate: [-6, 4, -6] }}
          transition={{
            opacity: { delay: LINE + 3.2, duration: 0.5 },
            scale: { delay: LINE + 3.2, duration: 0.5 },
            y: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
            rotate: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
          }}
        >
          <BriefcaseIcon size="100%" />
        </motion.div>
        <motion.div
          className="absolute"
          style={{ right: '-26%', top: '52%', width: '17%' }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1, y: [0, 10, 0], rotate: [8, -4, 8] }}
          transition={{
            opacity: { delay: LINE + 3.4, duration: 0.5 },
            scale: { delay: LINE + 3.4, duration: 0.5 },
            y: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
            rotate: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
          }}
        >
          <DocumentIcon size="100%" accent />
        </motion.div>
      </motion.div>
    </div>
  )
}
