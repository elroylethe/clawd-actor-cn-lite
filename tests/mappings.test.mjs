import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PART1 } from '../hooks/clawd400-data-1.ts'
import { PART2 } from '../hooks/clawd400-data-2.ts'
import { PART3 } from '../hooks/clawd400-data-3.ts'
import { PART4 } from '../hooks/clawd400-data-4.ts'

const anims = { ...PART1, ...PART2, ...PART3, ...PART4 }
const reg = readFileSync(new URL('../hooks/register.tsx', import.meta.url), 'utf8')

const numsIn = text => [...text.matchAll(/\d+/g)].map(m => Number(m[0]))

test('every mapped animation id exists in the data', () => {
  const ids = new Set()
  for (const m of reg.matchAll(/const (SCENE_ANIMS|TOOL_ANIMS|REACT_ANIMS): Record<string, number\[\]> = \{([\s\S]*?)\n\}/g)) {
    for (const n of numsIn(m[2])) ids.add(n)
  }
  const word = reg.match(/const WORD_ANIMS: Record<string, number> = \{([\s\S]*?)\n\}/)
  assert.ok(word, 'WORD_ANIMS block found')
  for (const n of numsIn(word[1])) ids.add(n)
  for (const name of ['IDLE_STILL_ANIM', 'DROWSY_ANIM', 'ASLEEP_ANIM']) {
    const m = reg.match(new RegExp(name + ' = (\\d+)'))
    assert.ok(m, `${name} declared`)
    ids.add(Number(m[1]))
  }
  const missing = [...ids].filter(id => !(String(id) in anims))
  assert.deepEqual(missing, [], 'mapped ids missing from animation data')
})

test('tool mapping covers every tool scene', () => {
  const block = reg.match(/const TOOL_ANIMS: Record<string, number\[\]> = \{([\s\S]*?)\n\}/)[1]
  const scenes = [...block.matchAll(/^\s*(\w+):/gm)].map(m => m[1]).sort()
  assert.deepEqual(scenes, ['forge', 'herd', 'juggle', 'magic', 'sketch', 'think', 'type', 'weather'])
})

test('word groups split Honking/Booping and Kicking/Scoring', () => {
  assert.match(reg, /\[\/boop\/, \[325\]\]/)
  assert.match(reg, /\[\/honk\|hullaballoo\|shenanigan\|tomfool\|razzle\/, \[320\]\]/)
  assert.match(reg, /\[\/scor\|goal\|punt\/, \[233, 234\]\]/)
  assert.match(reg, /\[\/kick\|dribbl\|volley\|soccer\|footbal\/, \[43, 44\]\]/)
})
