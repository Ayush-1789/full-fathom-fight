# Full Fathom Fight

**Play it: https://ayush-1789.github.io/full-fathom-fight/** on a computer or phone

An 8-boat brawl in the browser where the sea itself is a weapon. This is **milestone 2**: you against 7 bots with cannons, ramming, surfacing hits, torpedoes and mines, in a 320 m practice bay.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```
npm install      # first time only
npm run dev      # opens the game in your browser
```

| Command | What it does |
| --- | --- |
| `npm test` | Runs the rule tests |
| `npm run typecheck` | Checks types. The core is checked without browser types |
| `npm run dev -- --host` | Also shows an address to open on a phone on the same Wi-Fi |
| `npm run build` | Makes the release version in `dist/` |
| `npm run preview` | Opens the release version |

The public site is the content of `dist/` on the `gh-pages` branch. To update it, run `npm test` and `npm run build`, then push the new `dist/` to that branch.

## Controls

On a phone, hold it sideways: the left thumb steers and the right thumb has the buttons. The tutorial on the title screen teaches every move in 8 short steps.

These are the standard keys. **Controls** on the title or pause screen changes them, and on a phone it moves and resizes the buttons.

| Key | Action |
| --- | --- |
| W A S D or arrow keys | Drive, brake and reverse |
| J or left mouse | Hold to fire the bow cannon |
| L or right mouse | Use the torpedo or mines you picked up |
| Space or left Shift | Hold while turning to drift, let go to boost |
| K or X | Hold to dive, let go to surface |
| T | Show or hide the tuning panel. Only with `npm run dev`, not on the public site |
| R, M, P or Esc | New fight, mute, pause |

## Where things live

| Folder | Job |
| --- | --- |
| `src/data` | Every gameplay number, in JSON files. `combat.json` has the weapons, `bots.json` the bots |
| `src/core` | The game rules. No graphics, browser or network code |
| `src/session` | Runs the core 30 steps a second, sets up fights and the tutorial, and can fake internet lag |
| `src/controllers` | Keyboard, mouse, touch and the bots. All of them only send boat inputs |
| `src/render` | Three.js drawing. Reads the core and never changes it |
| `src/ui`, `src/audio` | HUD, tuning panel, sound and music |
| `tests` | Tests for combat, bots, controls, the tutorial, diving, driving and the code rules |

The wave formula exists twice: `src/core/waves.ts` for the rules and `src/render/water.ts` for the picture. Change both together.
