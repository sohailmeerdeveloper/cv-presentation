/**
 * Closing slide: "Thank you!" draws itself, both presenters stand either
 * side, paper planes loop overhead and a few paper scraps drift down.
 * This is the resting slide for questions.
 */
import { useMemo } from 'react'
import { motion } from 'motion/react'
import { DrawText } from '../components/DrawText'
import { Mark } from '../components/Mark'
import { Doodle, Person, SlideHeader } from '../components/Common'
import { PaperPlane } from '../components/Backdrop'
import { colors, fromLeft, fromRight } from '../styles/theme'

function Scraps() {
  const bits = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        left: (i * 37) % 100,
        w: 0.8 + ((i * 7) % 6) * 0.25,
        delay: (i * 0.61) % 7,
        dur: 8 + ((i * 3) % 6),
        color: [colors.accent, colors.blue, colors.marker, colors.teal][i % 4],
      })),
    [],
  )
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {bits.map((b, i) => (
        <motion.span
          key={i}
          className="absolute block rounded-[2px]"
          style={{ left: `${b.left}%`, top: '-4vh', width: `${b.w}vmin`, height: `${b.w * 0.55}vmin`, background: b.color, opacity: 0.75 }}
          animate={{ y: ['0vh', '112vh'], rotate: [0, 540], rotateX: [0, 720], x: ['0vw', '2vw', '-2vw', '0vw'] }}
          transition={{ duration: b.dur, repeat: Infinity, delay: b.delay, ease: 'linear' }}
        />
      ))}
    </div>
  )
}

export function SceneThanks({ index }: { index: number }) {
  return (
    <div className="absolute inset-0">
      <Scraps />
      <SlideHeader index={index} topic="The end" />
      <Doodle kind="star" x="16%" y="16%" color={colors.marker} delay={2} size="7vmin" />
      <Doodle kind="squiggle" x="78%" y="18%" color={colors.accentSoft} delay={2.4} size="9vmin" />

      {/* looping plane */}
      <motion.div
        className="absolute left-0 top-0"
        animate={{ x: ['-10vw', '30vw', '60vw', '110vw'], y: ['30vh', '14vh', '22vh', '6vh'], rotate: [-10, -18, 6, -20] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
      >
        <PaperPlane size="7vmin" color="#fff" />
      </motion.div>

      <div className="absolute inset-x-0 top-[20vh] flex flex-col items-center">
        <DrawText lines="Thank you!" size="min(15vw, 22vh)" color={colors.ink} delay={0.6} stagger={0.1} duration={1.3} />
        <motion.div className="mt-[3vh] font-hand font-bold text-accent" style={{ fontSize: 'min(6vw, 8vh)' }} initial={{ opacity: 0, scale: 0.5, rotate: -10 }} animate={{ opacity: 1, scale: 1, rotate: -3 }} transition={{ delay: 2.6, type: 'spring', stiffness: 200, damping: 12 }}>
          <Mark type="circle" delay={3.2} color={colors.blue} strokeWidth={4}>
            Any questions?
          </Mark>
        </motion.div>
      </div>

      <motion.div className="absolute bottom-0 left-[6vw] flex flex-col items-center" variants={fromLeft} initial="hidden" animate="show" custom={1.4}>
        <Person body="ShirtPantsWB" face="SmileBig" hair="ShortScratch" facialHair="Chin" height="42vh" />
      </motion.div>
      <motion.div className="absolute bottom-0 right-[6vw] flex flex-col items-center" variants={fromRight} initial="hidden" animate="show" custom={1.6}>
        <Person body="PointingFingerWB" face="SmileBig" hair="ShortVolumed" height="42vh" flip />
      </motion.div>
      <motion.div className="absolute bottom-[4vh] inset-x-0 text-center font-display font-semibold text-ink-2" style={{ fontSize: 'min(2.6vw, 3.6vh)' }} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 3.4 }}>
        <span className="text-blue">Sohail</span> <span className="font-hand text-accent">and</span> <span className="text-accent">Asim</span>
      </motion.div>
    </div>
  )
}
