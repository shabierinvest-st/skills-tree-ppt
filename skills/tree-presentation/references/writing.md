# Writing a tree that people understand

The tree works because each view is small. Everything below protects that.

## Shape

- **The root is the answer, not the topic.** "Webbutik" with `w` "A proposal that the bakery starts selling online" beats "Digital channels".
- **Main branches are the questions a reader asks**, in the order they ask them. For decision material that is usually: what we want (goal), where we stand (current state), what others do (outside world), what we could do (options), what can go wrong (risks), how we would do it (plan), how sure we are (sources). Leave out what the material does not need.
- **2–7 kids per node.** With more, group them: eight use cases become "Cost" and "Growth" with four each.
- **3–4 levels at most.** Deeper trees lose the reader; move detail into rows, a list or the Appendix.
- **Options side by side.** Give each option the same rows (good, less good, time, cost) and add a "Compare" box. Mark the recommended one with `hl` and a tag.
- **An Appendix and a Sources branch at the end** keep the main branches short.

## Each box

- **Title:** 1–4 words, a noun or short phrase. No sentences, no colons.
- **Subtitle (`s`):** a few words that make the reader want to click: a number ("ca 8 % of output"), a count ("three options"), or a hint ("our proposal").
- **What is it? (`w`):** one or two sentences a newcomer understands.
- **Why is it here? (`y`):** one sentence on why this matters for the decision. If you cannot write it, the box probably should not exist.
- **Rows (`r`)** for facts that compare; **a list (`l`)** for steps or items; **bars** for a few numbers that compare; **a note (`n`)** for caveats; **`src`** for where it came from.

## Words

- Short sentences, everyday words, active voice. Explain abbreviations the first time or avoid them.
- Write for someone who missed the meeting.
- Same word for the same thing everywhere. If a tab says "options", the boxes do not say "alternatives".

## Numbers

- Round and give ranges: "ca 3–10 Mkr", "about 6 in 10", "ca 1 month". Exact numbers suggest a precision you rarely have.
- Never add different units together (money and hours, one-off and yearly). Show them side by side.
- Never invent a number to fill a gap. Write that it is missing and who could provide it.
- Say where each number comes from and how sure it is.

## Marking what is not fact

Use a `tag` on the node or `[[tag:...]]` in text:

| Swedish | English | Use for |
|---|---|---|
| förslag | proposal | what you recommend |
| hypotes | hypothesis | a guess you plan to test |
| tolkning | interpretation | your reading of facts |
| exempel | example | an illustration, not real data |

Source levels, shown with `[[A]]` to `[[D]]`:

- **A** Authority, court or independent research
- **B** The organisation's own reports, systems and pages
- **C** Vendors, surveys or press quoting someone
- **D** Oral, old, unchecked or a single search hit

Put a box in the Sources branch that explains the letters, and a box that lists what is not yet confirmed (with `hl`).

## Before you deliver

1. `build.py` shows no errors, and every warning is either fixed or deliberate.
2. Every box answers both questions.
3. Every number is rounded, sourced and in one unit.
4. Every proposal, guess and example is marked.
5. You clicked through the circle, every tab, "show all branches", a leaf with rows, and a phone width.
6. Nothing in the page should not be shared: names, private figures, internal links. The file contains all the text, including boxes nobody opens.
