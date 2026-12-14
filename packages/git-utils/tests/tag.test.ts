import { command, spawnAsync } from '@peiyanlu/command-utils'
import { GitTool, useToolWithManager } from '@peiyanlu/test-tools'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import {
  getLatestTag,
  getLocalTags,
  getPreviousTag,
  getRemoteTags,
  gitTag,
  gitTagAnnotated,
  gitTagDelete,
  gitTagDeleteSync,
  gitTagLightweight,
  gitTagSigned,
  gitTagSync,
} from '../src/index.ts'


const configureGPGSigningWithSSH = async (dir: string, userinfo?: { name?: string; email?: string }) => {
  const { name = 'GPG-SSH-User', email = 'gpg-user@example.com' } = userinfo ?? {}
  const format = 'ssh'
  
  const keyDir = join(dir, '.gpg-ssh')
  await mkdir(keyDir, { recursive: true })
  
  const privateKeyFile = join(keyDir, 'id_ed25519')
  const allowedSignersFile = join(keyDir, 'allowed_signers')
  
  await spawnAsync(
    'ssh-keygen',
    [ '-q', ...[ '-t', 'ed25519' ], ...[ '-N', '' ], ...[ '-C', `${ name } ${ email }` ], ...[ '-f', privateKeyFile ] ],
    { error: 'throw' },
  )
  
  const publicKey = await readFile(`${ privateKeyFile }.pub`, 'utf-8')
  await writeFile(allowedSignersFile, `${ email } ${ publicKey }`, 'utf-8')
  
  return {
    'user.name': name,
    'user.email': email,
    'user.signingkey': privateKeyFile,
    'gpg.format': format,
    'gpg.ssh.allowedSignersFile': allowedSignersFile,
  }
}

const { manager, tool, tempDir } = useToolWithManager(
  GitTool,
  [
    () => { // 1
      tool.init()
      tool.initBare(remoteDir)
      tool.addRemote('origin', remoteDir)
      
      tool.writeFileSync('./package.json', '{"version": "1.0.0"}')
      tool.stage()
      tool.commit('feat: first commit')
    },
    async () => {
      const config = await configureGPGSigningWithSSH(tempDir)
      Object.entries(config).forEach(([ key, value ]) => {
        tool.config(key, value)
      })
    },
  ],
  afterAll,
  {
    onTeardown: () => {
      tool.rmSync(remoteDir)
    },
    onAfterAll: () => {
      tool.rmSync(remoteDir)
    },
  },
)

const remoteDir = tool.resolve('..', 'git-utils-test-tag-remote.git')

command.configure({
  cwd: tempDir,
})


describe('git tag integration', () => {
  it('gitTag should create lightweight tag', async () => {
    await manager.prepare(1)
    
    await gitTag([ 'v1.0.0' ])
    
    expect(tool.tags()).toBe('v1.0.0')
  })
  
  it('gitTagSync should create lightweight tag', async () => {
    await manager.prepare(1)
    
    gitTagSync([ 'v1.0.0' ])
    
    expect(tool.tags()).toBe('v1.0.0')
  })
  
  it('gitTagDelete should delete local tag', async () => {
    await manager.prepare(1)
    tool.tag('v1.0.0')
    
    await gitTagDelete('v1.0.0')
    
    expect(tool.tags()).toBe('')
  })
  
  it('gitTagDeleteSync should delete local tag', async () => {
    await manager.prepare(1)
    tool.tag('v1.0.0')
    
    gitTagDeleteSync('v1.0.0')
    
    expect(tool.tags()).toBe('')
  })
  
  it('gitTagLightweight should create lightweight tag', async () => {
    await manager.prepare(1)
    
    await gitTagLightweight('v1.0.0')
    
    expect(tool.tags()).toBe('v1.0.0')
    expect(tool.exec('git cat-file -t refs/tags/v1.0.0')).toBe('commit')
  })
  
  it('gitTagAnnotated should create annotated tag', async () => {
    await manager.prepare(1)
    
    const tag = 'v1.0.0', message = 'release'
    await gitTagAnnotated(tag, message)
    
    expect(tool.tags()).toBe(tag)
    expect(tool.exec(`git cat-file -t refs/tags/${ tag }`)).toBe('tag')
    expect(tool.exec(`git tag -n99 ${ tag }`)).toContain(message)
  })
  
  it('gitTagSigned should create signed tag', async () => {
    await manager.prepare(2)
    
    const tag = 'v2.0.0', message = 'signed release tag'
    await gitTagSigned(tag, message)
    
    expect(tool.tags()).toContain(tag)
    expect(tool.exec(`git cat-file -t refs/tags/${ tag }`)).toBe('tag')
    expect(tool.exec(`git tag -n99 ${ tag }`)).toContain(message)
    expect(tool.exec(`git cat-file -p refs/tags/${ tag }`)).toContain('-----BEGIN SSH SIGNATURE-----')
    expect(tool.exec(`git verify-tag -v ${ tag }`)).toContain(message)
  })
  
  describe('getLocalTags', () => {
    it('should return empty array', async () => {
      await manager.prepare(1)
      
      expect(await getLocalTags()).toEqual([])
    })
    
    it('should return tags sorted by version', async () => {
      await manager.prepare(1)
      
      tool.tag('v1.0.0')
      tool.tag('v1.1.0')
      tool.tag('v2.0.0')
      tool.tag('v1.0.0-beta.1')
      
      expect(await getLocalTags('*', '*beta*')).toEqual([
        'v2.0.0',
        'v1.1.0',
        'v1.0.0',
      ])
    })
    
    it('should support match', async () => {
      await manager.prepare(1)
      
      tool.tag('v1.0.0')
      tool.tag('test-1')
      
      expect(await getLocalTags('v*')).toEqual([
        'v1.0.0',
      ])
    })
    
    it('should support exclude', async () => {
      await manager.prepare(1)
      
      tool.tag('v1.0.0')
      tool.tag('v1.0.0-beta.1')
      
      expect(await getLocalTags('*', '*-beta.*')).toEqual([
        'v1.0.0',
      ])
    })
    
    it('should support count', async () => {
      await manager.prepare(1)
      
      tool.tag('v1')
      tool.tag('v2')
      tool.tag('v3')
      
      expect(await getLocalTags('*', '*-beta.*', '-v:refname', 2)).toEqual([
        'v3',
        'v2',
      ])
    })
  })
  
  describe('getRemoteTags', () => {
    it('should return empty array when remote has no tags', async () => {
      await manager.prepare(1)
      
      expect(await getRemoteTags()).toEqual([])
    })
    
    it('should return remote tags sorted by version', async () => {
      await manager.prepare(1)
      
      tool.tag('v1.0.0')
      tool.tag('v2.0.0')
      
      expect(await getRemoteTags()).toEqual([])
      
      tool.push('origin', 'v1.0.0')
      tool.push('origin', 'v2.0.0')
      
      expect(await getRemoteTags()).toEqual([
        'v2.0.0',
        'v1.0.0',
      ])
    })
  })
  
  describe('getLatestTag', () => {
    it('should return latest tag', async () => {
      await manager.prepare(1)
      
      tool.tag('v1.0.0')
      tool.tag('v2.0.0')
      
      expect(await getLatestTag()).toBe('v2.0.0')
    })
    
    it('should ignore beta tags', async () => {
      await manager.prepare(1)
      
      tool.tag('v1.0.0')
      tool.tag('v2.0.0-beta.1')
      
      expect(await getLatestTag()).toBe('v1.0.0')
    })
    
    it('should return undefined when no tag exists', async () => {
      await manager.prepare(1)
      
      expect(await getLatestTag()).toBeUndefined()
    })
  })
  
  describe('getPreviousTag', () => {
    it('should return previous tag', async () => {
      await manager.prepare(1)
      
      tool.tag('v1.0.0')
      tool.tag('v2.0.0')
      tool.tag('v3.0.0')
      
      expect(await getPreviousTag('v3.0.0')).toBe('v2.0.0')
      expect(await getPreviousTag('v2.0.0')).toBe('v1.0.0')
      expect(await getPreviousTag('v1.0.0')).toBe(undefined)
    })
    
    it('should return undefined for oldest tag', async () => {
      await manager.prepare(1)
      
      tool.tag('v1.0.0')
      
      expect(await getPreviousTag('v1.0.0')).toBeUndefined()
    })
  })
})
