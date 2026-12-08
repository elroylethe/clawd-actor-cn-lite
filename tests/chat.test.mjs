import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseClawd, bubbleText } from '../hooks/chat.ts'

test('action commands', () => {
  assert.deepEqual(parseClawd('pet'), { action: 'pet' })
  assert.deepEqual(parseClawd('FEED'), { action: 'feed' })
  assert.deepEqual(parseClawd('hi'), { action: 'wave' })
  assert.deepEqual(parseClawd('hello'), { action: 'wave' })
})

test('view commands', () => {
  assert.deepEqual(parseClawd('left'), { view: 'left' })
  assert.deepEqual(parseClawd('右上'), { view: 'right' })
  assert.deepEqual(parseClawd('隐去'), { view: 'hidden' })
})

test('size commands', () => {
  assert.deepEqual(parseClawd('size small'), { size: 40 })
  assert.deepEqual(parseClawd('中'), { size: 60 })
  assert.deepEqual(parseClawd('80'), { size: 80 })
})

test('removed commands fall back to chat', () => {
  assert.deepEqual(parseClawd('dance'), { chat: 'dance' })
  assert.deepEqual(parseClawd('shift'), { chat: 'shift' })
  assert.deepEqual(parseClawd('67'), { chat: '67' })
  assert.deepEqual(parseClawd('note buy milk'), { chat: 'note buy milk' })
})

test('empty input shows help', () => {
  assert.deepEqual(parseClawd(''), { help: true })
})

test('bubbleText wraps CJK text', () => {
  const lines = bubbleText('我今天元气满满，在舞台上晃着脚等你派活儿呢。你怎么样？', 30, 3)
  assert.ok(lines.length >= 1 && lines.length <= 3)
  assert.ok(lines.every(l => typeof l === 'string'))
})
