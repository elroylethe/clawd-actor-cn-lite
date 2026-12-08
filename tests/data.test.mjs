import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PART1 } from '../hooks/clawd400-data-1.ts'
import { PART2 } from '../hooks/clawd400-data-2.ts'
import { PART3 } from '../hooks/clawd400-data-3.ts'
import { PART4 } from '../hooks/clawd400-data-4.ts'

const anims = { ...PART1, ...PART2, ...PART3, ...PART4 }

test('animation set is complete', () => {
  assert.equal(Object.keys(anims).length, 98)
  assert.ok(!('36' in anims), '#36 was removed')
})

test('every animation has valid frames, durations and palette', () => {
  for (const [id, a] of Object.entries(anims)) {
    assert.ok(a.frames.length > 0, `#${id} has frames`)
    assert.equal(a.total, a.frames.reduce((n, f) => n + f.ms, 0), `#${id} total ms`)
    for (const f of a.frames) {
      assert.equal(f.rows.length, 40, `#${id} has 40 rows`)
      for (const row of f.rows) assert.equal(row.length, 40, `#${id} rows are 40 wide`)
    }
    for (const f of a.frames) {
      for (const ch of f.rows.join('')) {
        if (ch !== '.' && ch !== ' ') assert.ok(a.palette[ch], `#${id} palette has ${ch}`)
      }
    }
  }
})
