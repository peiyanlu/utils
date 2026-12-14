import { command } from '@peiyanlu/command-utils'
import { GitTool, useToolWithManager } from '@peiyanlu/test-tools'
import { afterAll, describe, expect, it } from 'vitest'
import { gitRevertCommit } from '../src/index.ts'


const { manager, tool, tempDir } = useToolWithManager(
  GitTool,
  [
    () => { // 1
      tool.init()
      tool.writeFileSync('a.txt', '1')
      tool.stage()
      tool.commit('feat: first commit')
    },
    () => { // 2
      tool.writeFileSync('b.txt', '2')
      tool.stage()
      tool.commit('feat: second commit')
    },
  ],
  afterAll,
)

command.configure({
  cwd: tempDir,
})


describe('git undo.revert integration', () => {
  it('gitRevertCommit should create revert commit', async () => {
    await manager.prepare(2)
    
    const head = tool.headHash()
    await gitRevertCommit(head)
    
    expect(tool.commitCount()).toBe('3')
    
    expect(tool.logOne()).toContain('Revert')
  })
})
