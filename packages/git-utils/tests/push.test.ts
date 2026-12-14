import { command } from '@peiyanlu/command-utils'
import { GitTool, useToolWithManager } from '@peiyanlu/test-tools'
import { afterAll, describe, expect, it } from 'vitest'
import { gitPush, gitPushBranch, gitPushDeleteRef, gitPushTag, gitTag } from '../src/index.ts'


const { manager, tool, tempDir } = useToolWithManager(
  GitTool,
  [
    () => { // 1
      tool.initBare(remoteDir)
      tool.init()
      tool.addRemote('origin', remoteDir)
      
      tool.writeFileSync('./package.json', '{"version": "1.0.0"}')
      tool.stage()
      tool.commit('feat: first commit')
    },
    () => { // 2
      tool.branch('feature')
      tool.checkout('feature')
      tool.writeFileSync('./a.txt', '{"version": "1.0.0"}')
      tool.stage()
      tool.commit('feat: feature commit')
    },
    () => { // 3
      tool.checkout('master')
    },
    () => { // 4
      tool.branch('to-delete')
      tool.checkout('to-delete')
      tool.writeFileSync('./a.txt', '{"version": "1.0.0"}')
      tool.stage()
      tool.commit('feat: to-delete commit')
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

const remoteDir = tool.resolve('..', 'git-utils-test-push-remote.git')

command.configure({
  cwd: tempDir,
})


describe('git push integration', () => {
  it('gitPush should push branch to remote', async () => {
    await manager.prepare(1)
    
    await gitPush([ 'origin', 'master' ])
    
    expect(tool.hasRemoteBranch('origin', 'master'))
  })
  
  it('pushBranch should push and set upstream', async () => {
    await manager.prepare(2)
    
    expect(() => tool.upstream()).toThrow()
    
    await gitPushBranch('origin', 'feature')
    
    expect(tool.hasRemoteBranch('origin', 'feature'))
    expect(tool.upstream()).toBe('origin/feature')
  })
  
  it('pushBranch should push and exists upstream', async () => {
    await manager.prepare(2)
    
    tool.push('--set-upstream', 'origin', 'feature')
    tool.commit('feat: exists upstream')
    
    expect(tool.upstream()).toBe('origin/feature')
    
    await gitPushBranch('origin', 'feature')
    
    expect(tool.hasRemoteBranch('origin', 'feature'))
    expect(tool.upstream()).toBe('origin/feature')
  })
  
  it('pushTag should push tag to remote', async () => {
    await manager.prepare(3)
    
    await gitTag([ 'v1.0.0' ])
    await gitPushTag('origin', 'v1.0.0')
    
    expect(tool.hasRemoteTag('origin', 'v1.0.0'))
  })
  
  it('deleteRemote should delete remote branch', async () => {
    await manager.prepare(4)
    
    await gitPush([ 'origin', 'to-delete' ])
    await gitPushDeleteRef('origin', 'to-delete')
    
    expect(tool.hasRemoteBranch('origin', 'to-delete'))
  })
})
