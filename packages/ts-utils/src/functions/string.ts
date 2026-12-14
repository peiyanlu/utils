/** 大写字符串的首字符 */
export const upperFirst = (str: string): string => str ? str.charAt(0).toUpperCase() + str.slice(1) : ''

/** 多空格函数 */
export const space = (n: number = 1): string => ' '.repeat(Math.abs(n))

/** 生成一个或多个换行 */
export const newline = (n: number = 1): string => '\n'.repeat(Math.abs(n))

/** 去掉模板首尾空行 */
export const trimTemplate = (str: string): string => str.replace(/(^\s*\n+)|(\n+\s*$)/g, '')

/** 按行拆分（保留空行） */
export const splitLines = (text: string, limit?: number): string[] => text.split(/\r?\n/, limit)

/** 按行拆分（过滤空行） */
export const splitNonEmptyLines = (text: string, limit?: number): string[] => splitLines(text, limit).filter(Boolean)

/** 按一个或多个空白字符拆分；空字符串得到空数组 */
export const splitWords = (text: string, limit?: number): string[] =>
  text.trim() ? text.trim().split(/\s+/u, limit) : []

/** 折叠连续空白行 */
export const collapseBlankLines = (str: string, opts: { threshold?: number; preserve?: number } = {}): string => {
  const { threshold = 3, preserve = 3 } = opts
  const eol = str.includes('\r\n') ? '\r\n' : '\n'
  
  return str.replace(
    new RegExp(`(?:\\r?\\n){${ threshold },}`, 'g'),
    eol.repeat(preserve),
  )
}

/** 消除缩进 */
export const dedent = (str: string, format?: (line: string) => string): string => {
  const lines = str.split(/\r?\n/)
  
  const indent = lines
    .filter(line => line.trim())
    .reduce(
      (min, line) => Math.min(min, line.search(/\S/)),
      Infinity,
    )
  
  if (!Number.isFinite(indent)) {
    return ''
  }
  
  return lines
    .map(line => format ? format(line) : line.slice(indent))
    .join(newline())
    .trim()
}

/** 增加缩进 */
export const indent = (str: string, n: number = 1, format?: (line: string) => string): string => {
  return str
    .split(/\r?\n/)
    .map(line => format ? format(line) : `${ space(n) }${ line }`)
    .join(newline())
}

/** 多字符串拼接 */
export const concat = (...values: string[]): string => values.reduce((a, b) => a + b, '')
