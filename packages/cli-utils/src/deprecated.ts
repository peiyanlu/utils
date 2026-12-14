/* v8 ignore file -- @preserve */

/** @deprecated Use parsePackageManagerUserAgent instead. */
export const pkgFromUserAgent = (userAgent?: string): { name: string; version: string; } | undefined => {
  if (!userAgent) return undefined
  const [ pkgSpec ] = userAgent.split(' ')
  const [ name, version ] = pkgSpec.split('/')
  return { name, version }
}
