import { joinSpace } from './array.ts'
import {
  isArray,
  isArrayBuffer,
  isAsyncFunction,
  isBigInt,
  isClass,
  isDate,
  isEmpty,
  isError,
  isFunction,
  isMap,
  isObject,
  isRegExp,
  isSet,
  isString,
  isSymbol,
  isTypedArray,
  isWeakMap,
  isWeakRef,
  isWeakSet,
} from './is.ts'
import { getConstructorName, getTag } from './object.ts'


const isIdentifier = (key: string): boolean =>
  /^[$_\p{ID_Start}][$\u200C\u200D\p{ID_Continue}]*$/u.test(key)

const escape = (v: string) => {
  return v
    .replace(/\\/g, '\\\\')
    .replace(/\0/g, '\\x00')
    .replace(/\x00/g, '\\x00')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t')
}

const quote = (value: string): string => {
  const singleCount = (value.match(/'/g) ?? []).length
  const doubleCount = (value.match(/"/g) ?? []).length
  
  const quote = singleCount <= doubleCount ? '\'' : '"'
  
  return `${ quote }${
    value.replace(new RegExp(quote, 'g'), `\\${ quote }`)
  }${ quote }`
}


/** 检查 object */
export const inspect = (object: unknown): string => {
  const join = (v: unknown[]) => v.join(', ')
  
  if (isString(object)) {
    return `'${ object }'`
  }
  
  if (isBigInt(object)) {
    return `${ object }n`
  }
  
  if (isArray(object)) {
    const s = join(object.map(inspect))
    return isEmpty(s) ? '[]' : `[ ${ s } ]`
  }
  
  if (isDate(object)) {
    return object.toISOString()
  }
  
  if (isClass(object)) {
    return `[class ${ object.name }]`
  }
  
  if (isAsyncFunction(object)) {
    return `[AsyncFunction: ${ object.name }]`
  }
  
  if (isFunction(object)) {
    return `[Function: ${ object.name }]`
  }
  
  if (isSet(object)) {
    const s = join([ ...object ].map(inspect))
    return `Set(${ object.size }) ${ isEmpty(s) ? '{}' : `{ ${ s } }` }`
  }
  
  if (isWeakSet(object)) {
    return 'WeakSet { <items unknown> }'
  }
  
  if (isMap(object)) {
    const s = join([ ...object ]
      .map(([ key, item ]) => `${ inspect(key) } => ${ inspect(item) }`))
    return `Map(${ object.size }) ${ isEmpty(s) ? '{}' : `{ ${ s } }` }`
  }
  
  if (isWeakMap(object)) {
    return 'WeakMap { <items unknown> }'
  }
  
  if (isRegExp(object)) {
    return String(object)
  }
  
  if (isWeakRef(object)) {
    return 'WeakRef {}'
  }
  
  if (isError(object)) {
    return String(object.stack)
  }
  
  if (isArrayBuffer(object) || object instanceof SharedArrayBuffer) {
    const bytes = new Uint8Array(object)
    
    const contents = joinSpace(Array.from(
      bytes,
      byte => byte.toString(16).padStart(2, '0'),
    ))
    
    return `${ getTag(object) } { [Uint8Contents]: <${ contents }>, [byteLength]: ${ object.byteLength } }`
  }
  
  if (object instanceof DataView) {
    const { byteLength, byteOffset, buffer } = object
    return `DataView { [byteLength]: ${ byteLength }, [byteOffset]: ${ byteOffset }, [buffer]: ${ inspect(buffer) } }`
  }
  
  if (isTypedArray(object)) {
    const len = object.byteLength / object.BYTES_PER_ELEMENT
    const s = join(Array.from(
      [ ...object ],
      item => inspect(item),
    ))
    return `${ getTag(object) }(${ len }) ${ isEmpty(s) ? '[]' : `[ ${ s } ]` }`
  }
  
  if (isObject(object)) {
    const formatKey = (key: string): string => isIdentifier(key) ? key : quote(escape(key))
    
    const n = getConstructorName(object) || '[Object: null prototype]'
    const s = join(Reflect.ownKeys(object).map(key => {
      const value = Reflect.get(object, key)
      return `${ isSymbol(key) ? String(key) : formatKey(key) }: ${ inspect(value) }`
    }))
    const c = isEmpty(s) ? '{}' : `{ ${ s } }`
    
    return n === 'Object' ? c : `${ n } ${ c }`
  }
  
  return String(object)
}
