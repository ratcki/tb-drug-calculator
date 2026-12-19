import assert from 'node:assert/strict'
import test from 'node:test'
import { useDrugCalculator } from '../app/composables/useDrugCalculator.ts'

function assertNoResults(calculator) {
  assert.equal(calculator.hasCalculated.value, false)
  assert.deepEqual(calculator.results.value, [])
  assert.deepEqual(calculator.firstLineDrugs.value, [])
  assert.deepEqual(calculator.secondLineDrugs.value, [])
}

test('starts blank and does not show any dose or tablet cards', () => {
  const calculator = useDrugCalculator()
  assert.equal(calculator.weight.value, '')
  assertNoResults(calculator)
})

test('clearing the weight removes both groups after a valid calculation', () => {
  const calculator = useDrugCalculator()
  calculator.weight.value = 60
  assert.equal(calculator.hasCalculated.value, true)
  assert.ok(calculator.firstLineDrugs.value.length > 0)
  assert.ok(calculator.secondLineDrugs.value.length > 0)
  calculator.weight.value = ''
  assertNoResults(calculator)
})

test('invalid and out-of-range weights cannot retain a previous result', () => {
  const calculator = useDrugCalculator()
  for (const weight of [NaN, Infinity, -Infinity, -1, 0, 0.5, 201, 'invalid']) {
    calculator.weight.value = 60
    assert.ok(calculator.results.value.length > 0)
    calculator.weight.value = weight
    assertNoResults(calculator)
  }
})

test('a new valid weight recalculates rather than restoring a stale result', () => {
  const calculator = useDrugCalculator()
  calculator.weight.value = 45
  const previous = calculator.firstLineDrugs.value.map(drug => drug.calculatedDose)
  assert.ok(previous.length > 0)
  calculator.weight.value = ''
  assertNoResults(calculator)
  calculator.weight.value = 75
  assert.equal(calculator.hasCalculated.value, true)
  assert.notDeepEqual(calculator.firstLineDrugs.value.map(drug => drug.calculatedDose), previous)

  const fresh = useDrugCalculator()
  fresh.weight.value = 75
  assert.deepEqual(calculator.results.value, fresh.results.value)
})

test('the input bounds are inclusive and valid input changes recompute immediately', () => {
  const calculator = useDrugCalculator()
  calculator.weight.value = 1
  assert.equal(calculator.hasCalculated.value, true)
  const previous = calculator.results.value
  calculator.weight.value = 200
  assert.equal(calculator.hasCalculated.value, true)
  assert.notDeepEqual(calculator.results.value, previous)
})
