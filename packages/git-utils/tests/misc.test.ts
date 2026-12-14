import { command } from '@peiyanlu/command-utils'
import { GitTool, useTool, useToolWithManager } from '@peiyanlu/test-tools'
import { afterAll, describe, expect, it } from 'vitest'
import {
  coloredStatus,
  countCommitsSince,
  createUnbornBranch,
  fetchAllPrune,
  getDefaultBranch,
  getFullHash,
  getLogSince,
  getShortHash,
  getShortStatus,
  gitDeleteHeadRef,
  gitSetHeadBranch,
  hasUpstream,
  initBareRepo,
  initRepo,
  isGitBareRepo,
  isGitRepo,
  isRemoteName,
  isWorkingTreeClean,
  resolveChangelogRange,
} from '../src/index.ts'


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
    () => { // 2
      tool.push('origin', 'master')
    },
    () => { // 3
      tool.branch('--set-upstream-to', 'origin/master')
    },
    () => { // 4
      tool.branch('feature')
      tool.checkout('feature')
      tool.push('--set-upstream', 'origin', 'feature')
      tool.checkout('master')
    },
    () => { // 5
      tool.clone(remoteDir, cloneDir)
    },
  ],
  afterAll,
  {
    onTeardown: () => {
      tool.rmSync(remoteDir)
      
      if (tool.existsSync(cloneDir)) {
        tool.rmSync(cloneDir)
      }
    },
    onAfterAll: () => {
      tool.rmSync(remoteDir)
      
      if (tool.existsSync(cloneDir)) {
        tool.rmSync(cloneDir)
      }
    },
  },
)

const remoteDir = tool.resolve('..', 'git-utils-test-misc-remote.git')
const cloneDir = tool.resolve('..', 'git-utils-test-misc-clone')

command.configure({
  cwd: tempDir,
})


describe('git misc integration', () => {
  describe('repository', () => {
    it('isGitRepo should return false for normal directory', async () => {
      await manager.prepare(1)
      
      expect(await isGitRepo('C:/TEMP-NORMAL')).toBe(false)
    })
    
    it('isGitRepo should return true for git repository', async () => {
      await manager.prepare(1)
      
      tool.mkdirSync('a/b')
      tool.writeFileSync('a/b/a.txt', 'aaa')
      
      expect(await isGitRepo(tempDir)).toBe(true)
      expect(await isGitRepo(`${ tempDir }/a`)).toBe(true)
    })
    
    it('isGitBareRepo should return false for normal directory', async () => {
      await manager.prepare(1)
      
      expect(await isGitBareRepo(tempDir)).toBe(false)
    })
    
    it('isGitBareRepo should return true for bare git repository', async () => {
      await manager.prepare(1)
      
      expect(await isGitBareRepo(remoteDir)).toBe(true)
    })
  })
  
  describe('upstream', () => {
    it('should return false when the current branch has no upstream', async () => {
      await manager.prepare(2)
      
      expect(await hasUpstream()).toBe(false)
    })
    
    it('should return true when the current branch has an upstream', async () => {
      await manager.prepare(3)
      
      expect(await hasUpstream('master')).toBe(true)
      expect(await hasUpstream('master')).toBe(await hasUpstream())
      expect(await hasUpstream()).toBe(true)
    })
  })
  
  describe('hash', () => {
    it('getFullHash should resolve HEAD to full hash', async () => {
      await manager.prepare(1)
      
      const hash = await getFullHash('HEAD')
      
      expect(hash).toMatch(/^[0-9a-f]{40}$/)
    })
    
    it('getShortHash should resolve HEAD to short hash', async () => {
      await manager.prepare(1)
      
      const hash = await getShortHash('HEAD')
      
      expect(hash).toMatch(/^[0-9a-f]{7,}$/)
      expect(hash!.length).toBeLessThan(40)
    })
    
    it('getShortHash should shorten a full hash', async () => {
      await manager.prepare(1)
      
      const full = await getFullHash('HEAD')
      const short = await getShortHash(full!)
      
      expect(full).toMatch(/^[0-9a-f]{40}$/)
      expect(short).toMatch(/^[0-9a-f]{7,}$/)
      expect(full!.startsWith(short!)).toBe(true)
    })
    
    it('getFullHash should expand a short hash', async () => {
      await manager.prepare(1)
      
      const full = await getFullHash('HEAD')
      const short = await getShortHash('HEAD')
      const expanded = await getFullHash(short!)
      
      expect(expanded).toBe(full)
    })
  })
  
  describe('fetch', () => {
    it('fetchAllPrune should execute successfully', async () => {
      await manager.prepare(3)
      
      await expect(fetchAllPrune()).resolves.toBeUndefined()
    })
    
    it('should remove stale remote-tracking refs via prune after remote deletion', async () => {
      await manager.prepare(5)
      
      tool.fetch('origin')
      
      expect(tool.hasRemoteTrackingBranch('origin', 'feature')).toBe(true)
      expect(tool.hasRemoteTrackingBranch('origin', 'master')).toBe(true)
      
      tool.push('--delete', 'origin', 'feature')
      
      await command.run(
        { cwd: cloneDir },
        () => fetchAllPrune(),
      )
      
      expect(tool.hasRemoteTrackingBranch('origin', 'feature')).toBe(false)
      expect(tool.hasRemoteTrackingBranch('origin', 'master')).toBe(true)
    })
  })
  
  describe('getShortStatus', () => {
    it('should return empty string for clean working tree', async () => {
      await manager.prepare(1)
      
      expect(await getShortStatus()).toBe('')
    })
    
    it('should return modified tracked file', async () => {
      await manager.prepare(1)
      
      tool.writeFileSync('package.json', '{"version":"2.0.0"}')
      
      expect(await getShortStatus()).toBe(' M package.json')
    })
    
    it('should return staged file', async () => {
      await manager.prepare(1)
      
      tool.writeFileSync('package.json', '{"version":"2.0.0"}')
      tool.stage('package.json')
      
      expect(await getShortStatus()).toBe('M  package.json')
    })
    
    it('should ignore untracked files', async () => {
      await manager.prepare(1)
      
      tool.writeFileSync('new.txt', 'hello')
      
      expect(await getShortStatus()).toBe('?? new.txt')
    })
    
    it('should return both staged and unstaged status', async () => {
      await manager.prepare(1)
      
      tool.writeFileSync('package.json', '{"version":"2.0.0"}')
      tool.stage('package.json')
      tool.writeFileSync('package.json', '{"version":"3.0.0"}')
      
      expect(await getShortStatus()).toBe('MM package.json')
    })
  })
  
  it('coloredStatus()', async () => {
    await manager.prepare(1)
    
    tool.writeFileSync('package.json', '{"version":"2.0.0"}')
    tool.writeFileSync('a.txt', '1')
    tool.writeFileSync('c.txt', '2')
    tool.stage()
    tool.writeFileSync('b.txt', '2')
    tool.rmSync('c.txt')
    
    const changeset = coloredStatus((await getShortStatus())!).split('\n')
    expect(changeset).toEqual([
      '\x1B[32mA\x1B[39m  \x1B[2ma.txt\x1B[22m',
      '\x1B[32mA\x1B[39m\x1B[31mD\x1B[39m \x1B[2mc.txt\x1B[22m',
      '\x1B[33mM\x1B[39m  \x1B[2mpackage.json\x1B[22m',
      '\x1B[34m?\x1B[39m\x1B[34m?\x1B[39m \x1B[2mb.txt\x1B[22m',
    ])
  })
  
  it('resolveChangelogRange', async () => {
    await manager.prepare(1)
    
    expect(await resolveChangelogRange()).toMatchObject({ from: '', to: 'HEAD' })
    
    tool.tag('v1.0.0')
    
    expect(await resolveChangelogRange()).toMatchObject({ from: 'v1.0.0', to: 'HEAD' })
    
    tool.commit('feta: second commit')
    tool.tag('v2.0.0')
    
    tool.commit('feta: third commit')
    tool.tag('v3.0.0')
    
    expect(await resolveChangelogRange(false)).toMatchObject({ from: 'v2.0.0', to: 'v3.0.0^1' })
  })
  
  it('isWorkingTreeClean', async () => {
    await manager.prepare(1)
    
    tool.writeFileSync('a.txt', '1')
    
    expect(await isWorkingTreeClean()).toBe(false)
    
    tool.stage()
    
    expect(await isWorkingTreeClean()).toBe(false)
  })
  
  it('countCommitsSince', async () => {
    await manager.prepare(1)
    
    tool.tag('v1.0.0')
    
    expect(await countCommitsSince('v1.0.0')).toBe(0)
    expect(await countCommitsSince()).toBe(1)
    
    tool.commit('feta: second commit')
    tool.tag('v2.0.0')
    
    expect(await countCommitsSince('v1.0.0')).toBe(1)
    expect(await countCommitsSince()).toBe(2)
    expect(await countCommitsSince('v3.0.0')).toBe(0)
  })
  
  it('should isRemoteName', async () => {
    await manager.prepare(4)
    
    expect(await isRemoteName('master')).toBe(false)
    expect(await isRemoteName('origin/master')).toBe(true)
    expect(await isRemoteName('feature')).toBe(false)
    expect(await isRemoteName('origin/feature')).toBe(true)
  })
  
  it('getLogSince', async () => {
    await manager.prepare(1)
    
    const log = await getLogSince('', 'HEAD', '.')
    expect(log?.split('\n').length).toBe(1)
    
    const head = tool.headHash()
    tool.commit('feta: second commit')
    
    tool.mkdirSync('a')
    tool.writeFileSync('a/a.txt', '1')
    tool.stage()
    tool.commit('feta: third commit')
    
    const logFrom = await getLogSince(head)
    expect(logFrom?.split('\n').length).toBe(2)
    
    const logScope = await getLogSince('', 'HEAD', 'a/')
    expect(logScope?.split('\n').length).toBe(1)
    
    const logNoScope = await getLogSince('', 'HEAD')
    expect(logNoScope?.split('\n').length).toBe(3)
  })
  
  describe('initRepo', () => {
    it('should initialize repository', async () => {
      const { tool, tempDir } = useTool(GitTool)
      
      await command.run(
        { cwd: tempDir },
        () => initRepo(),
      )
      
      expect(tool.currentBranch()).toBe('master')
      
      tool.cleanup()
    })
    
    it('should support custom branch', async () => {
      const { tool, tempDir } = useTool(GitTool)
      
      await command.run(
        { cwd: tempDir },
        () => initRepo('main'),
      )
      
      expect(tool.currentBranch()).toBe('main')
      
      tool.cleanup()
    })
  })
  
  describe('initBareRepo', () => {
    it('should create bare repository', async () => {
      const { tool, tempDir } = useTool(GitTool)
      const remote = tool.resolve('..', 'bare-remote-init.git')
      
      await command.run(
        { cwd: tempDir },
        () => initBareRepo(remote),
      )
      
      const result = tool.exec(`git -C ${ remote } rev-parse --is-bare-repository`)
      expect(result).toBe('true')
      
      tool.cleanup()
      tool.rmSync(remote)
    })
    
    it('should support custom branch', async () => {
      const { tool, tempDir } = useTool(GitTool)
      const remote = tool.resolve('..', 'bare-remote-init-custom.git')
      
      await command.run(
        { cwd: tempDir },
        () => initBareRepo(remote, 'main'),
      )
      
      const result = tool.exec(`git -C ${ remote } rev-parse --is-bare-repository`)
      expect(result).toBe('true')
      
      tool.cleanup()
      
      const clone = useTool(GitTool)
      clone.tool.clone(remote, clone.tempDir)
      expect(clone.tool.currentBranch()).toBe('main')
      
      clone.tool.cleanup()
      tool.rmSync(remote)
    })
  })
  
  it('gitSetHeadBranch', async () => {
    await manager.prepare(1)
    
    await gitSetHeadBranch('feature')
    
    expect(tool.headRef()).toBe('refs/heads/feature')
  })
  
  it('gitDeleteHeadRef', async () => {
    await manager.prepare(1)
    
    expect(tool.commitCount()).toBe('1')
    
    await gitDeleteHeadRef()
    
    expect(() => tool.commitCount()).toThrow()
  })
  
  describe('createUnbornBranch', () => {
    it('should create unborn branch', async () => {
      await manager.prepare(1)
      
      tool.branch('feature-a')
      
      await createUnbornBranch('feature-a')
      
      expect(tool.headRef()).toBe('refs/heads/feature-a')
      
      expect(() => tool.commitCount()).toThrow()
    })
    
    it('should stage existing index as additions', async () => {
      await manager.prepare(1)
      
      await createUnbornBranch('dev')
      
      expect(tool.status()).toBe('A  package.json')
      
      expect(() => tool.headHash()).toThrow()
      expect(() => tool.commitCount()).toThrow()
    })
  })
  
  it('getDefaultBranch should return the specified remote default branch', async () => {
    await manager.prepare(2)
    
    expect(await getDefaultBranch('origin')).toBe('master')
  })
})
