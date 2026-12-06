# Tree JSON format

One UTF-8 JSON object. Only `root` is required.

```json
{
  "lang": "sv",
  "title": "Webbutik för Exempelbageriet",
  "brand": "Exempelbageriet",
  "subtitle": "Ska bageriet sälja på nätet?",
  "audience": "Underlag till styrelsen · Förslag",
  "footer": "Alla siffror är påhittade.",
  "root": {
    "t": "Webbutik",
    "w": "Vad hela trädet handlar om.",
    "y": "Varför det behövs.",
    "kids": [
      { "t": "Målet", "s": "vad vi vill uppnå", "w": "...", "y": "...", "kids": [ ... ] }
    ]
  }
}
```

## Top level

| Key | Meaning |
|---|---|
| `root` | The first node: the circle the reader clicks. Required. Its kids become the tabs. |
| `lang` | Page language, `sv` or `en` for built-in labels. Default `en`. Other codes work if you give all `ui` labels. |
| `title` | Big heading and browser tab name. Default: the root's `t`. |
| `brand` | Small line above the title, such as an organisation name. Optional. |
| `subtitle` | One line under the title. Optional. |
| `audience` | A small framed badge, such as "Discussion paper · Nothing is decided". Optional. |
| `footer` | A line at the bottom of the page. Optional. |
| `tabs` | `true` (default): an overview tab plus one tab per main branch. `false`: one tree, no tab bar. |
| `ui` | Override any interface label (list below). |
| `theme` | Override colours (list below). |

## Node

| Key | Meaning |
|---|---|
| `t` | Title, plain text, 1–4 words. Required. |
| `s` | Short line under the title, a few words. |
| `w` | **What is it?** One or two sentences. |
| `y` | **Why is it here?** One sentence. |
| `tag` | A small label shown after the why, such as `förslag`, `hypotes`, `proposal`. |
| `l` | A list: `["first", "second"]`. |
| `r` | Rows of facts: `[["Label", "Value"], ...]`. |
| `wideLabels` | `true` gives the row labels more room (for longer labels). |
| `bars` | A small bar chart: `{"unit": " %", "max": 100, "rows": [["Label", 31, true, "shown text"], ...]}`. The third item highlights a bar, the fourth replaces the shown number. `max` defaults to the largest value. |
| `n` | A note in a soft box, for caveats. |
| `src` | The source, shown small at the bottom. |
| `html` | Extra HTML of your own, such as a small table. Use sparingly. |
| `kids` | Child nodes. |
| `hl` | `true` draws an accent border, for the recommendation or something that needs attention. |
| `big` | `true` makes the open box wider (470 px instead of 370). |
| `width` | Open box width in pixels, 240–900, for a box with a lot in it. |
| `tab` | On a main branch: `false` leaves it out of the tab bar (it stays in the overview). |
| `tabLabel` | On a main branch: a shorter name for its tab. |
| `tabId` | On a main branch: the `#name` in the address. Default: the title in ASCII, such as `malet` for "Målet". |

`t` is always shown as plain text. `s`, `w`, `y`, `n`, `src`, list items, row cells and bar labels may contain simple HTML: `<b>`, `<i>`, `<br>`, `<a href="..." target="_blank" rel="noopener">`. The build warns if it sees `<script>`, `on...=` handlers or `javascript:`.

## Shorthands in text

| Write | Get |
|---|---|
| `[[A]]` `[[B]]` `[[C]]` `[[D]]` | A source-level badge. |
| `[[tag:hypotes]]` | A tag chip inside running text. |

## Interface labels (`ui`)

`overview`, `tabs`, `what`, `why`, `whyShort`, `back`, `all`, `step`, `reset`, `zoomIn`, `zoomOut`, `clickHere`, `startHere`, `allHint`, `colBranch`, `noscript`.

`startHere` and `allHint` may contain `<b>`. Example for German:

```json
"lang": "de",
"ui": {"overview": "Überblick", "tabs": "Reiter", "what": "Was ist das?", "why": "Warum steht das hier?", "whyShort": "Warum:",
       "back": "Zurück", "all": "Alle Zweige zeigen", "step": "Schritt für Schritt", "reset": "Neu beginnen",
       "zoomIn": "Vergrößern", "zoomOut": "Verkleinern", "clickHere": "Hier klicken",
       "startHere": "<b>Hier beginnen.</b> Klicken Sie auf den Kreis.", "allHint": "<b>Alle Zweige.</b> Klicken Sie auf einen.",
       "colBranch": "Zweig", "noscript": "Der Baum braucht JavaScript."}
```

## Colours (`theme`)

Plain CSS values only.

| Key | Used for | Default |
|---|---|---|
| `hero` | Header and the root box | `#4a6b7f` |
| `dark` | Main branches, active tab, table heads | `#2f4756` |
| `deep` | Text on light buttons | `#233844` |
| `light` | Third-level boxes and the lines between boxes | `#bcd2de` |
| `bar` | Bars | `#5b7f93` |
| `accent` | Open box border, path, highlighted bar | `#d9643a` |
| `accentInk` | Headings in boxes, links | `#a2441f` |
| `note` | Note background | `#f3eedb` |
| `bg`, `surface`, `ink`, `muted`, `line`, `rule`, `chip`, `on` | Page, cards, text, quiet text, lines, borders, tags, text on dark | |
| `font` | Font stack | `Arial, Helvetica, sans-serif` |

White text sits on `hero` and `dark`, and dark text on `light`, so keep enough contrast (4.5:1 for text).
