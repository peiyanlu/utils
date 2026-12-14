import type { Arrayable, NonNull, NonUndefined, Primitive } from '../types/index.ts'
import { isArray, isNonNullable, isNull, isUndefined, isZero } from './is.ts'
import { newline, space } from './string.ts'


/** 参数数组化 */
export const castArray = <T>(v: Arrayable<T>): T[] => isArray(v) ? [ ...v ] : [ v ]

/** 过滤数组中的 undefined 值 */
export const nonUndefined = <T>(arr: readonly T[]): NonUndefined<T>[] =>
  arr.filter((e): e is NonUndefined<T> => !isUndefined(e))

/** 过滤数组中的 null 值 */
export const nonNull = <T>(arr: readonly T[]): NonNull<T>[] =>
  arr.filter((e): e is NonNull<T> => !isNull(e))

/** 过滤数组中的 null 和 undefined 值 */
export const nonNullable = <T>(arr: readonly T[]): NonNullable<T>[] =>
  arr.filter((e): e is NonNullable<T> => isNonNullable(e))

/** 按固定大小分组数组元素 */
export const chunk = <T>(arr: readonly T[], size: number): T[][] => {
  if (size <= 0) return []
  
  return arr
    .reduce<T[][]>(
      (res, v, i) => {
        (res[Math.floor(i / size)] ??= []).push(v)
        return res
      },
      [],
    )
}

/** 从 n - 1 开始每 n 个换一个数组元素 */
export const replaceEvery = <T, V = T>(arr: readonly T[], every: number, replacement: V): (T | V)[] => {
  if (every <= 0) return []
  
  return arr.map((v, i) => isZero((i + 1) % every) ? replacement : v)
}

/** 从第一个开始每 n 个换一个数组元素 */
export const replaceStep = <T, V = T>(arr: readonly T[], step: number, replacement: V): (T | V)[] => {
  if (step <= 0) return []
  
  return arr.map((v, i) => isZero(i % step) ? replacement : v)
}

/** 按条件拆分数组 */
export const partition = <T>(arr: readonly T[], predicate: (item: T) => boolean): [ matched: T[], unmatched: T[] ] => {
  const matched: T[] = []
  const unmatched: T[] = []
  
  for (const item of arr) {
    if (predicate(item)) {
      matched.push(item)
    } else {
      unmatched.push(item)
    }
  }
  
  return [ matched, unmatched ]
}

/** 条件为真时返回给定的值 */
export const when = <T>(condition: unknown, ...values: T[]): T[] => condition ? [ ...values ] : []

/** 条件为假时返回给定的值 */
export const unless = <T>(condition: unknown, ...values: T[]): T[] => condition ? [] : [ ...values ]

/** 基本数据类型数组去重 */
export const unique = <T = Primitive>(arr: readonly T[]): T[] => [ ...new Set([ ...arr ]) ]

/** 对象数组按字段去重 */
export const uniqueBy = <T>(arr: readonly T[], key: keyof T): T[] =>
  Array
    .from(
      arr.reduce(
          (map, item) => {
            map.set(item[key], item)
            return map
          },
          new Map<T[keyof T], T>(),
        )
        .values(),
    )

/** 用一个空格拼接数组成员 */
export const joinSpace = (arr: readonly string[]): string => arr.join(space())

/** 用一个换行符拼接数组成员 */
export const joinNewline = (arr: readonly string[]): string => arr.join(newline())

/** 直接拼接数组成员 */
export const joinPlain = (arr: readonly string[]): string => arr.join('')

/** 随机打乱数组顺序（改变原数组）（Fisher–Yates 洗牌） */
export const shuffle = <T>(items: T[], rng: () => number = Math.random): T[] => {
  const result = items
  for (let i = result.length - 1; i > 0; i--) {
    // 从范围 [0, i] 中随机取一个下标，与 i 交换
    const j = Math.floor(rng() * (i + 1))
    ;[ result[i], result[j] ] = [ result[j], result[i] ]
  }
  return result
}

/** 随机打乱数组顺序（不改变原数组） */
export const toShuffled = <T>(items: readonly T[], rng: () => number = Math.random): T[] => shuffle(items.slice(), rng)

/** 1 到 n */
export const oneToN = (n: number): number[] =>
  Array.from({ length: n }, (_, i) => i + 1)
