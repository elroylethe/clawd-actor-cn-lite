# Contributing

Thanks for your interest in clawd-actor-cn-lite.

## Requirements

- Claude Code 2.1.299+ with function-hook mods (tested on 2.1.339).
- Node.js 20+ for the test runner (uses `node --test`; this project has no build step or npm dependencies).

## Local development

Load the plugin directly from a checkout:

```bash
claude --plugin-dir /path/to/clawd-actor-cn-lite
```

Or copy the folder to `~/.claude/skills/clawd-actor-cn-lite/` and restart Claude Code.

## Tests

```bash
node --test tests/*.test.mjs
```

Tests cover command parsing, bubble wrapping, animation data integrity, and mapping completeness.

## Project layout

| Path | Purpose |
|---|---|
| `hooks/register.tsx` | Entry point: events, render loop, view/size state, animation mapping |
| `hooks/chat.ts` | Command parsing, bubble wrapping, Clawd's persona |
| `hooks/scenes.ts` | Spinner word / tool → scene mapping |
| `hooks/clawd400-data-*.ts` | Generated 40×40 animation frame data (do not hand-edit) |
| `types/index.d.ts` | Plugin state type contract for `frame` and `show` |
| `.claude-plugin/` | Plugin manifest, marketplace file, icon |

## Adding or changing animations

1. Choose an animation from [Clawd 400](https://github.com/khiqwq/clawd-400) (CC BY 4.0).
2. Add its frame data to a data shard (keep each shard under 1 MB). Do not hand-edit generated data when a generator is available.
3. Add the animation id to the appropriate map in `register.tsx` (`SCENE_ANIMS`, `TOOL_ANIMS`, `REACT_ANIMS`, or a word-group rule).
4. Update `ART-SOURCES.md` and keep the CC BY 4.0 attribution intact.
5. Run the tests and reload a Claude Code session to verify.

## Attribution

All animation assets are CC BY 4.0. Any contribution that adds art must preserve attribution and the license notice in `LICENSE-ART` / `NOTICE.md`.

## Pull requests

- Describe the behavior change and how you tested it.
- Keep changes focused. Mention any removed functionality.
- Include a CHANGELOG entry for user-visible changes.
