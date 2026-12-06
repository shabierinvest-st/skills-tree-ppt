# Tree presentation

A Claude skill that turns a strategy, plan or proposal into **one HTML page that the reader clicks through as a growing tree**. The page starts as a circle. Each click grows a branch, and each open box answers two questions: *What is it?* and *Why is it here?* Every main branch also gets its own tab.

![A tree presentation with one branch open](docs/screenshot.png)

**På svenska:** En skill för Claude som gör en klickbar trädpresentation av en strategi, en plan eller ett förslag. Sidan börjar som en punkt, och trädet växer när man klickar. Varje ruta svarar på *Vad är det?* och *Varför finns det här?*, och varje huvudgren blir en egen flik. Sidan är en enda fil som fungerar utan internet.

- One self-contained file: no internet, no libraries, works from email or a file share
- Desktop: the tree grows to the right, with pan and zoom. Phone: it grows downward
- "Show all branches", back, start over, breadcrumbs, keyboard and Escape
- Each tab has its own link (`page.html#risks`)
- Printing gives each tab as a table
- Labels in Swedish or English, or any language you supply; colours you can change
- Marks for proposals and hypotheses, and source levels A–D

Try the examples: download [`examples/exempel.html`](examples/exempel.html) (Swedish, seven tabs) or [`examples/example-en.html`](examples/example-en.html) (English, one tree) and open them in a browser.

## Install

### Claude Code, as a plugin (recommended)

```
/plugin marketplace add YOUR-GITHUB-NAME/tree-presentation
/plugin install tree-presentation@tree-presentation
```

For a private repository, Claude Code uses your own git login to fetch it, so only people with access can install it.

### Claude Code, by hand

Copy the folder `skills/tree-presentation` to `~/.claude/skills/tree-presentation` (on Windows `C:\Users\<you>\.claude\skills\tree-presentation`). Use either this or the plugin, not both, or the skill shows up twice.

### Claude apps (claude.ai, desktop)

Zip the folder `skills/tree-presentation` so that the zip contains the `tree-presentation` folder, then upload it under **Skills** in the settings.

## Use

Ask Claude in your own words, for example:

- "Gör en klickbar trädpresentation av det här dokumentet till ledningsgruppen."
- "Turn these notes into a tree page the board can click through."

Claude sketches the tree, writes a JSON file, builds the page and checks it. You can also build by hand:

```
python skills/tree-presentation/scripts/build.py my-tree.json my-tree.html
python skills/tree-presentation/scripts/build.py my-tree.json --check
```

The JSON format is in [`skills/tree-presentation/references/format.md`](skills/tree-presentation/references/format.md), and the writing method in [`references/writing.md`](skills/tree-presentation/references/writing.md). Python 3.8 or newer, standard library only.

## What is in the repository

```
.claude-plugin/          plugin and marketplace files for Claude Code
skills/tree-presentation/
  SKILL.md               what Claude reads
  scripts/build.py       JSON → one HTML file
  assets/                page engine (JS) and look (CSS)
  references/            JSON format and writing method
  examples/              two example trees as JSON
examples/                the same examples, built
```

## License

MIT
