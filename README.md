# Witness Plural Branches

Which value makes an invitation render its `one` branch when the message has an offset of 1 and exact overrides? Run a bounded search and get a concrete witness for each selector. This portable Agent Skill includes its runner and examples.

## Install for your coding agents

With Git and Node.js 22.20 or later, install this skill for your user account across projects.

```sh
npx --yes skills@1.10.1 add Golden007-prog/witness-plural-branches --skill witness-plural-branches -g -a codex claude-code antigravity gemini-cli cursor --copy
```

Use `$witness-plural-branches` in Codex or `/witness-plural-branches` in Claude Code and Antigravity CLI. You can also describe the task in a new session. Omit `-g` for a project-only install. Local user installs apply to that machine. [Browse the ten skills and setup guide](https://golden007-prog.github.io/one-fact-flip/toolbox/skills/).

```sh
git clone https://github.com/Golden007-prog/witness-plural-branches.git
cd witness-plural-branches
node skills/witness-plural-branches/scripts/witness.mjs skills/witness-plural-branches/examples/invitation-offset.json
node --test
```

The English invitation takes `=0` at 0, `=1` at 1, `one` at 2 and `other` at 3. The ordinal street example shows that an exact override at 1 still leaves 21 as a witness for English ordinal `one`. The Russian example adds decimal witnesses to an integer sweep. The report includes the resolved locale and ICU version.

## Scope and references

This tool tests a structured transcription of one plural argument. Supply a nonnegative integer range up to 100,000 candidates within 0–1,000,000 and optionally up to 1,000 extra numeric samples with up to six fraction digits. The runner uses the host’s `Intl.PluralRules` with six maximum fraction digits. JSON numbers discard trailing-zero distinctions. A missing witness applies only to the stated domain and runtime.

Unicode documents how grammatical number categories vary by language and how visible fraction digits can matter. [CLDR plural rules](https://cldr.unicode.org/index/cldr-spec/plural-rules)

FormatJS documents ICU message syntax and category selection. This project produces reproducible sample counts for a translator or reviewer to try in an existing formatter. [FormatJS ICU syntax](https://formatjs.github.io/docs/core-concepts/icu-syntax/) · [ICU message formatting](https://unicode-org.github.io/icu/userguide/format_parse/messages/)

## Contribute

Add an original locale example to `skills/witness-plural-branches/examples/` and a test checking its exact witness or bounded missing case. Include the runtime’s ICU version and explain the grammar or selector interaction the example illustrates. Run `node --test` on Node 22 or newer. [Agent instructions](skills/witness-plural-branches/SKILL.md) · [Evaluation prompts](evals/evals.json)
