/** 简化包装类型 */
export type Simplify<T extends object> = {
  [K in keyof T]: T[K]
} & {}

/** 移除 readonly 修饰符 */
export type Mutable<T> = {
  -readonly [K in keyof T]: T[K]
}

/** 指定属性可选 */
export type MarkPartial<T, K extends keyof T> = Simplify<Pick<Partial<T>, K> & Omit<T, K>>

/** 指定属性必填 */
export type MarkRequired<T, K extends keyof T> = Simplify<Pick<Required<T>, K> & Omit<T, K>>

/** 至少包含一个属性（非空对象约束） */
export type RequireAtLeastOne<T> = {
  [K in keyof T]-?: Simplify<Required<Pick<T, K>> & Partial<Pick<T, Exclude<keyof T, K>>>>
}[keyof T]

/** 对象类型转可索引对象类型 */
export type Indexable<T> = {
  [K in keyof T]: T[K]
}

/** 以字符串为键的字典对象 */
export type Dict<T = unknown> = Record<string, T>

/** 可选或完整 */
export type OptionalOrComplete<T extends object> =
  | T
  | { [K in keyof T]?: undefined }

/** 用 U 覆盖 T 中同名属性的类型 */
export type Overwrite<T, U> = Omit<T, keyof U> & U
