/**
 * Desk + laptop (foreground) and chair (background), drawn in the
 * <Character /> coordinate system so the seated pose lines up exactly.
 * While "typing", tiny keystroke dashes float up from behind the laptop and
 * the logo on the lid glows — a quiet sign of work in progress.
 */
import { motion } from 'motion/react'
import { colors } from '../../styles/theme'

export function Chair() {
  return (
    <motion.g
      data-part="chair"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <rect x="52" y="120" width="96" height="140" rx="22" fill={colors.line} />
      <rect x="94" y="258" width="12" height="60" fill={colors.mute} />
      <path d="M62 330 L100 314 L138 330" stroke={colors.mute} strokeWidth="8" strokeLinecap="round" fill="none" />
    </motion.g>
  )
}

export function Desk({ typing = false }: { typing?: boolean }) {
  return (
    <motion.g
      data-part="desk"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* laptop lid (we see its back) */}
      <path d="M58 172 L142 172 Q148 172 148 178 L148 238 L52 238 L52 178 Q52 172 58 172 Z" fill="#C9CDD6" />
      <motion.circle
        cx="100"
        cy="204"
        r="7"
        fill={colors.accent}
        animate={typing ? { opacity: [0.55, 1, 0.55], scale: [1, 1.18, 1] } : { opacity: 0.8 }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      />
      {/* desk top + front */}
      <rect x="-40" y="236" width="280" height="14" rx="7" fill={colors.ink} />
      <rect x="-26" y="250" width="252" height="100" fill={colors.soft} />
      <rect x="-26" y="250" width="252" height="100" fill="none" stroke={colors.line} strokeWidth="2" />
      <path d="M150 274 h56 M150 296 h40" stroke={colors.line} strokeWidth="4" strokeLinecap="round" />
      <circle cx="198" cy="320" r="5" fill={colors.mute} />
      {/* a small mug, because people who write CVs drink coffee */}
      <g>
        <rect x="176" y="208" width="26" height="28" rx="5" fill={colors.paper} stroke={colors.ink} strokeWidth="3" />
        <path d="M202 216 q10 0 10 8 q0 8 -10 8" fill="none" stroke={colors.ink} strokeWidth="3" />
        {[0, 1].map((i) => (
          <motion.path
            key={i}
            d={`M${184 + i * 9} 202 q-4 -7 0 -14 q4 -7 0 -14`}
            fill="none"
            stroke={colors.mute}
            strokeWidth="2.5"
            strokeLinecap="round"
            animate={{ opacity: [0, 0.8, 0], y: [4, -6, -14] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: i * 1.1, ease: 'easeOut' }}
          />
        ))}
      </g>
      {/* keystroke dashes */}
      {typing &&
        [0, 1, 2, 3].map((i) => (
          <motion.rect
            key={i}
            x={66 + i * 20}
            y="160"
            width="10"
            height="4"
            rx="2"
            fill={i % 2 ? colors.accent : colors.mute}
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: [0, 1, 0], y: [8, -18, -34] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.3, ease: 'easeOut' }}
          />
        ))}
    </motion.g>
  )
}
