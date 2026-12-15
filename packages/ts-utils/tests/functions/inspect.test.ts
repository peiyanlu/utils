import utils from 'node:util'
import { describe, expect, it } from 'vitest'
import { inspect } from '../../src/index.ts'


describe('inspect', () => {
  const date = new Date()
  const symbol = Symbol('test')
  const error = new Error('test')
  const unit8 = new Uint8Array([ 1, 2, 3 ])
  
  class Test {}
  
  const cases: [ string, unknown, string ][] = [
    [ 'string', 'inspect', `'inspect'` ],
    [ 'bigint', 999n, '999n' ],
    [ 'empty array', [], '[]' ],
    [ 'array', [ 1, 2 ], '[ 1, 2 ]' ],
    [ 'date', date, date.toISOString() ],
    [ 'class', class User {}, '[class User]' ],
    [ 'async fn', (async function fn() {}), '[AsyncFunction: fn]' ],
    [ 'fn', (function fn() {}), '[Function: fn]' ],
    [ 'empty Set', new Set(), `Set(0) {}` ],
    [ 'Set', new Set([ 1 ]), `Set(1) { 1 }` ],
    [ 'WeakSet', new WeakSet, 'WeakSet { <items unknown> }' ],
    [ 'empty Map', new Map(), `Map(0) {}` ],
    [ 'Map', new Map([ [ '1', 2 ] ]), `Map(1) { '1' => 2 }` ],
    [ 'WeakMap', new WeakMap, 'WeakMap { <items unknown> }' ],
    [ 'RegExp', /\d+/, '/\\d+/' ],
    [ 'WeakRef', new WeakRef({ a: 1, b: { c: 'd' } }), 'WeakRef {}' ],
    [ 'Error', error, `${ error.stack }` ],
    [ 'ArrayBuffer', new ArrayBuffer(4), 'ArrayBuffer { [Uint8Contents]: <00 00 00 00>, [byteLength]: 4 }' ],
    [
      'SharedArrayBuffer',
      new SharedArrayBuffer(4),
      'SharedArrayBuffer { [Uint8Contents]: <00 00 00 00>, [byteLength]: 4 }',
    ],
    [
      'DataView',
      new DataView(unit8.buffer),
      'DataView { [byteLength]: 3, [byteOffset]: 0, [buffer]: ArrayBuffer { [Uint8Contents]: <01 02 03>, [byteLength]: 3 } }',
    ],
    [ 'TypedArray', unit8, 'Uint8Array(3) [ 1, 2, 3 ]' ],
    [ 'TypedArray', new Int32Array([ 1, 2, 3 ]), 'Int32Array(3) [ 1, 2, 3 ]' ],
    [ 'empty TypedArray', new Int32Array([]), 'Int32Array(0) []' ],
    [
      'object',
      { foo: 'bar', nested: { value: 1 }, 2: { 3: 4 } },
      `{ '2': { '3': 4 }, foo: 'bar', nested: { value: 1 } }`,
    ],
    [
      'special key object',
      {
        foo: 'bar',
        'foo-bar': 1,
        'foo bar': 2,
        'foo.bar': 3,
        '123': 4,
        'foo@bar': 5,
        '': 6,
        'foo\'bar': 7,
        'foo\\bar': 8,
        '你好 世界': 9,
        '\x00\0': 10,
        '\\xNN': 11,
        '\\uNNN': 12,
        '\'a\'b\'': 13,
        [symbol]: 14,
      },
      `{ '123': 4, foo: 'bar', 'foo-bar': 1, 'foo bar': 2, 'foo.bar': 3, 'foo@bar': 5, '': 6, "foo'bar": 7, 'foo\\\\bar': 8, '你好 世界': 9, '\\x00\\x00': 10, '\\\\xNN': 11, '\\\\uNNN': 12, "'a'b'": 13, Symbol(test): 14 }`,
    ],
    [ 'empty object', {}, `{}` ],
    [ 'empty object', Object.create(null), `[Object: null prototype] {}` ],
    [ 'inst object', new Test(), `Test {}` ],
    [ 'number', 123, '123' ],
    [ 'symbol', Symbol('test'), 'Symbol(test)' ],
  ]
  
  it.each(cases)('should inspect "%s" same as utils.inspect', (_type, source, expected) => {
    expect(inspect(source)).toBe(expected)
    expect(inspect(source)).toBe(utils.inspect(source, { breakLength: Infinity }))
  })
})
