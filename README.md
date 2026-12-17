# MMM-openHAB-QuickWatch

A [MagicMirror²](https://magicmirror.builders) module that shows **only what needs attention** in openHAB 5: open windows, the oven still on, CO₂ too high. When everything is fine, the mirror stays calm ("All clear" or completely hidden).

Modernized successor of [codingis-life/MMM-openhabQuickWatch](https://github.com/codingis-life/MMM-openhabQuickWatch) – rewritten for openHAB 4/5 with conditions, groups and real-time updates.

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-☕-yellow)](https://buymeacoffee.com/Michdo93)

![Screenshot](img/screenshot.png)
## Installation

```sh
cd ~/MagicMirror/modules
git clone https://github.com/Michdo93/MMM-openHAB-QuickWatch.git
cd MMM-openHAB-QuickWatch
npm install --omit=dev
```

Requirements: MagicMirror² 2.30 or newer, Node.js 18 or newer, openHAB 4 or 5.
The module talks to openHAB through [nodejs-openhab-rest-client](https://github.com/Michdo93/nodejs-openhab-rest-client):
commands go out as `sendCommand`, states arrive in real time via Server-Sent Events – no polling.

Create an API token in openHAB under *Profile → API Tokens*. Keep it out of shared configs,
e.g. `token: process.env.OPENHAB_TOKEN` in `config.js`.

## Configuration

```js
{
  module: "MMM-openHAB-QuickWatch",
  position: "top_left",
  header: "Achtung",
  config: {
    url: "http://openhab:8080",
    token: process.env.OPENHAB_TOKEN,
    watch: [
      { group: "gVH_Fenster", when: "OPEN", icon: "fa-window-maximize", message: "%label% offen" },
      { item: "Kueche_Backofen_Schalter", when: "ON", icon: "fa-fire", message: "Backofen ist an" },
      { item: "Wohnzimmer_Raumluft_CO2", when: "> 1000", icon: "fa-wind", message: "Lüften: CO₂ %state%" }
    ]
  }
}
```

| Option | Default | Meaning |
|---|---|---|
| `url` | `http://localhost:8080` | openHAB base URL (a trailing `/rest/...` is ignored) |
| `token` | `""` | API token (recommended) |
| `username`, `password` | – | only without token |
| `watch` | `[]` | rules, see below |
| `showAllClear` | `true` | show "All clear" when nothing matches |
| `hideWhenEmpty` | `false` | hide the whole module when nothing matches |

Per rule: `item` or `group` (all members are checked), `when`, `message` (`%label%` and `%state%` are replaced), `icon`, `format`.

`when` is a state (`OPEN`, `ON`, `PLAY`, any text) or a comparison: `> 25`, `>= 25`, `< 10`, `<= 10`, `= 0`, `!= Aus`. Numbers with units (`26.5 °C`) are compared by their value; `NULL` and `UNDEF` never match.

## Tests

```sh
npm install
npm test                                              # unit tests
OPENHAB_URL=http://localhost:8080 OPENHAB_TOKEN=oh.… npm test   # plus a live test against openHAB
```

The live test expects [openHAB-Virtual-Smart-Home](https://github.com/Michdo93/openHAB-Virtual-Smart-Home).

## Related modules

[MMM-openHAB-Items](https://github.com/Michdo93/MMM-openHAB-Items) ·
[MMM-openHAB-Floorplan](https://github.com/Michdo93/MMM-openHAB-Floorplan) ·
[MMM-openHAB-QuickWatch](https://github.com/Michdo93/MMM-openHAB-QuickWatch) ·
[MMM-openHAB-Remote](https://github.com/Michdo93/MMM-openHAB-Remote) ·
for Node-RED: [node-red-contrib-openhab5](https://github.com/Michdo93/node-red-contrib-openhab5)

## License

MIT – see [LICENSE](LICENSE).
