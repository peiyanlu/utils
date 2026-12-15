import { describe, expect, it } from 'vitest'
import { add, createRandom, factorial, isBetween, mul, random, randomInt, round } from '../../src/index.ts'


const LOOP_COUNT = 10_000


describe('random', () => {
  it('random int', () => {
    for (let i = 0; i < LOOP_COUNT; i++) {
      const int = random(1, 10)
      expect(int).toBeGreaterThanOrEqual(1)
      expect(int).toBeLessThan(10)
    }
  })
  
  it('random float', () => {
    for (let i = 0; i < LOOP_COUNT; i++) {
      const float = random(1.2, 5.8)
      expect(float).toBeGreaterThanOrEqual(1.2)
      expect(float).toBeLessThan(5.8)
    }
  })
})

describe('createRandom', () => {
  it('default range type: []', () => {
    const random = createRandom()
    const value = random(1, 3)
    
    expect(value).toBeGreaterThanOrEqual(1)
    expect(value).toBeLessThanOrEqual(3)
    
    expect(
      Array
        .from(
          { length: 100 },
          () => random(1, 3),
        )
        .every(i => isBetween(i, 1, 3)),
    ).toBe(true)
    
    expect(createRandom(() => .3)(1, 3)).toBe(1)
    expect(createRandom(() => .5)(1, 3)).toBe(2)
    expect(createRandom(() => .7)(1, 3)).toBe(3)
  })
  
  it('range type: ()', () => {
    const random = createRandom()
    
    for (let i = 0; i < LOOP_COUNT; i++) {
      const value = random(1, 10, '()')
      
      expect(value).toBeGreaterThan(1)
      expect(value).toBeLessThan(10)
    }
  })
  
  it('range type: [)', () => {
    const random = createRandom()
    
    for (let i = 0; i < LOOP_COUNT; i++) {
      const value = random(1, 10, '[)')
      
      expect(value).toBeGreaterThanOrEqual(1)
      expect(value).toBeLessThan(10)
    }
  })
  
  it('range type: (]', () => {
    const random = createRandom()
    
    for (let i = 0; i < LOOP_COUNT; i++) {
      const value = random(1, 10, '(]')
      
      expect(value).toBeGreaterThan(1)
      expect(value).toBeLessThanOrEqual(10)
    }
  })
})

it('randomInt', () => {
  const value = randomInt(1, 3)
  
  expect(value).toBeGreaterThanOrEqual(1)
  expect(value).toBeLessThanOrEqual(3)
  
  const value1 = randomInt(3, 1)
  
  expect(value1).toBeGreaterThanOrEqual(1)
  expect(value1).toBeLessThanOrEqual(3)
})

describe('isBetween', () => {
  it('default range type: []', () => {
    const value = randomInt(1, 3)
    expect(isBetween(value, 1, 3))
    
    const value1 = randomInt(3, 1)
    expect(isBetween(value1, 3, 1))
    
    const value2 = randomInt(1, 3)
    expect(isBetween(value2, ...[ 1, 3 ]))
  })
  
  it('range type: ()', () => {
    const random = createRandom()
    
    for (let i = 0; i < LOOP_COUNT; i++) {
      const value = random(1, 10, '()')
      expect(isBetween(value, 1, 10, '()'))
    }
  })
  
  it('range type: [)', () => {
    const random = createRandom()
    
    for (let i = 0; i < LOOP_COUNT; i++) {
      const value = random(1, 10, '[)')
      expect(isBetween(value, 1, 10, '[)'))
    }
  })
  
  it('range type: (]', () => {
    const random = createRandom()
    
    for (let i = 0; i < LOOP_COUNT; i++) {
      const value = random(1, 10, '(]')
      expect(isBetween(value, 1, 10, '(]'))
    }
  })
})

it('round', () => {
  expect(round(1.2345, 2)).toBe(1.23)
  expect(round(1.2345, 4)).toBe(1.2345)
  expect(round(1.2345, 5)).toBe(1.2345)
  expect(round(1.4567, 2)).toBe(1.46)
  expect(round(1.4567, 3)).toBe(1.457)
  expect(round(1.005, 2)).toBe(1.01)
  expect(round(1.500, 2)).toBe(1.5)
})

it('add', () => {
  expect(add()).toBe(0)
  expect(add(1)).toBe(1)
  expect(add(1, 2, 3, 4)).toBe(10)
  expect(add(.1, .2, .3, .4, .5)).toBe(1.5)
})

it('mul', () => {
  expect(mul()).toBe(1)
  expect(mul(1)).toBe(1)
  expect(mul(1, 2, 3, 4)).toBe(24)
})

it('factorial', () => {
  expect(factorial(1)).toBe(1)
  expect(factorial(4)).toBe(24)
  expect(factorial('4!')).toBe(24)
  expect(factorial(5)).toBe(120)
  expect(factorial('5!')).toBe(120)
})
