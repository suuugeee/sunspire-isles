# sunspire-isles

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/suuugeee/sunspire-isles/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/suuugeee/sunspire-isles/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

An original golden-hour 3D open world archipelago built in pure static files with zero network requests. Explore five sunlit biomes on foot as Lira or glide across land and turquoise sea aboard your **Sunskiff** solar sail-runner, follow cobblestone roads across the monumental **Skyarch Bridge**, collect 12 **Sunshards**, speak with Elder Corin at Millhaven Terrace, and relight all five **Sky Beacons** using a real-time topographical world map strictly generated from the 3D terrain heightfield.

### Highlights
- **Five horizon landmarks**: Millhaven Terrace (spinning windmills & cottages), Tidewatch Lighthouse (crimson-and-cream coastal tower & pier), Skyarch Bridge (multi-arch strait viaduct), Sunstone Circle (ancient standing-stone mesa), and Astral Observatory (brass-domed peak with armillary rings).
- **On foot & amphibious vehicle**: Press `WASD` to move, `Shift` to sprint or boost, `Space` to jump, `E` to board/dismount the Sunskiff, `F` to relight beacons or speak with NPCs, and `M` to open the full illustrated world map.
- **Exact terrain-matched atlas**: Both the corner minimap and full-screen world map are rendered procedurally from `terrain.js` and `roads.js`, with bathymetry, elevation contours, landmark icons, vehicle badge, and live dashed route guidance.
- **Clean modular ES architecture**: 19 focused source files under `game/` plus vendored offline `game/vendor/three.min.js` (Three.js r149).

## Run it

```sh
node serve.ts
# Open http://localhost:8080 in a desktop browser
```

To build the competition dossier:

```sh
MAKEFUN_OUTPUT_DIR=./out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=1ypw2hys&utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
