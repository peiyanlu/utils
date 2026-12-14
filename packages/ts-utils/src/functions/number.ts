import { oneToN } from './array.ts'
import { isNumber } from './is.ts'


export type RangeType = '()' | '[)' | '(]' | '[]'


/** `[min, max)` 随机数 */
export const random = (min: number, max: number): number => Math.random() * (max - min) + min

/** 创建范围随机整数函数 `[min, max]` */
export const createRandom = (rng: () => number = Math.random): (
  min: number,
  max: number,
  type?: RangeType,
) => number => {
  return (min: number, max: number, type: RangeType = '[]') => {
    if (min > max) [ min, max ] = [ max, min ]
    const [ minInclusive, maxInclusive ] = [ type[0] === '[', type[1] === ']' ]
    
    const [ start, end ] = [ Math.ceil(min) + (minInclusive ? 0 : 1), Math.floor(max) - (maxInclusive ? 0 : 1) ]
    return Math.floor(rng() * (end - start + 1)) + start
  }
}

/** 范围随机整数 `[min, max]` */
export const randomInt: ReturnType<typeof createRandom> = createRandom()

/** 判断值是否处于范围内 */
export const isBetween = (value: number, min: number, max: number, type: RangeType = '[]'): boolean => {
  if (min > max) [ min, max ] = [ max, min ]
  const [ minInclusive, maxInclusive ] = [ type[0] === '[', type[1] === ']' ]
  
  return (minInclusive ? value >= min : value > min) && (maxInclusive ? value <= max : value < max)
}

/** @alias {@link isBetween} */
export const inRange: typeof isBetween = isBetween

/** 四舍五入 */
export const round = (value: number, digits = 2): number => {
  const factor = 10 ** digits
  return Math.round((value + Number.EPSILON) * factor) / factor
}

/** 多数值相加 */
export const add = (...values: number[]): number => values.reduce((a, b) => a + b, 0)

/** 多数值相乘 */
export const mul = (...values: number[]): number => values.reduce((a, b) => a * b, 1)

/** 阶乘 */
export const factorial = (value: number | `${ number }!`): number =>
  mul(...oneToN(isNumber(value) ? value : Number(value.slice(0, -1))))
