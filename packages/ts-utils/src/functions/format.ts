import { joinSpace } from './array.ts'
import { inspect } from './inspect.ts'
import { isString } from './is.ts'


export type FormatValue = string | number | bigint | boolean | null | undefined | object

export type FormatSpecifier = 's' | 'd' | 'i' | 'f' | 'j' | '%'

export type FormatPlaceholder = `%${ FormatSpecifier }`


const formatValue = (specifier: FormatSpecifier, value: FormatValue): string => {
  switch (specifier) {
    case 's':
    default:
      return String(value)
    case 'd':
      return String(Number(value))
    case 'i':
      return String(Number.parseInt(String(value)))
    case 'f':
      return String(Number.parseFloat(String(value)))
    case 'j':
      return JSON.stringify(value)
  }
}

/** 格式化字符串，支持 `%s`、`%d`、`%i`、`%f`、`%j`、`%%` */
export const format = (format: string, ...param: FormatValue[]): string => {
  let index = 0
  
  const result = format.replace(
    /%([sdifj%])/g,
    (match: string, specifier: FormatSpecifier) => {
      if ('%' === specifier) {
        return specifier
      }
      
      if (index >= param.length) {
        return match
      }
      
      return formatValue(specifier, param[index++])
    },
  )
  
  const reset = param.slice(index).map(v => isString(v) ? v : inspect(v))
  return joinSpace([ result, ...reset ])
}
