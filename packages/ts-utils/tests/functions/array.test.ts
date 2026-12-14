import { describe, expect, it, vi } from 'vitest'
import {
  castArray,
  chunk,
  joinNewline,
  joinPlain,
  joinSpace,
  nonNull,
  nonNullable,
  nonUndefined,
  oneToN,
  partition,
  replaceEvery,
  replaceStep,
  shuffle,
  toShuffled,
  unique,
  uniqueBy,
  unless,
  when,
} from '../../src/index.ts'


/** 按给定序列依次返回（循环使用），序列不能为空 */
const sequenceRng = (values: readonly number[]) => {
  let i = 0
  return () => values[i++ % values.length]
}

/** 线性同余伪随机：相同种子 → 产生完全相同序列，范围为 [0, 1) */
const seededRng = (seed: number) => () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 2 ** 32
}


it('castArray', () => {
  expect(castArray(5)).toEqual([ 5 ])
  expect(castArray([ 5 ])).toEqual([ 5 ])
})

it('nonUndefined', () => {
  expect(nonUndefined([ 1, undefined, 3, undefined, 5 ])).toEqual([ 1, 3, 5 ])
  expect(nonUndefined([ 1, null, 3, null, 5 ])).toEqual([ 1, null, 3, null, 5 ])
})

it('nonNull', () => {
  expect(nonNull([ 1, null, 3, null, 5 ])).toEqual([ 1, 3, 5 ])
  expect(nonNull([ 1, undefined, 3, undefined, 5 ])).toEqual([ 1, undefined, 3, undefined, 5 ])
})

it('nonNullable', () => {
  expect(nonNullable([ 1, null, 3, undefined, 5 ])).toEqual([ 1, 3, 5 ])
})

it('chunk', () => {
  const arr = [ 1, 1, 2, 2, 3, 3, 4, 4, 5, 5 ]
  expect(chunk(arr, 2)).toStrictEqual([ [ 1, 1 ], [ 2, 2 ], [ 3, 3 ], [ 4, 4 ], [ 5, 5 ] ])
  expect(chunk(arr, arr.length)).toStrictEqual([ [ ...arr ] ])
  expect(chunk(arr, arr.length + 100)).toStrictEqual([ [ ...arr ] ])
  expect(chunk(arr, 0)).toStrictEqual([])
  expect(chunk(arr, -1)).toStrictEqual([])
})

it('replaceEvery', () => {
  const arr = [ 1, 1, 2, 2, 3, 3, 4, 4, 5, 5 ]
  expect(replaceEvery(arr, 2, 1)).toStrictEqual([ 1, 1, 2, 1, 3, 1, 4, 1, 5, 1 ])
  expect(replaceEvery(arr, 2, '1')).toStrictEqual([ 1, '1', 2, '1', 3, '1', 4, '1', 5, '1' ])
  expect(replaceEvery(arr, arr.length, '1')).toStrictEqual([ 1, 1, 2, 2, 3, 3, 4, 4, 5, '1' ])
  expect(replaceEvery(arr, arr.length + 100, 1)).toStrictEqual([ 1, 1, 2, 2, 3, 3, 4, 4, 5, 5 ])
  expect(replaceEvery(arr, 0, 1)).toStrictEqual([])
  expect(replaceEvery(arr, -1, 1)).toStrictEqual([])
})

it('replaceStep', () => {
  const arr = [ 1, 1, 2, 2, 3, 3, 4, 4, 5, 5 ]
  expect(replaceStep(arr, 2, 1)).toStrictEqual([ 1, 1, 1, 2, 1, 3, 1, 4, 1, 5 ])
  expect(replaceStep(arr, 2, '1')).toStrictEqual([ '1', 1, '1', 2, '1', 3, '1', 4, '1', 5 ])
  expect(replaceStep(arr, arr.length, '1')).toStrictEqual([ '1', 1, 2, 2, 3, 3, 4, 4, 5, 5 ])
  expect(replaceStep(arr, arr.length + 100, 1)).toStrictEqual([ 1, 1, 2, 2, 3, 3, 4, 4, 5, 5 ])
  expect(replaceStep(arr, 0, 1)).toStrictEqual([])
  expect(replaceStep(arr, -1, 1)).toStrictEqual([])
})

it('partition', () => {
  const arr = [ 1, 2, 2, 3, 4, 4, 5, 5 ]
  
  expect(partition(arr, v => v % 2 === 0))
    .toStrictEqual(expect.arrayContaining([ [ 2, 2, 4, 4 ], [ 1, 3, 5, 5 ] ]))
  expect(partition(arr, v => v > 3))
    .toStrictEqual(expect.arrayContaining([ [ 4, 4, 5, 5 ], [ 1, 2, 2, 3 ] ]))
})

it('when', () => {
  expect(when(true, 'a', 'b', 'c')).toStrictEqual([ 'a', 'b', 'c' ])
  expect(when(false, 'a', 'b', 'c')).toStrictEqual([])
})

it('unless', () => {
  expect(unless(false, 'a', 'b', 'c')).toStrictEqual([ 'a', 'b', 'c' ])
  expect(unless(true, 'a', 'b', 'c')).toStrictEqual([])
})

it('unique', () => {
  expect(unique([ 1, '1', true, null, undefined, 1, '1', true, null, undefined ]))
    .toEqual([ 1, '1', true, null, undefined ])
  expect(unique([ 1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 4, 5, 6 ]))
    .toEqual([ 1, 2, 3, 4, 5, 6 ])
})

describe('uniqueBy', () => {
  it('should remove duplicate elements by key', () => {
    const array = [
      { id: 1, name: 'Alice' },
      { id: 2, name: 'Bob' },
      { id: 1, name: 'Alice' }, // Duplicate by id
      { id: 3, name: 'Charlie' },
      { id: 2, name: 'Bob' }, // Duplicate by id
    ]
    const uniqueArray = uniqueBy(array, 'id')
    expect(uniqueArray).toEqual([
      { id: 1, name: 'Alice' },
      { id: 2, name: 'Bob' },
      { id: 3, name: 'Charlie' },
    ])
  })
  
  it('should handle empty array', () => {
    const array: any[] = []
    const uniqueArray = uniqueBy(array, 'id')
    expect(uniqueArray).toEqual([])
  })
  
  it('should handle array with one element', () => {
    const array = [ { id: 1, name: 'Alice' } ]
    const uniqueArray = uniqueBy(array, 'id')
    expect(uniqueArray).toEqual(array)
  })
})

it('joinSpace', () => {
  expect(joinSpace([ 'alpha', 'beta' ])).toBe('alpha beta')
  expect(joinSpace([ 'alpha', 'beta', '' ])).toBe('alpha beta ')
  
  expect(joinSpace([])).toBe('')
})

it('joinNewline', () => {
  expect(joinNewline([ 'alpha', 'beta' ])).toBe('alpha\nbeta')
  expect(joinNewline([ 'alpha', 'beta', '' ])).toBe('alpha\nbeta\n')
  
  expect(joinNewline([])).toBe('')
})

it('joinPlain', () => {
  expect(joinPlain([ 'alpha', 'beta' ])).toBe('alphabeta')
  expect(joinPlain([ 'alpha', 'beta', '' ])).toBe('alphabeta')
  
  expect(joinPlain([])).toBe('')
})

describe('shuffle', () => {
  it('reorders the given array and returns the same reference', () => {
    const input = [ 1, 2, 3, 4, 5 ]
    const out = shuffle(input, seededRng(7))
    expect(out).toBe(input)
    expect([ ...input ].sort((a, b) => a - b)).toEqual([ 1, 2, 3, 4, 5 ])
  })
  
  it('honours the injected random source', () => {
    expect(shuffle([ 'a', 'b', 'c' ], sequenceRng([ 0, 0 ]))).toEqual([ 'b', 'c', 'a' ])
  })
  
  it('is a no-op for arrays shorter than two and does not draw random numbers', () => {
    const rng = vi.fn(() => 0)
    const empty: number[] = []
    const single = [ 1 ]
    
    expect(shuffle(empty, rng)).toBe(empty)
    expect(shuffle(single, rng)).toBe(single)
    expect(empty).toEqual([])
    expect(single).toEqual([ 1 ])
    expect(rng).not.toHaveBeenCalled()
  })
  
  it('draws exactly n - 1 random numbers', () => {
    const rng = vi.fn(() => 0.5)
    shuffle([ 1, 2, 3, 4 ], rng)
    expect(rng).toHaveBeenCalledTimes(3)
  })
})

describe('toShuffled', () => {
  describe('known random sequence', () => {
    it('swaps the way Fisher–Yates prescribes', () => {
      // i=2, rng=0 -> j=0: [a, b, c] -> [c, b, a]
      // i=1, rng=0 -> j=0: [c, b, a] -> [b, c, a]
      expect(toShuffled([ 'a', 'b', 'c' ], sequenceRng([ 0, 0 ]))).toEqual([ 'b', 'c', 'a' ])
    })
    
    it('keeps the order when every draw is maximal', () => {
      // j always equals i, so each swap is a no-op.
      expect(toShuffled([ 'a', 'b', 'c' ], sequenceRng([ 0.999, 0.999 ]))).toEqual([ 'a', 'b', 'c' ])
    })
    
    it('may legitimately return the original order', () => {
      expect(toShuffled([ 1, 2, 3 ], sequenceRng([ 0.999, 0.999 ]))).toEqual([ 1, 2, 3 ])
    })
  })
  
  describe('invariants', () => {
    const cases: number[][] = [ [], [ 1 ], [ 1, 1 ], [ 1, 2 ], [ 1, 2, 3, 4, 5 ] ]
    const rows = cases.map((input): [ number[] ] => [ input ])
    
    it.each(rows)('keeps length and element multiset for %j', (input) => {
      const out = toShuffled(input)
      expect(out).toHaveLength(input.length)
      expect([ ...out ].sort((a, b) => a - b)).toEqual([ ...input ].sort((a, b) => a - b))
    })
    
    it('returns a new array and leaves the input untouched', () => {
      const input = Object.freeze([ 1, 2, 3 ])
      const out = toShuffled(input)
      expect(input).toEqual([ 1, 2, 3 ])
      expect(out).not.toBe(input)
    })
    
    it('draws exactly n - 1 random numbers', () => {
      const rng = vi.fn(() => 0.5)
      toShuffled([ 1, 2, 3, 4, 5 ], rng)
      expect(rng).toHaveBeenCalledTimes(4)
    })
    
    it('defaults to Math.random', () => {
      const spy = vi.spyOn(Math, 'random').mockReturnValue(0)
      
      toShuffled([ 1, 2, 3 ])
      expect(spy).toHaveBeenCalledTimes(2)
    })
  })
  
  describe('uniformity', () => {
    it('produces each of the `3!` permutations with frequency close to `1/3!`', () => {
      const runs = 60_000
      const permutations = [ 'abc', 'acb', 'bac', 'bca', 'cab', 'cba' ]
      const rng = seededRng(42)
      const counts = new Map<string, number>(permutations.map(p => [ p, 0 ]))
      
      for (let run = 0; run < runs; run++) {
        const key = toShuffled([ 'a', 'b', 'c' ], rng).join('')
        counts.set(key, counts.get(key)! + 1)
      }
      
      expect([ ...counts.values() ].reduce((sum, n) => sum + n, 0)).toBe(runs)
      
      const expected = runs / permutations.length
      for (const permutation of permutations) {
        expect(counts.get(permutation)!).toBeGreaterThan(expected * 0.9)
        expect(counts.get(permutation)!).toBeLessThan(expected * 1.1)
      }
    })
    
    it('spreads every element across every position', () => {
      const runs = 100_000
      const items = [ 'a', 'b', 'c', 'd', 'e' ]
      const rng = seededRng(2024)
      const counts = items.map(() => items.map(() => 0))
      
      for (let run = 0; run < runs; run++) {
        toShuffled(items, rng).forEach((value, position) => {
          counts[position]![items.indexOf(value)]! += 1
        })
      }
      
      const expected = runs / items.length
      for (const row of counts) {
        for (const hits of row) {
          expect(hits).toBeGreaterThan(expected * 0.95)
          expect(hits).toBeLessThan(expected * 1.05)
        }
      }
    })
  })
})

it('oneToN', () => {
  expect(oneToN(1)).toStrictEqual([ 1 ])
  expect(oneToN(4)).toStrictEqual([ 1, 2, 3, 4 ])
  expect(oneToN(5)).toStrictEqual([ 1, 2, 3, 4, 5 ])
})
