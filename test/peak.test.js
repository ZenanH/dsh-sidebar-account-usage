import assert from 'node:assert/strict'
import test from 'node:test'

import { isPeakAt, peakState } from '../index.js'

/** Parse a Beijing wall-clock time (UTC+8). */
function beijing(local) {
  return Date.parse(`${local}+08:00`)
}

test('peak windows are half-open on a regular Beijing weekday', () => {
  assert.equal(isPeakAt(beijing('2026-03-02T08:59:59')), false)
  assert.equal(isPeakAt(beijing('2026-03-02T09:00:00')), true)
  assert.equal(isPeakAt(beijing('2026-03-02T11:59:59')), true)
  assert.equal(isPeakAt(beijing('2026-03-02T12:00:00')), false)
  assert.equal(isPeakAt(beijing('2026-03-02T13:59:59')), false)
  assert.equal(isPeakAt(beijing('2026-03-02T14:00:00')), true)
  assert.equal(isPeakAt(beijing('2026-03-02T17:59:59')), true)
  assert.equal(isPeakAt(beijing('2026-03-02T18:00:00')), false)
})

test('weekends and statutory holidays are off-peak all day', () => {
  assert.equal(isPeakAt(beijing('2026-03-07T10:00:00')), false)
  assert.equal(isPeakAt(beijing('2026-03-08T15:00:00')), false)
  assert.equal(isPeakAt(beijing('2026-10-01T10:00:00')), false)
  assert.equal(isPeakAt(beijing('2027-02-08T10:00:00')), false)
  assert.equal(isPeakAt(beijing('2027-02-15T10:00:00')), true)
})

test('nextChangeAt reaches the next boundary across regular and long breaks', () => {
  const cases = [
    ['2026-03-02T09:30:00', '2026-03-02T12:00:00'],
    ['2026-03-02T12:00:00', '2026-03-02T14:00:00'],
    ['2026-03-02T15:00:00', '2026-03-02T18:00:00'],
    ['2026-03-06T18:00:00', '2026-03-09T09:00:00'],
    ['2026-02-13T18:00:00', '2026-02-24T09:00:00'],
    ['2026-09-30T18:00:00', '2026-10-08T09:00:00'],
    ['2027-02-04T18:00:00', '2027-02-15T09:00:00'],
  ]
  for (const [at, expected] of cases) {
    const state = peakState(beijing(at))
    assert.equal(state.nextChangeAt, beijing(expected), `from ${at}`)
  }
})
