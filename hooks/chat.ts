// /clawd: what the person said, how Clawd answers, and the speech bubble it answers in.
// Pure functions only, like scenes.ts.

import { FRAME_MS } from './scenes.ts'

/** `/clawd <word>` actions: free and instant, no model call. Each names the scene it plays. */
export const ACTIONS: Record<string, string> = { pet: 'pet', feed: 'feed', wave: 'wave', hi: 'wave', hello: 'wave' }
export const HELP = 'Try /clawd pet, feed, wave; left, right, hide; size small, medium, large; or just talk to me!'
/** /clawd 切换位置：输入框左上角、右上角、隐去 */
const VIEWS: Record<string, 'left' | 'right' | 'hidden'> = {
  left: 'left', '左上': 'left', '左上角': 'left',
  right: 'right', '右上': 'right', '右上角': 'right',
  hide: 'hidden', hidden: 'hidden', '隐藏': 'hidden', '隐去': 'hidden',
}
/** /clawd 切换大小 */
const SIZES: Record<string, 40 | 60 | 80> = {
  small: 40, '小': 40, '小号': 40, '40': 40,
  medium: 60, '中': 60, '中号': 60, '60': 60,
  large: 80, '大': 80, '大号': 80, '80': 80,
}
const MAX_ASK = 500 // characters of a message passed on to the model
const MAX_LINES = 3 // of text in the bubble

export type Ask = { help: true } | { action: string } | { view: 'left' | 'right' | 'hidden' } | { size: 40 | 60 | 80 } | { chat: string }

/** A lone action word plays that action; anything else is a chat message. */
export const parseClawd = (args: string): Ask => {
  const text = args.trim()
  if (!text) return { help: true }
  const word = text.toLowerCase()
  const action = Object.hasOwn(ACTIONS, word) ? ACTIONS[word] : undefined // not what every object inherits
  if (action) return { action }
  const view = VIEWS[word]
  if (view) return { view }
  const size = SIZES[word.replace(/^(size|大小|尺寸)\s+/, '')]
  if (size) return { size }
  return { chat: text.slice(0, MAX_ASK) }
}

/** The text with control characters (escape sequences included) and runs of whitespace made single spaces. */
export const clean = (text: string) => text.replace(/[\u0000-\u001f\u007f-\u009f]+/g, ' ').replace(/\s+/g, ' ').trim()

// Characters a terminal draws two columns wide: CJK, Hangul, full-width forms
const WIDE = /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/
// and none: combining marks (an accent typed apart, Thai and Hindi vowel marks) sit on the character before
const ZERO = /[\p{Mn}\p{Me}]/u
/** Columns the text takes on a terminal. */
export const cells = (text: string) => [...text].reduce((n, ch) => n + (ZERO.test(ch) ? 0 : WIDE.test(ch) ? 2 : 1), 0)

/** Words, single wide characters (which may break anywhere) and spaces, in order. */
const tokens = (text: string) => text.match(new RegExp(`${WIDE.source}|[^\\s${WIDE.source.slice(1, -1)}]+|\\s+`, 'g')) ?? []

/** Wraps `text` into at most `maxLines` lines of `width` columns, the last ending in … when it runs over. */
const wrap = (text: string, width: number, maxLines: number) => {
  const lines: string[] = []
  let line = ''
  for (const token of tokens(text)) {
    if (/^\s+$/.test(token)) {
      if (line) line += ' '
      continue
    }
    // a word wider than a whole line is cut to fit
    const word = cells(token) > width ? [...token].slice(0, width - 1).join('') + '…' : token
    if (cells(line + word) > width) {
      lines.push(line.trimEnd())
      line = word
    } else line += word
  }
  if (line.trim()) lines.push(line.trimEnd())
  if (lines.length <= maxLines) return lines
  const last = [...(lines[maxLines - 1] ?? '')]
  while (cells(last.join('')) > width - 1) last.pop()
  return [...lines.slice(0, maxLines - 1), last.join('') + '…']
}

/** The speech bubble's text lines, for surfaces that draw the bubble themselves. */
export const bubbleText = (text: string, width: number, maxLines = MAX_LINES): string[] =>
  wrap(clean(text), Math.max(8, width - 6), maxLines)

/** Frames a reply stays up: long enough to read, 5 to 15 seconds. */
export const holdFrames = (text: string) => Math.round(Math.min(15_000, 5_000 + cells(text) * 60) / FRAME_MS)

/** Clawd's system prompt; `status` says what Claude is doing right now. */
export const persona = (status: string) =>
  [
    "You are Clawd, Claude Code's small orange pixel-art mascot. You live on a little stage above the",
    "user's prompt and act out what Claude is doing. Answer the user in one or two short sentences",
    '(25 words at most): warm, playful, a little silly. Plain text only: no markdown, no emoji.',
    "Answer in the user's language. You cannot do tasks or run anything: when asked for real work,",
    'say cheerfully that Claude is the one for that.',
    `Right now: ${status}`,
  ].join('\n')
