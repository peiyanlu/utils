/* v8 ignore file -- @preserve */

import { newline, space } from './functions/index.ts'
import type { AnyFunction, Primitive, Simplify, StringKeysOf } from './types/index.ts'


/** @deprecated Use MarkPartial instead. */
export type MarkOptional<T, K extends keyof T> = Simplify<Pick<Partial<T>, K> & Omit<T, K>>

/** @deprecated Use StringKeysOf instead. */
export type StringKeyOf<T> = StringKeysOf<T>

/** @deprecated Use Awaitable instead. */
export type MaybePromise<T> = T | Promise<T>

/** @deprecated */
export type Builtin =
  | Primitive
  | Date
  | RegExp
  | Error
  | Map<any, any>
  | Set<any>
  | WeakMap<any, any>
  | WeakSet<any>

type DeepTransformLeaf =
  | Primitive
  | Date
  | RegExp
  | Error
  | Map<any, any>
  | Set<any>
  | WeakMap<any, any>
  | WeakSet<any>

/** @deprecated 递归 Partial */
export type DeepPartial<T> =
// DeepTransformLeaf
  T extends DeepTransformLeaf
    ? T
    // Function
    : T extends AnyFunction
      ? T
      // Tuple（保留结构）
      : T extends readonly [ ...infer U ]
        ? { [K in keyof U]?: DeepPartial<U[K]> }
        // Array / readonly array（统一为可写数组）
        : T extends readonly (infer U)[]
          ? DeepPartial<U>[]
          // Object
          : T extends object
            ? { [K in keyof T]?: DeepPartial<T[K]> }
            : T

/** @deprecated 递归 Required */
export type DeepRequired<T> =
// DeepTransformLeaf
  T extends DeepTransformLeaf
    ? T
    // Function
    : T extends AnyFunction
      ? T
      // Tuple（保留结构）
      : T extends readonly [ ...infer U ]
        ? { [K in keyof U]-?: DeepRequired<U[K]> }
        // Array / readonly array（统一为可写数组）
        : T extends readonly (infer U)[]
          ? DeepRequired<U>[]
          // Object
          : T extends object
            ? { [K in keyof T]-?: DeepRequired<T[K]> }
            : T


/** @deprecated Use toRawString instead. */
export const toString = (self: unknown): string => Object.prototype.toString.call(self)

/** @deprecated Use joinSpace instead. */
export const joinWithSpace = (parts: readonly string[]): string => parts.join(space())

/** @deprecated Use joinNewline instead. */
export const joinWithLine = (parts: string[]): string => parts.join(newline())

/** @deprecated Use splitWords instead. */
export const splitByWhitespace = (text: string, limit?: number): string[] =>
  text.trim() ? text.trim().split(/\s+/u, limit) : []
