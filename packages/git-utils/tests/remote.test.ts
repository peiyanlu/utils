import { command } from '@peiyanlu/command-utils'
import { GitTool, useToolWithManager } from '@peiyanlu/test-tools'
import { afterAll, describe, expect, it } from 'vitest'
import {
  getRemoteList,
  getRemoteNames,
  getRemoteUrl,
  gitRemote,
  gitRemoteAdd,
  gitRemoteGetUrl,
  gitRemoteRemove,
  gitRemoteRename,
  gitRemoteSetHeadAuto,
  gitRemoteSetUrl,
  gitRemoteSync,
} from '../src/index.ts'


const { manager, tool, tempDir } = useToolWithManager(
  GitTool,
  [
    () => { // 1
      tool.initBare(remoteDir1)
      tool.initBare(remoteDir2)
      tool.init()
    },
    () => { // 2
      tool.addRemote('upstream', remoteDir2)
    },
  ],
  afterAll,
  {
    onTeardown: () => {
      tool.rmSync(remoteDir1)
      tool.rmSync(remoteDir2)
    },
    onAfterAll: () => {
      tool.rmSync(remoteDir1)
      tool.rmSync(remoteDir2)
    },
  },
)

const remoteDir1 = tool.resolve('..', 'git-utils-test-remote-origin.git')
const remoteDir2 = tool.resolve('..', 'git-utils-test-remote-upstream.git')

command.configure({
  cwd: tempDir,
})


describe('git remote integration', () => {
  it('gitRemote should execute remote command', async () => {
    await manager.prepare(1)
    
    await gitRemoteAdd('origin', remoteDir1)
    
    const result = await gitRemote([])
    expect(result).toBe('origin')
  })
  
  it('gitRemoteSync should execute remote command', async () => {
    await manager.prepare(1)
    
    await gitRemoteAdd('origin', remoteDir1)
    
    const result = gitRemoteSync([])
    expect(result).toBe('origin')
  })
  
  it('gitRemoteAdd should add remote', async () => {
    await manager.prepare(1)
    
    await gitRemoteAdd('origin', remoteDir1)
    
    expect(tool.remotes()).toBe('origin')
  })
  
  it('gitRemoteRename should rename remote', async () => {
    await manager.prepare(2)
    
    await gitRemoteRename('upstream', 'upstream-new')
    
    expect(tool.remotes()).toContain('upstream-new')
  })
  
  it('gitRemoteRemove should remove remote', async () => {
    await manager.prepare(2)
    
    await gitRemoteRemove('upstream')
    
    expect(tool.remotes()).toBe('')
  })
  
  it('gitRemoteSetHeadAuto should auto set `<remote>/HEAD` when remote-tracking exists', async () => {
    await manager.prepare(2)
    tool.commit('first commit')
    tool.push('upstream', 'master')
    
    expect(() => tool.revParse('--abbrev-ref', 'upstream/HEAD')).toThrow()
    
    await gitRemoteSetHeadAuto('upstream')
    
    expect(tool.revParse('--abbrev-ref', 'upstream/HEAD')).toBe('upstream/master')
  })
  
  it('gitRemoteSetHeadAuto should fail when remote-tracking does not exist', async () => {
    await manager.prepare(2)
    
    expect(() => tool.revParse('--abbrev-ref', 'upstream/HEAD')).toThrow()
    
    await gitRemoteSetHeadAuto('upstream')
    
    expect(() => tool.revParse('--abbrev-ref', 'upstream/HEAD')).toThrow()
  })
  
  it('getRemoteNames should return all remote names', async () => {
    await manager.prepare(1)
    
    tool.addRemote('origin', remoteDir1)
    tool.addRemote('upstream', remoteDir2)
    
    expect(await getRemoteNames()).toEqual([
      'origin',
      'upstream',
    ])
  })
  
  it('getRemoteUrl should return remote url', async () => {
    await manager.prepare(1)
    
    tool.addRemote('origin', remoteDir1)
    
    expect(await getRemoteUrl('origin')).toContain(remoteDir1)
  })
  
  it('getRemoteUrl should support custom remote', async () => {
    await manager.prepare(1)
    
    tool.addRemote('upstream', remoteDir2)
    
    expect(await getRemoteUrl('upstream'))
      .toContain(remoteDir2)
  })
  
  it('getRemoteList should return name and url', async () => {
    await manager.prepare(1)
    
    tool.addRemote('origin', remoteDir1)
    tool.addRemote('upstream', remoteDir2)
    
    expect(await getRemoteList()).toEqual([
      {
        name: 'origin',
        url: expect.stringContaining('remote-origin.git'),
      },
      {
        name: 'upstream',
        url: expect.stringContaining('remote-upstream.git'),
      },
    ])
  })
  
  it('getRemoteNames should return empty array when no remote exists', async () => {
    await manager.prepare(1)
    
    expect(await getRemoteNames()).toEqual([])
  })
  
  it('getRemoteList should return empty array when no remote exists', async () => {
    await manager.prepare(1)
    
    expect(await getRemoteList()).toEqual([])
  })
  
  it('gitRemoteSetUrl should get remote url', async () => {
    await manager.prepare(2)
    
    await gitRemoteSetUrl([ '--push', 'upstream', remoteDir1 ])
    
    expect(tool.exec('git remote get-url --push upstream')).toBe(remoteDir1)
  })
  
  it('gitRemoteGetUrl should set push remote url', async () => {
    await manager.prepare(2)
    
    const remote = await gitRemoteGetUrl([ 'upstream' ])
    
    expect(remote).toBe(remoteDir2)
  })
})
