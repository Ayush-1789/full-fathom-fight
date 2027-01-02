<div align="center">

<a href="https://ayush-1789.github.io/full-fathom-fight/"><img src=".github/media/banner.jpg" alt="Hullfire: Naval Brawl. Eight boats. Three minutes. The sea is the biggest weapon." width="100%"></a>

<br><br>

<a href="https://ayush-1789.github.io/full-fathom-fight/"><img src=".github/media/play.png" alt="Play in your browser" width="290"></a>

**Free. Nothing to install, no account. Works on a computer and on a phone.**

![TypeScript](https://img.shields.io/badge/TypeScript-10202c?style=flat-square&logo=typescript&logoColor=ff8a3c)
![Three.js](https://img.shields.io/badge/Three.js-10202c?style=flat-square&logo=threedotjs&logoColor=ff8a3c)
![Multiplayer](https://img.shields.io/badge/multiplayer-up_to_8-10202c?style=flat-square&labelColor=10202c&color=ff8a3c)
![Offline](https://img.shields.io/badge/works-offline-10202c?style=flat-square&labelColor=10202c&color=ff8a3c)

<img src=".github/media/action.webp" alt="Drifting into a boost, trading cannon fire, surfacing in a storm, jumping a wave, a shield, and a boat blowing up" width="100%">

<sub>Real matches, played by the game's own bots.</sub>

</div>

## Sink them. Any way you like.

You get a gunboat, seven enemy captains and three minutes. Then it gets wet.

- **Shoot.** Hits rock the other boat, set it smoking and show what they took.
- **Dive.** Vanish for six seconds, slip under somebody, and come up *through* them.
- **Ram.** Full speed, bow first. Bring the heavy boat.
- **Drift and boost.** Hold a turn to charge it, let go to launch.
- **Grab a crate.** Torpedo, mines, harpoon, shield, shockwave or mortar. Sink the supply ship for a torpedo salvo, a rocket barrage or an autocannon.
- **Let the sea do it.** Whirlpools, giant waves and a falling tide. Push somebody in at the right moment and the point is yours.

## Four places to fight

Each one by day or in a **night storm**, where the waves are higher, the dark hides boats, and a searchlight gives away even divers.

<table>
<tr>
<td width="50%"><img src=".github/media/map-harbour.jpg" alt="Harbour: take the fort guns, drop the pier on them"></td>
<td width="50%"><img src=".github/media/map-ice.jpg" alt="Ice bay: shoot the icebergs down on top of people"></td>
</tr>
<tr>
<td><img src=".github/media/map-oil.jpg" alt="Oil field: light the oil, then get out of there"></td>
<td><img src=".github/media/map-dam.jpg" alt="The Dam: when the sirens sound, stay off the edge"></td>
</tr>
</table>

## Pick your boat

<table>
<tr>
<td width="33%"><img src=".github/media/boat-dart.jpg" alt="Dart: hull 80, 54 knots, dives 6.5 seconds"></td>
<td width="33%"><img src=".github/media/boat-corsair.jpg" alt="Corsair: hull 100, 48 knots, dives 6 seconds"></td>
<td width="33%"><img src=".github/media/boat-bulwark.jpg" alt="Bulwark: hull 130, 41 knots, dives 5.5 seconds"></td>
</tr>
</table>

Sinks, wins and three challenges a day earn ranks, and ranks unlock paint, flags and wake colours. They only change how you look, never how you fight.

## Know your enemies

| Captain | Watch out, because this one |
| :-- | :-- |
| 🟢 **Viper** | strikes from below |
| 🟣 **Kraken** | drags boats in close |
| 🟡 **Hammer** | rams first, shoots later |
| 🔴 **Reaper** | hunts whoever is in the lead |
| ⚪ **Ghost** | finishes off damaged boats |
| 🔵 **Tempest** | makes fast passes and never sits still |
| 💠 **Anvil** | fills the water with mines and mortar shells |

Whoever sinks you most becomes your **rival**, and comes for you more often.

## Bring friends

**Friends** on the title screen opens a room and gives you a four-letter code, a QR code and a link. Up to eight captains, phones and computers together, even joining in the middle of a match. Free for all, 4 against 4, or Capture. Bots take the empty boats.

## Controls

| Do this | Computer | Phone |
| :-- | :-- | :-- |
| Steer | <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> or arrows | Left thumb |
| Fire | <kbd>J</kbd> or left mouse | Hold the big button |
| Use your crate | <kbd>L</kbd> or right mouse | Tap its picture |
| Drift, let go to boost | <kbd>Space</kbd> | Hold while turning |
| Dive, let go to surface | <kbd>K</kbd> | Hold |

Every key and button can be changed. New here? The tutorial takes eight short steps.

## Under the hood

The rules know nothing about graphics, browsers or networks. They take boat inputs and run 30 steps a second, so the same code drives your screen, the bots, the replays and the multiplayer server.

```mermaid
flowchart LR
    A[Keyboard, touch] --> C
    B[Bots] --> C
    F[Friends online] <--> C
    D[(Every number,<br>in JSON files)] --> C
    C{{Game rules<br>30 steps a second}} --> G[Three.js picture]
    C --> H[Sound, radio, music]
    C --> R[Replays]
    style C fill:#ff8a3c,stroke:#ff8a3c,color:#140b04
```

Run it yourself with [Node.js](https://nodejs.org) 22 or newer:

```sh
npm install
npm run dev     # opens the game
npm test        # checks the rules
```

Want to make the cannon ridiculous? It is one number in [`src/data/combat.json`](src/data/combat.json).

**[The full guide](docs/GUIDE.md)** has every rule, map secret, command and folder. **[Credits](CREDITS.md)** lists the free art and sound the game is built with.

<div align="center">
<br>
<a href="https://ayush-1789.github.io/full-fathom-fight/"><img src=".github/media/play.png" alt="Play in your browser" width="240"></a>
</div>
