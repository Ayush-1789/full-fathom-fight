# Hullfire: Naval Brawl

**Play it: https://ayush-1789.github.io/full-fathom-fight/** on a computer or phone

An 8-boat brawl in the browser where the sea itself is a weapon. You against 7 bots for 3 minutes, with cannons, ramming, surfacing hits six weapons from crates, a supply ship with three rare ones, and a fort whose guns you can take, in a 320 m bay.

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
| `npm run wifi` | Like `npm run dev`, but other devices on the same Wi-Fi can open it too, to test playing together |
| `npm run server` | Builds and starts the game server on this computer |
| `npm run build` | Makes the release version in `dist/` |
| `npm run preview` | Opens the release version |

The public site is the content of `dist/` on the `gh-pages` branch. To update it, run `npm test` and `npm run build`, then push the new `dist/` to that branch.

## A match

| Kind | How to win |
| --- | --- |
| Free for all | Most sinks |
| Team fight, 4 against 4 | Most sinks together |
| Capture, 4 against 4 | Hold the lighthouse, pier and fort zones. Each one gives a point every 2 seconds. A boat on the surface takes a zone in 4 seconds, two boats are faster, and divers do not count |

Fewest losses breaks a tie. Boats of one team cannot hurt each other. If the sea finishes a boat, the last captain who hit it within 8 seconds gets the point.

| Time played | What happens |
| --- | --- |
| 0:18 and 1:40 | A supply ship crosses the bay. It loses a rare crate for every third of its hull, and sinks after 120 damage |
| 1:00 to 1:20 | A whirlpool or a giant wave, announced 5 seconds before. Boost out of the whirlpool. Point your bow at the wave |
| 1:30 to 1:45 | The tide falls 2.3 m. Sandbars close shortcuts and there is less room to dive |
| 2:30 | Final rush. Crates return twice as fast |
| 3:00 | Results |

| Boat | Hull | Good at |
| --- | --- | --- |
| Dart | 80 | Speed, turning and long dives |
| Corsair | 100 | A bit of everything |
| Bulwark | 130 | Ramming and taking hits |

Below half health a boat smokes, leans, turns slower and loses some speed. After you are sunk, a short replay shows how it happened. Fire skips it.

Crates hold a torpedo, mines, a harpoon, a shield, a shockwave or a mortar.

The supply ship's crates smoke orange and sink after 40 seconds. They hold:

| Rare weapon | What it does |
| --- | --- |
| Torpedo salvo | Three torpedoes in a fan |
| Rocket barrage | Seven rockets that land around the target, one after another |
| Autocannon | The cannon fires very fast for 6 seconds |

Your crew and the other captains talk over the radio, with the words on screen. The music builds up when you are nearly sunk, on a streak or in the final rush. The pause menu has a volume for each.

## Playing with friends

**Play with friends** on the title screen. One player opens a room and gets a code of 4 letters, a QR code and a link. Up to 7 friends join with any of them, also in the middle of a match. The host chooses the map, weather and kind of match, and bots take the empty boats if wanted.

There are two ways, and the first letter of the code tells the game which one it is.

**Open a room** runs the match on the game server, so it works on any network. **Host on this device** needs no server:

- The match runs on the host's device, and the others talk to it directly (WebRTC). [PeerJS](https://peerjs.com)'s free service is only used to find each other, and a Google STUN server to find the way between two networks. There is no relay, so some networks that keep devices apart, such as guest Wi-Fi, do not work.

In both ways:

- The own boat moves at once on every device and is corrected by the host or server. Everybody else is shown about 0.1 seconds late, but boats close by are worked out ahead to the present and are solid at once, so rams hit what they seem to hit.
- When somebody drops out, a bot takes over the boat. The game keeps trying for 40 seconds to get back in, with the same boat and score.
- Enemies of a diver without bubbles are not told where it is.
- When the host's device leaves, the match ends for everyone. On the server the next player takes over.

### The game server

`server/` is a small Node program that runs the same game rules as the page. It keeps nothing: no accounts, no saved data. Rooms close 3 minutes after the last player left, or after 15 minutes without anybody touching anything, so the server can sleep.

- On this computer: `npm run server`, and `npm run dev` in a second window. The page finds it by itself.
- Online: `Dockerfile` and `railway.json` are ready for [Railway](https://railway.com). The address (`wss://...`) goes into `src/data/online.json`. Without an address the page only offers hosting on this device.
- Page and server must have the same game numbers, so publish both after a change.
- Settings: `PORT`, `MAX_ROOMS` (6), `PAGES` (web pages that may use it, with commas; all when empty) and `COMPRESS=0` to turn compression off.

## Playing without internet

After the first visit the published page keeps the whole game (about 8 MB) on the device. It then starts faster and also works offline, except for playing with friends. At every start it asks for the newest page first, and gets only the files that changed. The kept copy is used when there is no internet, or when the answer takes longer than 3 seconds. `offline/sw.js` does this, and `npm run build` writes the list of files. It is off during development.

## The maps

Each map can be played by day or in a night storm.

| Map | What is special |
| --- | --- |
| Harbour | Stay in the ring by the fort for 3 seconds and its guns fire along with yours for 25 seconds. The pier falls when its legs are shot away, and hits divers below too. Hits on the freighter knock containers overboard, which float in the way for a while |
| Ice bay | The widest map: open sea below a glacier, with a field of icebergs. Two cannon hits, from up to 90 m away, bring down the top of an iceberg or a piece of the glacier. It crushes what is below, divers too, and its wave throws every boat nearby. Ram a floe at 21 knots or more and it breaks, but that costs some hull, least for the heavy boat. Floes freeze over again after 40 seconds |
| Oil field | A ring of water around two tank islands, with a canal between them. One hit makes a fuel barge leak oil towards the next rig or barge. Any shot or blast lights it, and the flames run along it, block the way for 20 seconds and set off what is at the end. Three cannon hits from up to 90 m away also set off a rig: it sounds an alarm, explodes and stays as a wreck for the rest of the match. Divers are safe below the flames |
| The Dam | A mountain lake that ends at a concrete wall. Twice in a match sirens sound for 8 seconds, then the gates open for 28 seconds and the current pulls boats towards the edge. Going over sinks any boat, even with full health or a shield, and whoever hit it last gets the sink. Reversing at the siren always gets away, and so does a boost later on. Each time the lake drops, and more of a drowned village comes up: new cover, and new walls in the way. There is no tide, whirlpool or giant wave here |

In a **night storm** the waves are higher, and boats more than 62 m away are hidden in the dark. Firing gives a boat away. So does the turning searchlight, which shows even divers.

## The captains

| Captain | Usual boat | Habit |
| --- | --- | --- |
| Viper | Corsair | Strikes from below |
| Kraken | Bulwark | Drags boats in close |
| Hammer | Bulwark | Rams first, shoots later |
| Reaper | Corsair | Hunts whoever is in the lead |
| Ghost | Dart | Finishes off damaged boats |
| Tempest | Dart | Makes fast passes and never sits still |
| Anvil | Bulwark | Fills the water with mines and mortar shells |

Their habits are numbers in `src/data/roster.json`.

## Controls

**Career** on the title screen keeps your wins, sinks, longest run and best match on each map and boat. Sinks, wins and three small challenges a day give points, and points give ranks with new paint, flags and wake colours. They only change how your boat looks, and friends see them too. The captain who sank you most, at least three times, becomes your rival and goes for you more often. Everything is saved in the browser on this device, and nothing is sent anywhere except your look in a match with friends.

After a match you see your damage, accuracy and favourite weapon, and awards such as Most rams or Deepest hunter.

On a phone, hold it sideways: the left thumb steers and the right thumb has the buttons. The tutorial on the title screen teaches every move in 8 short steps.

These are the standard keys. **Controls** on the title or pause screen changes them, and on a phone it moves and resizes the buttons.

| Key | Action |
| --- | --- |
| W A S D or arrow keys | Drive, brake and reverse |
| J or left mouse | Hold to fire the bow cannon |
| L or right mouse | Use the weapon you picked up |
| Space or left Shift | Hold while turning to drift, let go to boost |
| K or X | Hold to dive, let go to surface |
| T | Show or hide the tuning panel. Only with `npm run dev`, not on the public site |
| R, M, P or Esc | New match, mute, pause |

## Where things live

| Folder | Job |
| --- | --- |
| `src/data` | Every gameplay number, in JSON files. `combat.json` has the weapons, `match.json` the clock, tide, sea events, storm, supply ship and fort guns, `voices.json` the radio lines, `map-*.json` the maps, `breaks.json` what can be destroyed, `bots.json` the bots |
| `src/core` | The game rules. No graphics, browser or network code |
| `src/session` | Runs the core 30 steps a second, sets up matches and the tutorial, records the replay, and can fake internet lag |
| `src/net` | Playing with friends: `room.ts` finds the other device, `server.ts` the game server, `host.ts` runs the match, `client.ts` is a guest's place in the room, `guest.ts` shows the match there, `wire.ts` has the messages |
| `src/controllers` | Keyboard, mouse, touch and the bots. All of them only send boat inputs |
| `src/render` | Three.js drawing. Reads the core and never changes it |
| `src/ui`, `src/audio` | Menus, HUD, vibration, tuning panel, sound and music |
| `offline` | Keeps the published game on the device, and the build step for it |
| `tests` | Tests for combat, matches, breakable scenery, the supply ship, teams, the replay, playing with friends, sea events, bots, controls, the tutorial, diving, driving and the code rules |

The wave formula exists twice: `src/core/waves.ts` for the rules and `src/render/water.ts` for the picture. The whirlpool and giant wave do too, in `src/core/match.ts`. Change both together.
