# Ponytail (installed 2026-11-28)

"Lazy senior dev" skills for AI agents, from https://github.com/DietrichGebert/ponytail (MIT), pinned to the v5.3.3 release commit `7801d061243d7b753bad0e0b3c057cd250b11755`.

Installed: the four skill prompts only: `ponytail` (always-on rules, default level `full`), `ponytail-review`, `ponytail-audit`, `ponytail-debt` (each in `.claude/skills/<name>/SKILL.md`, plain text, no scripts or links).
Deliberately NOT installed: the plugin hooks, the "band" and the "board" (they run code on the machine; the band does not show in cloud sessions anyway). Read the hook source before ever adding them. Only install from `DietrichGebert/ponytail` or `@dietrichgebert/ponytail`; look-alike repos exist.

How we use it: `/ponytail-review` (read-only) before every PR; `/ponytail-audit` for a ranked list of code that could go (nothing is deleted without the owner's say); `/ponytail-debt` to collect `shortcut:` comments.
Rules that win over Ponytail: `CLAUDE.md` (tests, `?v=` bumps, docs/status.md, migrations, owner decides what gets built). Use level `full`, not `ultra` (ultra argues against requests). Use Impeccable for design work, Ponytail for engineering and cleanup.
