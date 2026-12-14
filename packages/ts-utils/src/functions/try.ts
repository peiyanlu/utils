import { tryCall, tryCallSync } from './function.ts'


/** 尝试解析 JSON；成功时返回解析结果，失败时返回原字符串 */
export const tryParse = <T>(value: string): Promise<T | string> => tryCall(() => JSON.parse(value) as T, value)

/** {@link tryParse} 的同步版本 */
export const tryParseSync = <T>(value: string): T | string => tryCallSync(() => JSON.parse(value) as T, value)

/** 尝试解码 URI 组件；失败时返回原字符串 */
export const tryDecode = (tag: string): Promise<string> => tryCall(() => decodeURIComponent(tag), tag)

/** {@link tryDecode} 的同步版本 */
export const tryDecodeSync = (tag: string): string => tryCallSync(() => decodeURIComponent(tag), tag)

/** 尝试编码 URI 组件；失败时返回原字符串 */
export const tryEncode = (tag: string): Promise<string> => tryCall(() => encodeURIComponent(tag), tag)

/** {@link tryEncode} 的同步版本 */
export const tryEncodeSync = (tag: string): string => tryCallSync(() => encodeURIComponent(tag), tag)
