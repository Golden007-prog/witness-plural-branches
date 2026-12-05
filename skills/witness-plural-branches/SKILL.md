---
name: witness-plural-branches
description: Find concrete counts that reach ICU plural or selectordinal message branches for a named locale. Use when reviewing unreachable-looking message cases, exact selectors that shadow plural categories, plural offsets, or translation QA samples.
compatibility: Node.js 22+ with ICU support for the requested locale.
---

# Witness plural branches

Read the user's locale, cardinal or ordinal type, explicit selectors, offset and search domain. For a supplied ICU message, identify one plural argument and transcribe its selectors exactly. Treat nested plural arguments as separate inputs. Ask for the locale or clarify an ambiguous transcription before giving witnesses.

Place this structure in a local JSON file, or use the user's supplied spec. `domain.min` and `domain.max` define an inclusive integer interval. `domain.decimals` is an optional list of additional numeric samples, each with up to six fraction digits. Include `other`. See [an offset example](examples/invitation-offset.json).

Resolve [the runner](scripts/witness.mjs) relative to this installed SKILL.md. Run it with an explicit path to the user's input.

```sh
node "/absolute/path/to/witness-plural-branches/scripts/witness.mjs" "/absolute/path/to/spec.json"
```

Report one input for every witnessed selector. Explain whether the original input matched an exact selector, the adjusted value matched a locale category, or the branch received a fallback. For a missing witness, report the tested interval and extra samples. Keep this conclusion bounded. Exact comparisons use the original input and category selection uses `input − offset`.

The runner accepts structured selectors and uses the installed runtime’s plural rules. Decimal JSON numbers collapse `1.0` to `1`. Messages that distinguish visible trailing zeros or use a different rounding skeleton need checks in the actual rendering stack.
