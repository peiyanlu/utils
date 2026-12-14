import type { Primitive } from './primitive.ts'


/** 从联合类型中排除 string；若 T 为 string，结果为 never */
export type NonString<T> = Exclude<T, string>

/** 从联合类型中排除 number；若 T 为 number，结果为 never */
export type NonNumber<T> = Exclude<T, number>

/** 从联合类型中排除 boolean；若 T 为 boolean，结果为 never */
export type NonBoolean<T> = Exclude<T, boolean>

/** 从联合类型中排除 bigint；若 T 为 bigint，结果为 never */
export type NonBigint<T> = Exclude<T, bigint>

/** 从联合类型中排除 symbol；若 T 为 symbol，结果为 never */
export type NonSymbol<T> = Exclude<T, symbol>

/** 从联合类型中排除 null；若 T 为 null，结果为 never */
export type NonNull<T> = Exclude<T, null>

/** 从联合类型中排除 undefined；若 T 为 undefined，结果为 never */
export type NonUndefined<T> = Exclude<T, undefined>

/** 从联合类型中排除所有原始类型；若 T 为原始类型，结果为 never */
export type NonPrimitive<T> = Exclude<T, Primitive>

/** 从联合类型中排除数组类型，包括只读数组和元组；若 T 为数组类型，结果为 never */
export type NonArray<T> = Exclude<T, readonly unknown[]>
