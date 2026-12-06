---
name: tree-presentation
description: Build a clickable tree presentation - one self-contained HTML page where the reader clicks a circle and the content grows as a tree, branch by branch, with one tab per main branch, a show-all-branches view, back and start over, pan and zoom on desktop and a vertical layout on phones. Every box answers What is it? and Why is it here? Use this skill whenever the user wants a strategy, plan, proposal, decision paper, board material, overview or explainer that people click through instead of reading a long document, or asks for a tree, a mind map you click, a klickbar trädpresentation, ett träd som växer när man klickar, en strategisida med flikar, en presentation som ett träd, or wants to turn a document, notes or a deck into such a page, even if they never say tree. The page works offline, prints as tables and can be published as an artifact.
license: MIT
---

# Tree presentation

You turn material into a page that the reader explores by clicking. It starts as one circle. A click grows the main branches; a click on a branch opens it as a box with two short answers, **What is it?** and **Why is it here?**, plus optional rows, a list, bars, a note and a source. Each main branch also gets its own tab, so a meeting can jump straight to "Risks". The point is that every view stays short: the reader sees one idea at a time and the path back to the whole.

The content lives in one JSON file. `scripts/build.py` turns it into one HTML file with everything inlined (no network, no libraries), so it can be emailed, opened from a file share, printed or published.

## Workflow

1. **Find the question.** Read the material and work out who will read the page and the one question it answers ("Should we open a web shop?"). The root node is that answer in a few words.

2. **Sketch the tree before writing JSON.** Root, then 4–8 main branches (they become tabs), each with 2–7 kids, at most 3–4 levels deep. A good default order for decision material: goal, current state, outside world, options (with the recommended one marked), risks, plan, sources. When the structure is a judgment call or the material is long, show the user the outline as titles only and agree on it first: moving a branch is cheap now and expensive later.

3. **Write the JSON.** Copy `examples/exempel.json` (Swedish, all features) or `examples/example-en.json` (English, short, custom colours) as a starting point. The format is in `references/format.md`; how to write good boxes is in `references/writing.md`. Read both the first time you use this skill.

4. **Build.** Run, from any folder:

   ```
   python <this skill's folder>/scripts/build.py tree.json out.html
   ```

   Errors stop the build; warnings point at missing "what/why" answers, long titles, too many branches and typos in keys. Fix them, or know why you are leaving them.

5. **Look at it.** Open the page and click through: the circle, every tab, "show all branches", one leaf with rows or bars, and a narrow phone width. If you can take screenshots, do. The validator checks the data, not the layout.

6. **Deliver.** Give the user the HTML file and say it works offline, can be sent as an attachment and prints each tab as a table. To publish it as a claude.ai artifact, build with `--fragment` (the host adds `<html>` and `<head>`), and the tabs get links like `#risks`.

7. **Change it later in the JSON, never in the HTML.** A rebuild overwrites the HTML.

## Writing the content, in short

- One idea per box. Title 1–4 words, subtitle (`s`) a few words, `w` and `y` one or two short sentences each.
- Plain words and short sentences. The reader should not need the meeting to understand a box.
- Mark what is not fact: a tag such as `förslag`/`proposal`, `hypotes`/`hypothesis`, `tolkning`/`interpretation`, `exempel`/`example`. Mark the recommended option with `"hl": true`.
- Say how sure each fact is with a source level A–D (`[[A]]` in text): A authority or independent research, B the organisation's own reports, C vendors, surveys or press, D oral, old or unchecked. Add a Sources branch that explains the letters.
- Round numbers and give ranges ("ca 3–10 Mkr", "about 6 in 10"). Never add up different units, such as money and hours. Never invent a number; if one is missing, say so and mark it.
- Keep detail out of the main branches: put it in an Appendix branch at the end.

## Options worth knowing

- `lang`: `sv` and `en` have built-in labels. For another language, set `lang` and give every label in `ui` (list in `references/format.md`).
- `tabs: false` gives one tree without tabs, for small pages.
- `theme` changes the colours, for example to a brand palette. Change it only when the user asks or the project has a palette; the default is calm and readable.
- Text fields are inserted as HTML, so `<b>`, `<i>`, `<br>` and links work. Do not paste HTML you did not write; the build warns about script-like content.
- "Show all branches" opens one level at a time while the total stays under about 48 boxes, so a very wide tree shows only its top levels there.

## Files

- `scripts/build.py`: validate and build (Python 3.8+, standard library only). `--check` validates only, `--strict` fails on warnings.
- `assets/engine.js`, `assets/style.css`: the page engine and look; build.py inlines them.
- `references/format.md`: every JSON field.
- `references/writing.md`: how to write and check the content.
- `examples/`: two example trees.
