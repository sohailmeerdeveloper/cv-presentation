/**
 * Scene 7 — "Where are CVs used?" (closing Sohail's half)
 *
 * Heading + supporting line, a row of four animated field icons
 * (academia, research, medicine, worldwide) that pop in and keep their own
 * tiny loops, then the pro/con pair side by side with a 0.1 s stagger.
 */
import { motion } from 'motion/react'
import { FloatingShapes } from '../components/Ambient'
import { PresenterLabel } from '../components/Typography'
import { AcademiaIcon, ArrowIcon, CheckIcon, GlobeIcon, MedicineIcon, ResearchIcon } from '../components/illustrations/Icons'
import { fadeRise } from '../styles/theme'

const FIELDS = [
  { label: 'Academia', Icon: AcademiaIcon },
  { label: 'Research', Icon: ResearchIcon },
  { label: 'Medicine', Icon: MedicineIcon },
  { label: 'Many countries', Icon: GlobeIcon },
]

export function Scene07WhereUsed() {
  return (
    <div className="stage">
      <FloatingShapes opacity={0.3} />
      <PresenterLabel name="Sohail" />

      <div className="absolute inset-0 flex flex-col items-center justify-center px-[6vw] text-center" style={{ gap: '4.5vh' }}>
        <div className="flex flex-col items-center" style={{ gap: '2vh' }}>
          <motion.h2 variants={fadeRise} initial="hidden" animate="show" exit="exit" className="heading text-title text-ink">
            Where are CVs used?
          </motion.h2>
          <motion.p variants={fadeRise} custom={0.08} initial="hidden" animate="show" exit="exit" className="max-w-[60vw] text-body text-mute">
            Academia, research, medicine — and in many countries, <span className="text-ink">for any job at all.</span>
          </motion.p>
        </div>

        {/* the four fields */}
        <div className="flex items-end justify-center" style={{ gap: '4vw' }}>
          {FIELDS.map(({ label, Icon }, i) => (
            <motion.div
              key={label}
              className="flex flex-col items-center"
              style={{ gap: '1.4vh' }}
              initial={{ opacity: 0, y: 24, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, transition: { duration: 0.35, ease: 'easeIn' } }}
              transition={{ duration: 0.6, delay: 0.35 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                className="flex items-center justify-center rounded-[28%] border-[3px] border-ink bg-white"
                style={{ width: 'clamp(4.5rem, 10vh, 8rem)', height: 'clamp(4.5rem, 10vh, 8rem)', boxShadow: '5px 5px 0 #111317' }}
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.35 }}
              >
                <Icon size="66%" />
              </motion.div>
              <span className="font-semibold text-ink" style={{ fontSize: 'clamp(0.85rem, 1.3vw, 1.25rem)' }}>
                {label}
              </span>
            </motion.div>
          ))}
        </div>

        {/* pro / con pair */}
        <div className="flex flex-wrap items-stretch justify-center" style={{ gap: '2vw' }}>
          {[
            { Icon: CheckIcon, text: 'Thorough — shows your complete history', strong: true },
            { Icon: ArrowIcon, text: 'Needs tailoring for different audiences', strong: false },
          ].map(({ Icon, text, strong }, i) => (
            <motion.div
              key={text}
              variants={fadeRise}
              custom={1 + i * 0.1}
              initial="hidden"
              animate="show"
              exit="exit"
              className={`flex items-center gap-[1vw] rounded-2xl border-2 px-[1.6vw] py-[1.6vh] text-left text-body ${
                strong ? 'border-accent bg-accent-soft text-ink' : 'border-line bg-white text-ink'
              }`}
            >
              <Icon size="clamp(2rem, 4.2vh, 3.2rem)" />
              <span className="font-semibold">{text}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
