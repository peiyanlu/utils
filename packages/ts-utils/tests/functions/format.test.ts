import utils from 'node:util'
import { describe, expect, it } from 'vitest'
import { format, type FormatValue } from '../../src/index.ts'


describe('format', () => {
  const cases: [ string, [ string, ...FormatValue[] ], string ][] = [
    [
      '$s',
      [ '%s%s%s ABC', 'abc', 123, 'def', 'reset1', 'reset2', 'reset3' ],
      `abc123def ABC reset1 reset2 reset3`,
    ],
    [ '%d', [ '%d%d%d 123', '1a', 2, '3' ], 'NaN23 123' ],
    [ '%i', [ '%i%i%i 123', 1.2, 2, '3' ], '123 123' ],
    [ '%f', [ '%f%f%f 123', 1.2, 2, '3' ], '1.223 123' ],
    [ '%j', [ '%j%j%j 123', { a: 1 }, 2, '3' ], `{"a":1}2"3" 123` ],
    [ '%%', [ '%%s', 1, 2, 3 ], '%s 1 2 3' ],
    [
      'reset',
      [ '', { a: { b: { c: 'd' } } }, 'reset', 123, 123n, true, null, undefined ],
      ` { a: { b: { c: 'd' } } } reset 123 123n true null undefined`,
    ],
    [ 'unknow placeholder', [ '%a', 1 ], '%a 1' ],
    [ 'excess placeholder', [ '%s%s', 1 ], '1%s' ],
  ]
  
  it.each(cases)('should format "%s" same as utils.format', (_type, source, expected) => {
    expect(format(source[0], ...source.slice(1))).toBe(expected)
    expect(format(source[0], ...source.slice(1))).toBe(utils.format(source[0], ...source.slice(1)))
  })
})
