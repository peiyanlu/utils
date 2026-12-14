import { Tool, useTool } from '@peiyanlu/test-tools'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import {
  getPackageInfo,
  isScopedPackageName,
  isValidPackageName,
  toValidPackageName,
  toValidProjectName,
} from '../src/index.ts'


const { tool } = useTool(Tool)


beforeEach(() => {
  tool.cleanup(true)
})

afterAll(() => {
  tool.cleanup()
})


describe('package name utils', () => {
  it('isValidPackageName', () => {
    expect(isValidPackageName('foo')).toBe(true)
    expect(isValidPackageName('@scope/foo')).toBe(true)
    expect(isValidPackageName('Foo Bar')).toBe(false)
    expect(isValidPackageName('scope/foo')).toBe(false)
    expect(isValidPackageName('@scopefoo')).toBe(false)
  })
  
  it('isScopedPackageName', () => {
    expect(isScopedPackageName('foo')).toBe(false)
    expect(isScopedPackageName('@scope/foo')).toBe(true)
    expect(isScopedPackageName('scope/foo')).toBe(false)
    expect(isScopedPackageName('@scopefoo')).toBe(false)
    expect(isScopedPackageName('Foo Bar')).toBe(false)
  })
  
  it('toValidPackageName', () => {
    expect(toValidPackageName('Foo Bar')).toBe('foo-bar')
    expect(toValidPackageName('_test')).toBe('test')
  })
  
  it('toValidProjectName', () => {
    expect(toValidProjectName('demo///')).toBe('demo')
    expect(toValidProjectName('demo/demo-1')).toBe('demo/demo-1')
    expect(toValidProjectName('<demo>/demo-2')).toBe('demo/demo-2')
    expect(toValidProjectName('"demo"/demo-3')).toBe('demo/demo-3')
    expect(toValidProjectName('demo\\|?*:"/demo-3')).toBe('demo/demo-3')
  })
})

it('getPackageInfo reads package metadata and resolved paths', async () => {
  const pkgDir = tool.resolve('pkg')
  await mkdir(pkgDir, { recursive: true })
  await writeFile(join(pkgDir, 'package.json'), JSON.stringify({
    name: '@scope/pkg',
    version: '1.2.3',
    private: true,
  }))
  
  expect(getPackageInfo('@scope/pkg', () => pkgDir)).toMatchObject({
    pkg: {
      name: '@scope/pkg',
      version: '1.2.3',
      private: true,
    },
    pkgDir,
    pkgPath: join(pkgDir, 'package.json'),
  })
})
