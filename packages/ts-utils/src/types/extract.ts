import type { Primitive } from './primitive.ts'


/** 从联合类型中只保留 string 成员 */
export type OnlyString<T> = Extract<T, string>

/** 从联合类型中只保留 number 成员 */
export type OnlyNumber<T> = Extract<T, number>

/** 从联合类型中只保留 boolean 成员 */
export type OnlyBoolean<T> = Extract<T, boolean>

/** 从联合类型中只保留 bigint 成员 */
export type OnlyBigint<T> = Extract<T, bigint>

/** 从联合类型中只保留 symbol 成员 */
export type OnlySymbol<T> = Extract<T, symbol>

/** 从联合类型中只保留 null */
export type OnlyNull<T> = Extract<T, null>

/** 从联合类型中只保留 undefined */
export type OnlyUndefined<T> = Extract<T, undefined>

/** 从联合类型中只保留原始类型成员 */
export type OnlyPrimitive<T> = Extract<T, Primitive>

/** 从联合类型中只保留数组类型，包括只读数组和元组 */
export type OnlyArray<T> = Extract<T, readonly unknown[]>
