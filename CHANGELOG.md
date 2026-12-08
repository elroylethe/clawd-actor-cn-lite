# Changelog

## [0.1.0] - 2026-12-09

First public release. Based on [clawd-actor](https://github.com/BrianHuang813/clawd-actor) 0.10.0 by Brian Huang (MIT).

### Added

- 98 pixel-art animations from [Clawd 400](https://github.com/khiqwq/clawd-400) (CC BY 4.0), with per-animation ground alignment.
- Animated idle cycle: still, yawn after 3 minutes, asleep after 10 minutes.
- View controls: `/clawd left`, `/clawd right`, `/clawd hide` (plus Chinese aliases).
- Size controls: `/clawd size small|medium|large` (40/60/80, plus Chinese aliases and numbers).
- Chinese spinner-word matching for use with Chinese UI language packs.
- Dedicated tool animation mapping (Bash → 175, Read → 192, Edit → 18/204, Agent → 77/304/339, Web → 220/207, Todo → 191, MCP → 209, other → 186).

### Changed

- The stage is drawn from 40×40 indexed pixel frames as SVG, with the bubble drawn as a real component border.
- Rewrote the codebase into `register.tsx` / `chat.ts` / `scenes.ts` plus four data shards.
- Renamed the plugin to `clawd-actor-cn-lite` to avoid colliding with the upstream plugin.

### Removed

- Notes, todos, reminders, notebook pane, and badges.
- `/clawd book`, `/clawd badges`, `/clawd note`, `/clawd todo`, `/clawd plan`, `/clawd done`, `/clawd list`, `/clawd remind`, `/clawd clean`.
- `/clawd dance`, `/clawd shift` (`閃身步`), `/clawd 67` (`sixseven`).
- The old character-scene engine and terminal stage rendering.
