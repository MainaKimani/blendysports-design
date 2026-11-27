# Blendy Sports: UI design

The interface design for **Blendy Sports**, a live-football app for desktop,
TV and mobile. It was generated in Google AI Studio from a written design
brief and runs as a clickable React app on **mock data**: matches, scores,
clocks and streams are made up, and the player shows a simulated pitch
instead of video.

It is the visual reference for the real apps, which copy these screens and
connect them to live data.

## Screens

| Screen | What it shows |
|---|---|
| **Home** | *Live now* carousel (score, ticking clock, LIVE badge, Watch), *Today* grouped by league (kick-off times, "Stream" tags), and a row of league tiles |
| **All leagues** | Leagues grouped by country |
| **League** | Two tabs. *By date*: a date strip (yesterday to 7 days ahead, plus a calendar) with dots on match days, matches grouped Live / Upcoming / Finished, and "Next matchday" on empty days. *This round*: the current round grouped by day |
| **Match** | Teams, score and status, a key-moments timeline (goals and cards by minute), and a server picker (Server 1 HD, Server 2 Backup) with all four states: not started, live with stream, live without stream, finished |
| **Player** | Full-window video area with an auto-hiding score bar and control bar (play/pause, volume, LIVE, server switch, picture-in-picture, fullscreen), plus loading and "server isn't responding" states |

Two layouts: **mobile** (portrait, touch, bottom navigation) and
**desktop / TV** (10-foot layout with a left rail). Desktop/TV is fully
usable with the arrow keys or a TV remote: every control is focusable with a
neon focus ring, Esc/Back goes back, and in the player OK = play/pause,
Up = score bar, Down = controls.

## Look

Black and neon, from the Blendy logo: pure black background, near-black
cards, neon cyan (`#2FB1BE`, glow `#3AE6F5`) for focus and selection,
magenta (`#B82FAA`) as the second accent, red (`#E0243A`) only for LIVE,
and a cyan → magenta → red gradient on the Watch button and progress bar.
Fonts are Manrope and Ubuntu, with tabular numbers for scores and times. The
tokens are in `src/index.css`.

## Run it

Requires Node.js 20.19 or newer.

```sh
npm install
npm run dev      # http://localhost:3000
npm run build    # static build in dist/
npm run lint     # type-check
```

No API keys are needed. To preview a state without waiting for it, add
`?state=` to the URL: `loading`, `error`, `offline`, `nothing-live`,
`player-loading` or `player-error`.

## Code

| Path | What it is |
|---|---|
| `src/App.tsx` | Navigation (screen history, back), the left rail / bottom bar, preview states |
| `src/components/` | One file per screen, plus `MatchCard`, `MatchRow`, `Crests`, `BrandLogo` and the shared empty/error/loading `States` |
| `src/data/footballData.ts` | The mock leagues, teams, matches and key moments, and the formatting and grouping helpers |
| `src/hooks/useLiveMatches.ts` | Ticks live clocks every minute and fakes a goal, to show the score flash |
| `src/hooks/useSpatialNavigation.ts` | Arrow-key / D-pad focus movement, focus restore on Back, the player's remote shortcuts |
| `src/types/football.ts` | The data shapes the screens expect (`Match`, `Competition`, `KeyMoment`, `ServerOption`) |

Built with React 19, Tailwind CSS 4, Vite and lucide-react icons.
