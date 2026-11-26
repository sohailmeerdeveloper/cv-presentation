/**
 * The example CV that Asim builds, section by section.
 *
 * A realistic two-column A4 page: header (photo, name, contacts), then a
 * main column (profile, education, experience, projects) and a tinted
 * sidebar (skills, languages, certificates, references). Every section is
 * blank (dashed placeholder lines) until its step arrives, then it "writes"
 * itself in, line by line. Sizes are in cqw so the page scales as one
 * object, and BuildSequence zooms the camera onto the active section.
 */
import { forwardRef, type ReactNode } from 'react'
import { motion } from 'motion/react'
import Peep from '../lib/peep'
import { EnvelopeSimple, LinkedinLogo, MapPin, Phone } from '@phosphor-icons/react'
import { colors } from '../styles/theme'

export type SectionKey = 'personal' | 'summary' | 'education' | 'experience' | 'projects' | 'skills'
export const SECTION_STEP: Record<SectionKey, number> = { personal: 1, summary: 2, education: 3, experience: 4, projects: 5, skills: 6 }

const WRITE_DELAY = 1.25 // wait for the camera to arrive

/** One line that is written in left → right. */
function W({ i = 0, children, className = '', style }: { i?: number; children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ clipPath: 'inset(-20% 100% -20% 0)', opacity: 0.4 }}
      animate={{ clipPath: 'inset(-20% -2% -20% 0)', opacity: 1 }}
      transition={{ duration: 0.75, delay: WRITE_DELAY + i * 0.32, ease: [0.45, 0, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

function Blank({ rows = 2, widths = [88, 64, 76, 52] }: { rows?: number; widths?: number[] }) {
  return (
    <div className="flex flex-col" style={{ gap: '1.4cqw', paddingTop: '0.6cqw' }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="rounded-full border-dashed" style={{ width: `${widths[i % widths.length]}%`, height: '1.9cqw', borderWidth: '0.25cqw', borderColor: colors.line }} />
      ))}
    </div>
  )
}

function Heading({ children, filled, tone = colors.blue }: { children: string; filled: boolean; tone?: string }) {
  return (
    <div className="flex items-center" style={{ gap: '1.6cqw', marginBottom: '1.1cqw' }}>
      <span className="font-extrabold uppercase" style={{ color: filled ? tone : colors.mute, fontSize: '2.25cqw', letterSpacing: '0.16em', transition: 'color .5s' }}>
        {children}
      </span>
      <span className="flex-1" style={{ height: '0.25cqw', background: filled ? tone : colors.line, opacity: 0.5, transition: 'background .5s' }} />
    </div>
  )
}

interface SectionProps {
  id: SectionKey
  step: number
  active: boolean
  children: (filled: boolean) => ReactNode
  className?: string
  style?: React.CSSProperties
}

const Section = forwardRef<HTMLDivElement, SectionProps>(function Section({ id, step, active, children, className = '', style }, ref) {
  const filled = step >= SECTION_STEP[id]
  return (
    <div ref={ref} data-section={id} className={`relative ${className}`} style={style}>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute"
        style={{ inset: '-1.6cqw -2cqw', borderRadius: '1.6cqw', border: `0.4cqw solid ${colors.accent}`, background: 'rgba(232,97,60,0.05)' }}
        initial={false}
        animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 1.04 }}
        transition={{ duration: 0.5, delay: active ? 1 : 0 }}
      />
      {/* key change replays the write-in when a section fills */}
      <div key={filled ? 'f' : 'b'} className="relative">
        {children(filled)}
      </div>
    </div>
  )
})

const t = {
  name: { fontSize: '6.4cqw', lineHeight: 1.0, letterSpacing: '-0.02em' },
  role: { fontSize: '2.7cqw' },
  body: { fontSize: '2.05cqw', lineHeight: 1.42 },
  small: { fontSize: '1.85cqw', lineHeight: 1.38 },
  strong: { fontSize: '2.3cqw', lineHeight: 1.35 },
}

export const CVDocument = forwardRef<HTMLDivElement, { step: number; activeKey: SectionKey | null; refs: Record<SectionKey, React.RefObject<HTMLDivElement | null>> }>(function CVDocument({ step, activeKey, refs }, ref) {
  const a = (k: SectionKey) => activeKey === k
  return (
    <div
      ref={ref}
      className="relative overflow-hidden bg-white text-ink"
      style={{ containerType: 'inline-size', aspectRatio: '1 / 1.414', borderRadius: '1.2cqw', boxShadow: '0 1.5cqw 4cqw rgba(27,36,51,0.25), 0 0 0 0.25cqw rgba(27,36,51,0.15)' }}
    >
      {/* ---------------------------------------------------- header */}
      <Section ref={refs.personal} id="personal" step={step} active={a('personal')} style={{ padding: '4.4cqw 4.4cqw 3.4cqw 5cqw', background: colors.paper2 }}>
        {(filled) => (
          <div className="flex items-center" style={{ gap: '4cqw' }}>
            <div className="flex-none overflow-hidden rounded-full" style={{ width: '17cqw', height: '17cqw', background: filled ? colors.blueSoft : 'transparent', border: `0.4cqw ${filled ? 'solid' : 'dashed'} ${filled ? colors.blue : colors.line}` }}>
              {filled && (
                <motion.div initial={{ y: '40%', opacity: 0 }} animate={{ y: '0%', opacity: 1 }} transition={{ delay: WRITE_DELAY, duration: 0.7 }} style={{ width: '100%', height: '100%' }}>
                  <Peep style={{ width: '100%', height: '100%' }} body="Shirt" face="Smile" hair="ShortVolumed" strokeColor={colors.ink} backgroundColor="#fff" viewBox={{ x: '60', y: '-40', width: '760', height: '760' }} />
                </motion.div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              {filled ? (
                <>
                  <W i={0} className="font-display font-bold" style={t.name}>
                    Ali Hassan
                  </W>
                  <W i={1} className="font-semibold" style={{ ...t.role, color: colors.accent, marginTop: '0.8cqw' }}>
                    Computer Science Graduate
                  </W>
                  <div className="grid grid-cols-2" style={{ fontSize: '2.2cqw', lineHeight: 1.5, gap: '0.8cqw 2.4cqw', marginTop: '2.4cqw' }}>
                    {[
                      [Phone, '+92 300 1234567'],
                      [EnvelopeSimple, 'ali.hassan@email.com'],
                      [MapPin, 'Lahore, Pakistan'],
                      [LinkedinLogo, 'linkedin.com/in/alihassan'],
                    ].map(([Icon, text], i) => {
                      const I = Icon as typeof Phone
                      return (
                        <W key={i} i={2 + i} className="flex items-center whitespace-nowrap" style={{ gap: '1cqw' }}>
                          <I weight="fill" color={colors.blue} style={{ width: '2.3cqw', height: '2.3cqw', flex: 'none' }} />
                          {text as string}
                        </W>
                      )
                    })}
                  </div>
                </>
              ) : (
                <Blank rows={3} widths={[70, 46, 90]} />
              )}
            </div>
          </div>
        )}
      </Section>

      <div className="grid" style={{ gridTemplateColumns: '1.75fr 1fr', minHeight: '100%' }}>
        {/* ------------------------------------------------ main column */}
        <div className="flex flex-col" style={{ padding: '3.6cqw 4cqw 3cqw 5cqw', gap: '3.2cqw' }}>
          <Section ref={refs.summary} id="summary" step={step} active={a('summary')}>
            {(filled) => (
              <>
                <Heading filled={filled}>Profile</Heading>
                {filled ? (
                  <W i={0} style={t.body} className="text-ink-2">
                    Motivated Computer Science graduate with hands-on web development experience from an internship and university projects. A quick learner and team player, looking for an entry-level software developer role.
                  </W>
                ) : (
                  <Blank rows={3} />
                )}
              </>
            )}
          </Section>

          <Section ref={refs.education} id="education" step={step} active={a('education')}>
            {(filled) => (
              <>
                <Heading filled={filled}>Education</Heading>
                {filled ? (
                  <div className="flex flex-col" style={{ gap: '1.4cqw' }}>
                    {[
                      ['BS Computer Science', 'City University, Lahore', '2021 – 2025', 'CGPA 3.4 / 4.0'],
                      ['Intermediate (ICS)', 'City Science College, Lahore', '2019 – 2021', 'Marks: 82%'],
                      ['Matriculation (Science)', 'Model High School, Lahore', '2017 – 2019', 'Marks: 88%'],
                    ].map(([deg, school, yrs, grade], i) => (
                      <W key={deg} i={i}>
                        <div className="flex items-baseline justify-between" style={{ gap: '2cqw' }}>
                          <span className="font-bold" style={t.strong}>
                            {deg}
                          </span>
                          <span className="whitespace-nowrap font-semibold" style={{ ...t.small, color: colors.blue }}>
                            {yrs}
                          </span>
                        </div>
                        <div className="text-ink-2" style={t.small}>
                          {school} · {grade}
                        </div>
                      </W>
                    ))}
                  </div>
                ) : (
                  <Blank rows={3} />
                )}
              </>
            )}
          </Section>

          <Section ref={refs.experience} id="experience" step={step} active={a('experience')}>
            {(filled) => (
              <>
                <Heading filled={filled}>Experience</Heading>
                {filled ? (
                  <div className="flex flex-col" style={{ gap: '1.5cqw' }}>
                    {[
                      {
                        role: 'Web Development Intern',
                        org: 'BrightTech Solutions, Lahore',
                        yrs: 'Jun – Aug 2024',
                        pts: ['Built 3 responsive web pages for client websites', 'Fixed 20+ bugs and tested new features with the team'],
                      },
                      {
                        role: 'Customer Service Assistant',
                        org: 'City Mart, Lahore (part-time)',
                        yrs: '2022 – 2023',
                        pts: ['Served 50+ customers a day and handled the cash counter'],
                      },
                    ].map((job, j) => (
                      <div key={job.role}>
                        <W i={j * 3}>
                          <div className="flex items-baseline justify-between" style={{ gap: '2cqw' }}>
                            <span className="font-bold" style={t.strong}>
                              {job.role}
                            </span>
                            <span className="whitespace-nowrap font-semibold" style={{ ...t.small, color: colors.blue }}>
                              {job.yrs}
                            </span>
                          </div>
                          <div className="italic text-ink-2" style={t.small}>
                            {job.org}
                          </div>
                        </W>
                        <ul style={{ ...t.small, marginTop: '0.6cqw' }}>
                          {job.pts.map((pt, k) => (
                            <W key={pt} i={j * 3 + 1 + k} className="flex" style={{ gap: '1.2cqw' }}>
                              <span style={{ color: colors.accent }}>●</span>
                              <span>{pt}</span>
                            </W>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Blank rows={4} />
                )}
              </>
            )}
          </Section>

          <Section ref={refs.projects} id="projects" step={step} active={a('projects')}>
            {(filled) => (
              <>
                <Heading filled={filled}>Projects</Heading>
                {filled ? (
                  <div className="flex flex-col" style={{ gap: '1.6cqw' }}>
                    {[
                      ['Smart Attendance App', 'Final-year project: students mark attendance by scanning a QR code. Built with React and Firebase.'],
                      ['Clean Campus Drive', 'Organised 25 volunteers for a one-day clean-up of the university campus.'],
                    ].map(([name, desc], i) => (
                      <W key={name} i={i}>
                        <div className="font-bold" style={t.strong}>
                          {name}
                        </div>
                        <div className="text-ink-2" style={t.small}>
                          {desc}
                        </div>
                      </W>
                    ))}
                  </div>
                ) : (
                  <Blank rows={3} />
                )}
              </>
            )}
          </Section>
        </div>

        {/* -------------------------------------------------- sidebar */}
        <div style={{ background: colors.blueSoft, padding: '3.6cqw 4cqw 3cqw' }}>
          <Section ref={refs.skills} id="skills" step={step} active={a('skills')} className="flex flex-col" style={{ gap: '4cqw' }}>
            {(filled) => (
              <div className="flex flex-col" style={{ gap: '4cqw' }}>
                <div>
                  <Heading filled={filled} tone={colors.accent}>
                    Skills
                  </Heading>
                  {filled ? (
                    <div className="flex flex-wrap" style={{ gap: '1.1cqw' }}>
                      {['HTML & CSS', 'JavaScript', 'React', 'MS Office', 'Communication', 'Teamwork', 'Problem solving'].map((s, i) => (
                        <motion.span
                          key={s}
                          className="rounded-full bg-white font-semibold"
                          style={{ ...t.small, padding: '0.5cqw 1.6cqw', border: `0.25cqw solid ${i < 4 ? colors.blue : colors.accent}`, color: i < 4 ? colors.blue : colors.accent }}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: WRITE_DELAY + i * 0.12, type: 'spring', stiffness: 300, damping: 15 }}
                        >
                          {s}
                        </motion.span>
                      ))}
                    </div>
                  ) : (
                    <Blank rows={3} widths={[90, 70, 80]} />
                  )}
                </div>
                <div>
                  <Heading filled={filled} tone={colors.accent}>
                    Languages
                  </Heading>
                  {filled ? (
                    <div className="flex flex-col" style={{ gap: '1cqw' }}>
                      {[
                        ['English', 4],
                        ['Urdu', 5],
                        ['Punjabi', 5],
                      ].map(([l, n], i) => (
                        <W key={l} i={i + 2} className="flex items-center justify-between" style={t.small}>
                          <span className="font-semibold">{l}</span>
                          <span className="flex" style={{ gap: '0.6cqw' }}>
                            {Array.from({ length: 5 }).map((_, k) => (
                              <span key={k} className="block rounded-full" style={{ width: '1.5cqw', height: '1.5cqw', background: k < (n as number) ? colors.accent : 'rgba(27,36,51,0.15)' }} />
                            ))}
                          </span>
                        </W>
                      ))}
                    </div>
                  ) : (
                    <Blank rows={3} widths={[80, 70, 75]} />
                  )}
                </div>
                <div>
                  <Heading filled={filled} tone={colors.accent}>
                    Certificates & awards
                  </Heading>
                  {filled ? (
                    <div className="flex flex-col" style={{ ...t.small, gap: '1.2cqw' }}>
                      <W i={5}>
                        <b>Web Development Course</b>
                        <br />
                        Online certificate, 2023
                      </W>
                      <W i={6}>
                        <b>1st prize, University Debate</b>
                        <br />
                        2022
                      </W>
                    </div>
                  ) : (
                    <Blank rows={3} widths={[85, 60, 75]} />
                  )}
                </div>
                <div>
                  <Heading filled={filled} tone={colors.accent}>
                    References
                  </Heading>
                  {filled ? (
                    <W i={7} style={t.small}>
                      Available on request
                    </W>
                  ) : (
                    <Blank rows={1} widths={[70]} />
                  )}
                </div>
              </div>
            )}
          </Section>
        </div>
      </div>
    </div>
  )
})
