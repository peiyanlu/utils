import { command } from '@peiyanlu/command-utils'
import { GitTool, useToolWithManager } from '@peiyanlu/test-tools'
import { afterAll, describe, expect, it } from 'vitest'
import {
  getLocalBranches,
  getRemoteBranches,
  gitBranch,
  gitBranchCurrent,
  gitBranchDelete,
  gitBranchDeleteForce,
  gitBranchMove,
  gitBranchMoveForce,
  gitBranchSetUpstreamTo,
} from '../src/index.ts'


const { manager, tool, tempDir } = useToolWithManager(
  GitTool,
  [
    () => { // 1
      tool.init()
      tool.writeFileSync('./package.json', '{"version": "1.0.0"}')
      tool.stage()
      tool.commit('feat: first commit')
    },
    () => { // 2
      tool.branch('feature')
      tool.checkout('feature')
    },
    () => { // 3
      tool.exec('git checkout --detach')
    },
    () => { // 4
      tool.branch('old-name')
      tool.checkout('old-name')
    },
    () => { // 5
      tool.branch('old-m-name')
      tool.checkout('old-m-name')
      
      tool.checkout('master')
      
      tool.branch('new-m-name')
      tool.checkout('new-m-name')
      
      tool.checkout('old-m-name')
    },
    () => { // 6
      tool.branch('feature1')
      tool.checkout('feature1')
      
      tool.checkout('master')
      
      tool.merge('feature1')
    },
    () => { // 7
      tool.branch('feature2')
      tool.checkout('feature2')
      
      tool.writeFileSync('./test.txt', 'hello')
      tool.stage()
      tool.commit('feat: test')
      tool.checkout('master')
    },
  ],
  afterAll,
)

command.configure({
  cwd: tempDir,
})


describe('git branch integration', () => {
  it('gitBranch should create a new branch', async () => {
    await manager.prepare(1)
    
    const branch = 'only-create-branch'
    await gitBranch([ branch ])
    
    const branches = tool.branches()
    expect(branches).toContain(branch)
  })
  
  it('gitBranchCurrent should return current branch', async () => {
    await manager.prepare(2)
    
    await expect(gitBranchCurrent()).resolves.toBe('feature')
  })
  
  it('gitBranchCurrent should throw on detached HEAD', async () => {
    await manager.prepare(3)
    
    await expect(gitBranchCurrent()).rejects.toThrow('Detached HEAD')
  })
  
  it('moveBranch should rename branch', async () => {
    await manager.prepare(4)
    
    await gitBranchMove('old-name', 'new-name')
    
    const branches = tool.branches()
    
    expect(branches).toContain('new-name')
    expect(branches).not.toContain('old-name')
  })
  
  it('moveBranchForce should overwrite existing branch', async () => {
    await manager.prepare(5)
    
    await gitBranchMoveForce('old-name', 'new-name')
    
    const branches = tool.branches()
    
    expect(branches).toContain('new-name')
    expect(branches).not.toContain('old-name')
  })
  
  it('deleteBranch should delete merged branch', async () => {
    await manager.prepare(6)
    
    const branch = 'feature1'
    await gitBranchDelete(branch)
    
    const branches = tool.branches()
    
    expect(branches).not.toContain(branch)
  })
  
  it('deleteBranchForce should delete unmerged branch', async () => {
    await manager.prepare(7)
    
    const branch = 'feature2'
    await gitBranchDeleteForce(branch)
    
    const branches = tool.branches()
    
    expect(branches).not.toContain(branch)
  })
  
  it('gitBranchSetUpstreamTo should set the upstream branch', async () => {
    await manager.prepare(2)
    
    const remote = tool.resolve('..', 'git-utils-remote-track.git')
    
    tool.initBare(remote)
    tool.addRemote('origin', remote)
    tool.push('origin', 'feature')
    tool.fetch('origin')
    
    expect(() => tool.upstream('feature')).toThrow()
    
    await gitBranchSetUpstreamTo('origin/feature', 'feature')
    
    expect(tool.upstream('feature')).toBe('origin/feature')
    
    tool.rmSync(remote)
  })
  
  it('getLocalBranches should return all branch names', async () => {
    await manager.prepare(2)
    
    expect(await getLocalBranches()).toEqual([
      'feature',
      'master',
    ])
  })
  
  it('getRemoteBranches should return all remote branch names', async () => {
    await manager.prepare(2)
    
    const remote = tool.resolve('..', 'git-utils-remote-branch.git')
    
    tool.initBare(remote)
    tool.addRemote('origin', remote)
    tool.push('--set-upstream', 'origin', 'master')
    tool.push('--set-upstream', 'origin', 'feature')
    
    expect(await getRemoteBranches()).toEqual([
      'origin/feature',
      'origin/master',
    ])
    
    tool.rmSync(remote)
  })
})
