/**
 * Small text building blocks shared by scenes: the per-character type-in,
 * the speech bubble, and the corner presenter label.
 */
import { motion } from 'motion/react'
import { colors } from '../styles/theme'

/* ------------------------------------------------------------ TypeText */

/**
 * Reveals text one character at a time (staggerChildren 0.03 s) with a
 * blinking caret that follows along and keeps blinking at the end.
 */
export function TypeText({
  text,
  delay = 0,
  className = '',
  caret = true,
  perChar = 0.03,
}: {
  text: string
  delay?: number
  className?: string
  caret?: boolean
  perChar?: number
}) {
  return (
    <motion.span
      className={`inline-flex items-baseline whitespace-pre ${className}`}
      initial="hidden"
      animate="show"
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: perChar, delayChildren: delay } } }}
      aria-label={text}
    >
      {Array.from(text).map((ch, i) => (
        <motion.span
          key={i}
          aria-hidden
          variants={{ hidden: { opacity: 0, display: 'none' }, show: { opacity: 1, display: 'inline' } }}
          transition={{ duration: 0.01 }}
        >
          {ch}
        </motion.span>
      ))}
      {caret && (
        <motion.span
          aria-hidden
          className="ml-[0.08em] inline-block self-center bg-accent"
          style={{ width: '0.09em', height: '1.05em', borderRadius: 2 }}
          animate={{ opacity: [1, 1, 0, 0] }}
          transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
        />
      )}
    </motion.span>
  )
}

/* -------------------------------------------------------- SpeechBubble */

/** Pops in with a scale overshoot [0, 1.08, 1], tail pointing down-left. */
export function SpeechBubble({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={`relative inline-block ${className}`}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: [0, 1.08, 1], opacity: 1 }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      style={{ transformOrigin: '18% 100%' }}
    >
      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: delay + 0.5 }}
      >
        <div
          className="whitespace-nowrap rounded-[1.4em] border-[3px] border-ink bg-white px-[1.1em] py-[0.6em] font-semibold text-ink"
          style={{ fontSize: 'clamp(1.1rem, 2.4vw, 2.2rem)', letterSpacing: '-0.02em', boxShadow: `6px 6px 0 ${colors.ink}` }}
        >
          {children}
        </div>
        <svg viewBox="0 0 40 30" className="absolute" style={{ left: '14%', bottom: -24, width: 34 }} aria-hidden>
          <path d="M2 0 L10 26 L28 0" fill="#fff" stroke={colors.ink} strokeWidth="3" strokeLinejoin="round" />
          <rect x="0" y="-4" width="34" height="6" fill="#fff" />
        </svg>
      </motion.div>
    </motion.div>
  )
}

/* ------------------------------------------------------ PresenterLabel */

/** Quiet corner attribution ("Sohail" / "Asim") — plain fade only. */
export function PresenterLabel({ name, delay = 0.9 }: { name: string; delay?: number }) {
  return (
    <motion.div
      className="pointer-events-none absolute left-[3vw] top-[3.2vh] flex items-center gap-2 text-label font-semibold uppercase tracking-[0.16em] text-mute"
      initial={{ opacity: 0 }}
      animate={{ opacity: 0.7 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      transition={{ duration: 0.6, delay }}
    >
      <motion.span
        className="block h-2 w-2 rounded-full bg-accent"
        animate={{ scale: [1, 1.3, 1] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      {name}
    </motion.div>
  )
}
