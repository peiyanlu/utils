import { command } from '@peiyanlu/command-utils'
import { GitTool, useToolWithManager } from '@peiyanlu/test-tools'
import { afterAll, describe, expect, it } from 'vitest'
import { gitCheckoutBranch, gitCheckoutBranchForce, gitCheckoutBranchOrphan } from '../src/index.ts'


const { manager, tool, tempDir } = useToolWithManager(
  GitTool,
  [
    () => { // 1
      tool.init()
      tool.writeFileSync('./package.json', '{"version": "1.0.0"}')
      tool.stage()
      tool.commit('feat: first commit')
    },
    () => { // 2 feature
      tool.checkout('master')
      tool.branch('feature')
      tool.checkout('feature')
      tool.writeFileSync('./a.txt', 'hello')
      tool.stage()
      tool.commit('feat(feature): add a.txt')
      tool.checkout('master')
    },
    () => { // 3
      tool.checkout('master')
      tool.writeFileSync('./b.txt', 'world')
      tool.stage()
      tool.commit('feat: second commit')
      tool.tag('v1.0.0')
    },
    () => { // 4 feature2
      tool.checkout('master')
      tool.branch('feature2')
      tool.checkout('feature2')
      tool.writeFileSync('./a.txt', 'hello')
      tool.stage()
      tool.commit('feat(feature2): add a.txt')
      tool.checkout('master')
    },
    () => { // 5
      tool.checkout('master')
      tool.writeFileSync('./c.txt', '!')
      tool.stage()
      tool.commit('feat: third commit')
    },
    () => { // 6
      tool.commit('feat: fourth commit')
    },
  ],
  afterAll,
)

command.configure({
  cwd: tempDir,
})


describe('git checkout integration', () => {
  it('checkoutBranch should create and switch to new branch', async () => {
    await manager.prepare(1)
    
    const branch: string = 'checkou-b-branch'
    await gitCheckoutBranch(branch)
    expect(tool.currentBranch()).toBe(branch)
  })
  
  it('checkoutBranch should switch to existing branch when creation fails', async () => {
    await manager.prepare(2)
    
    const branch: string = 'feature'
    
    tool.checkout(branch)
    const featureHead = tool.headHash()
    tool.checkout('master')
    const masterHead = tool.headHash()
    
    await gitCheckoutBranch(branch)
    expect(tool.currentBranch()).toBe(branch)
    
    const currentHead = tool.headHash()
    expect(currentHead).toBe(featureHead)
    expect(currentHead).not.toBe(masterHead)
  })
  
  it('checkoutBranch should create branch from specified startpoint', async () => {
    await manager.prepare(3)
    
    const branch: string = 'checkout-b-branch-startpoint'
    const startpoint: string = 'v1.0.0'
    await gitCheckoutBranch(branch, startpoint)
    expect(tool.currentBranch()).toBe(branch)
    expect(tool.headHash())
      .toBe(tool.revParse(startpoint))
  })
  
  it('checkoutBranchForce should create and switch to new branch', async () => {
    await manager.prepare(2)
    
    await gitCheckoutBranchForce('feature')
    expect(tool.currentBranch()).toBe('feature')
  })
  
  it('checkoutBranchForce should reset existing branch to current HEAD', async () => {
    await manager.prepare(5)
    
    const branch: string = 'feature2'
    
    tool.checkout(branch)
    const featureHead = tool.headHash()
    tool.checkout('master')
    const masterHead = tool.headHash()
    
    await gitCheckoutBranchForce(branch)
    expect(tool.currentBranch()).toBe(branch)
    
    const currentHead = tool.headHash()
    expect(currentHead).toBe(masterHead)
    expect(currentHead).not.toBe(featureHead)
  })
  
  it('checkoutBranchForce should create branch from specified startpoint', async () => {
    await manager.prepare(3)
    
    const branch: string = 'checkout-B-branch-startpoint'
    const startpoint: string = 'v1.0.0'
    await gitCheckoutBranchForce(branch, startpoint)
    expect(tool.currentBranch()).toBe(branch)
    expect(tool.headHash())
      .toBe(tool.revParse(startpoint))
  })
  
  it('gitCheckoutBranchOrphan should create an orphan branch', async () => {
    await manager.prepare(1)
    
    const branch = 'branch-orphan'
    await gitCheckoutBranchOrphan(branch)
    
    expect(tool.currentBranch()).toBe(branch)
    expect(() => tool.revParse(branch)).toThrow()
    
    const status = tool.status()
    expect(status).not.toBe('')
    status
      .split('\n')
      .filter(Boolean)
      .forEach(line => {
        expect(line.startsWith('A ')).toBe(true)
      })
  })
  
  it('gitCheckoutBranchOrphan should create branch from specified startpoint', async () => {
    await manager.prepare(3)
    
    const branch: string = 'checkout-orphan-branch-startpoint'
    const startpoint: string = 'v1.0.0'
    await gitCheckoutBranchOrphan(branch, startpoint)
    
    expect(tool.currentBranch()).toBe(branch)
    expect(() => tool.revParse(branch)).toThrow()
    
    const status = tool.status()
    expect(status).not.toBe('')
    status
      .split('\n')
      .filter(Boolean)
      .forEach(line => {
        expect(line.startsWith('A ')).toBe(true)
      })
  })
})
