import { describe, expect, it } from 'vitest'
import { tryDecode, tryDecodeSync, tryEncode, tryEncodeSync, tryParse, tryParseSync } from '../../src/index.ts'


describe('tryParse', () => {
  it('parses valid JSON asynchronously', async () => {
    await expect(tryParse<{ value: number }>('{"value":1}')).resolves.toStrictEqual({ value: 1 })
  })
  
  it('returns the original string when JSON is invalid', async () => {
    const value = '{invalid json'
    
    await expect(tryParse(value)).resolves.toBe(value)
  })
})

describe('tryParseSync', () => {
  it('parses valid JSON synchronously', () => {
    expect(tryParseSync<number[]>('[1,2,3]')).toStrictEqual([ 1, 2, 3 ])
  })
  
  it('returns the original string when JSON is invalid', () => {
    const value = '{invalid json'
    
    expect(tryParseSync(value)).toBe(value)
  })
})

describe('tryDecode', () => {
  it('decodes valid URI components asynchronously', async () => {
    await expect(tryDecode('hello%20world%21')).resolves.toBe('hello world!')
  })
  
  it('returns the original string when decoding fails', async () => {
    const value = '%'
    
    await expect(tryDecode(value)).resolves.toBe(value)
  })
})

describe('tryDecodeSync', () => {
  it('decodes valid URI components synchronously', () => {
    expect(tryDecodeSync('%E4%BD%A0%E5%A5%BD')).toBe('你好')
  })
  
  it('returns the original string when decoding fails', () => {
    const value = '%'
    
    expect(tryDecodeSync(value)).toBe(value)
  })
})

describe('tryEncode', () => {
  it('encodes URI components asynchronously', async () => {
    await expect(tryEncode('hello world!')).resolves.toBe('hello%20world!')
  })
  
  it('returns the original string when encoding fails', async () => {
    const value = '\uD800'
    
    await expect(tryEncode(value)).resolves.toBe(value)
  })
})

describe('tryEncodeSync', () => {
  it('encodes URI components synchronously', () => {
    expect(tryEncodeSync('你好')).toBe('%E4%BD%A0%E5%A5%BD')
  })
  
  it('returns the original string when encoding fails', () => {
    const value = '\uD800'
    
    expect(tryEncodeSync(value)).toBe(value)
  })
})
