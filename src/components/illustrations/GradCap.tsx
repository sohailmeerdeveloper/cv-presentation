/**
 * Graduation cap, drawn in <Character />'s coordinate system so it sits
 * exactly on the head. It drops in from above with a playful "plop":
 * y −40 → 0 and a rotate overshoot [−8, 3, 0]. The tassel swings forever.
 */
import { motion } from 'motion/react'
import { colors } from '../../styles/theme'

export function GradCap() {
  return (
    <motion.g
      data-part="cap"
      initial={{ y: -40, opacity: 0, rotate: -8 }}
      animate={{ y: 0, opacity: 1, rotate: [-8, 3, 0] }}
      exit={{ y: -40, opacity: 0, transition: { duration: 0.3, ease: 'easeIn' } }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      style={{ transformBox: 'view-box', originX: '100px', originY: '30px' }}
    >
      {/* skull cap */}
      <path d="M70 26 L130 26 L127 46 Q100 56 73 46 Z" fill="#2B45D6" />
      {/* board */}
      <path d="M44 22 L100 4 L156 22 L100 40 Z" fill={colors.accent} />
      <path d="M44 22 L100 40 L156 22" fill="none" stroke="#2B45D6" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="100" cy="22" r="3.5" fill={colors.ink} />
      {/* tassel: swings gently, pivoting on the button */}
      <motion.g
        animate={{ rotate: [0, 7, -3, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
        style={{ transformBox: 'view-box', originX: '100px', originY: '22px' }}
      >
        <path d="M100 22 L140 30 L140 52" fill="none" stroke={colors.ink} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="135" y="50" width="10" height="14" rx="3" fill="#F5B83D" />
      </motion.g>
    </motion.g>
  )
}
