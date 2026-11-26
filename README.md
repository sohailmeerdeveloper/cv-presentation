# What is a CV? — Sohail & Asim

A remote-controlled, animated, single-page presentation for an English-class talk on
CVs. The projector computer and a phone open the **same URL**; the phone becomes a
Back/Next remote that drives the projector over the internet through **Supabase
Realtime** — the two devices can be on completely different networks (mobile data vs.
classroom Wi-Fi). No pairing, no QR codes.

Built with React + Vite, Framer Motion (`motion/react`), Tailwind CSS v4 and
`@supabase/supabase-js`. Every illustration is original inline SVG.

---

## Run locally

```bash
npm install
npm run dev          # http://localhost:5173 (also exposed on your LAN)
npm run build        # production build into dist/
npm run preview      # serve the production build
```

Handy for testing on one computer:

- `http://localhost:5173/?view=screen` — force the projector view
- `http://localhost:5173/?view=remote` — force the phone remote view

Otherwise the view is chosen by viewport width: **≤ 768 px → remote**, wider → projector.
On the projector, **← / →** (also PageUp/PageDown/Space) navigate as a backup.

## Environment variables

Copy `.env.example` to `.env.local`:

```
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable / anon key>
```

Only the publishable (anon) key is used — never a service-role key.
`src/lib/supabaseClient.ts` also contains this project's public URL + publishable key
as a fallback, so a static deploy keeps working even if the host's env vars are
missing. (Publishable keys are designed to be public; they ship in every client bundle
anyway.)

## How the realtime + lock system works

Everything lives in `src/hooks/useRealtimeControl.ts`, used by both views.

| Piece | Mechanism |
| --- | --- |
| Channel | One fixed channel: `SESSION_ID = 'cv-presentation-sohail-asim'`. |
| Navigation | Realtime **Broadcast** event `{ type: 'navigate', index, beat, seq, controllerId }`. The phone sends the **absolute** target position, so duplicates can't double-advance. |
| Lock | Realtime **Presence** — no database table, no SQL needed. Each client publishes `{ role, controllerId, claimed, claimedAt, index, beat, seq }`. The lock holder is the remote with `claimed: true` and the earliest `claimedAt`. |
| Late join | A device that (re)connects adopts the position with the highest `seq` found in presence, so a reloaded projector jumps straight back to the live scene. |
| Reliability | On channel error/timeout the hook rejoins with back-off; on tab wake / `online` it re-tracks. The projector never blanks — it keeps the last scene and the status dot turns grey. |

**Lock rules**

- Each phone creates a random `controllerId` once and keeps it in `localStorage`.
- **Control: On** when nobody holds the lock → this phone takes it.
- **Control: On** when another phone holds it → rejected, with a message naming the
  other device (`•••a3f2`).
- The holder can switch Control **off** (release) and back **on** freely — e.g. test with
  a second phone, release there, then lock it back to the main phone.
- While a lock is held, the other phones' Back/Next are greyed out and show
  *"Another device is controlling this presentation"*, and the projector ignores any
  navigate event that isn't from the holder.
- If nobody has switched Control on, any phone can drive.

## Project structure

```
src/
  App.tsx                          view selection (phone vs projector)
  components/
    SceneManager.tsx               AnimatePresence mode="wait" + ordered scene array
    ControlRemote.tsx              phone remote (Back / Next / lock switch)
    ScreenChrome.tsx               fullscreen button, status dot, progress dots
    Character.tsx                  THE reusable illustrated person (parts: head,
                                   torso, leftArm, rightArm, legs; stand/sit poses,
                                   wave, blink, cap, typing)
    ZoomWorld.tsx                  the continuous "dive through the O" camera
    Ambient.tsx                    glow, floating shapes, dot grid, line-draw motif,
                                   path traveller
    Typography.tsx                 type-in text, speech bubble, presenter label
    illustrations/                 GradCap, Desk/Chair, CVTemplate, World
                                   (stars, hills, signpost), Icons
  scenes/
    Scene01_02_TitleDive.tsx       Scenes 1–2 (one continuous zoom)
    Scene03WhatIsCV.tsx … Scene08Handoff.tsx
    Scene09_13_BuildSequence.tsx   Scenes 9–13 (CV fills in → reverse zoom home)
    Scene14ThankYou.tsx
  hooks/useRealtimeControl.ts      channel, presence lock, navigation
  lib/                             supabase client, scene list, direction store
  styles/theme.ts, index.css       palette, type scale, motion tokens
```

Scenes 1–2 and 9–13 are each **one mounted component** spanning several scene indices,
which is how the zoom (1→2) and the reverse zoom (12→13) stay genuinely continuous
while still counting as separate scenes on the phone.

## Deploy (static)

The build is a plain static site (`dist/`), with relative asset paths.

**Vercel** — import the GitHub repo at vercel.com/new. Framework preset *Vite*,
build `npm run build`, output `dist`. Add the two env vars (optional thanks to the
fallback). Deploy.

**Netlify** — "Add new site → Import from Git", build `npm run build`, publish `dist`.

**Any static host** — `npm run build` and upload `dist/`.

## Before presenting — pairing checklist

1. Open the deployed URL on the classroom computer. Click **Enter Fullscreen**
   (bottom-right, deliberately faint).
2. Open the same URL on Sohail's phone (mobile data is fine).
3. Check the projector's bottom-left dot is **blue and pulsing** (connected), and the
   phone says **Connected**.
4. On the phone, switch **Control: On** — the remote is now locked to that phone.
5. Press **Next** once and **Back** once; the projector should follow within a moment.
6. If the phone shows a scene other than 1 (leftover from rehearsal), tap
   **Restart from Scene 1**.
7. Backup: if anything goes wrong with the network, use ← / → on the computer.

## Supabase settings

No tables or SQL are required — the lock uses Realtime Presence. Realtime must allow
public (non-private) channels, which is the default for new projects
(*Project Settings → Realtime → "Allow public access"* should be on).
