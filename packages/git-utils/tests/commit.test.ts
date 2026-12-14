import { command } from '@peiyanlu/command-utils'
import { GitTool, useToolWithManager } from '@peiyanlu/test-tools'
import { afterAll, describe, expect, it } from 'vitest'
import {
  gitCommit,
  gitCommitAllowEmpty,
  gitCommitAmend,
  gitCommitAmendNoEdit,
  gitCommitMessage,
} from '../src/index.ts'


const { manager, tool, tempDir } = useToolWithManager(
  GitTool,
  [
    () => { // 1
      tool.init()
      tool.writeFileSync('./package.json', '{"version": "1.0.0"}')
      tool.stage()
    },
    () => { // 2
      tool.checkout('--orphan', `commit-${ Math.random().toString(32).slice(2) }`)
      tool.writeFileSync('./a.txt', 'hello')
      tool.stage()
    },
    () => { // 3
      tool.checkout('--orphan', `commit-${ Math.random().toString(32).slice(2) }`)
      tool.commit('feat: before empty commit')
    },
  ],
  afterAll,
)

command.configure({
  cwd: tempDir,
})


describe('git commit integration', () => {
  it('gitCommit should execute commit command', async () => {
    await manager.prepare(1)
    
    await gitCommit([ '--message', 'feat: first commit' ])
    
    expect(tool.logOne()).toBe('feat: first commit')
  })
  
  it('gitCommitMessage should create commit with message', async () => {
    await manager.prepare(2)
    
    await gitCommitMessage('feat: commit message')
    
    expect(tool.logOne()).toBe('feat: commit message')
  })
  
  it('gitCommitAmend should replace previous commit message', async () => {
    await manager.prepare(1)
    
    await gitCommitMessage('feat: commit for amend first')
    await gitCommitAmend('feat: commit amended')
    
    expect(tool.logOne()).toBe('feat: commit amended')
    expect(tool.commitCount()).toBe('1')
  })
  
  it('gitCommitAmendNoEdit should preserve commit message', async () => {
    await manager.prepare(2)
    
    await gitCommitMessage('feat: commit for amend with no-edit')
    
    tool.writeFileSync('./c.txt', 'updated')
    tool.stage()
    
    await gitCommitAmendNoEdit()
    
    expect(tool.logOne()).toBe('feat: commit for amend with no-edit')
    
    expect(tool.commitCount()).toBe('1')
    expect(tool.exec('git show HEAD:c.txt')).toBe('updated')
  })
  
  it('gitCommitAllowEmpty should create empty commit', async () => {
    await manager.prepare(3)
    
    await gitCommitAllowEmpty('chore: empty commit')
    
    expect(tool.logOne()).toBe('chore: empty commit')
    expect(tool.commitCount()).toBe('2')
  })
  
  it('gitCommit should support additional args', async () => {
    await manager.prepare(1)
    
    await gitCommit([ '--message', 'chore: commit signed', '--no-gpg-sign' ])
    
    expect(tool.logOne()).toBe('chore: commit signed')
  })
})
