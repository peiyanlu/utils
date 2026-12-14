import { describe, expect, it, vi } from 'vitest'
import { retry, sleep } from '../../src/index.ts'


it('sleep', async () => {
  vi.useFakeTimers()
  
  const fn = vi.fn()
  
  const task = async () => {
    await sleep(500)
    fn(1)
    
    await sleep(1000)
    fn(2)
  }
  
  const promise = task()
  
  await vi.advanceTimersByTimeAsync(500)
  
  expect(fn).toHaveBeenCalledTimes(1)
  expect(fn).toHaveBeenCalledWith(1)
  
  await vi.advanceTimersByTimeAsync(1000)
  
  expect(fn).toHaveBeenCalledTimes(2)
  expect(fn).toHaveBeenCalledWith(2)
  
  await promise
  
  vi.useRealTimers()
})

describe('retry', () => {
  it('retries after failures and returns the result when successful', async () => {
    vi.useFakeTimers()
    
    const fn = vi.fn()
      .mockRejectedValueOnce(new Error('Temporary failure'))
      .mockRejectedValueOnce(new Error('Failed again'))
      .mockResolvedValue('ok')
    
    const promise = retry(fn, { retries: 2 })
    
    await vi.runAllTimersAsync()
    
    await expect(promise).resolves.toBe('ok')
    expect(fn).toHaveBeenCalledTimes(3) // Initial call + 2 retries
    
    vi.useRealTimers()
  })
  
  it('throws the error after exhausting all retries', async () => {
    vi.useFakeTimers()
    
    const error = new Error('Request failed')
    const fn = vi.fn().mockRejectedValue(error)
    
    const promise = retry(fn, { retries: 2 })
    
    const rejection = expect(promise).rejects.toBe(error)
    await vi.runAllTimersAsync()
    
    await rejection
    expect(fn).toHaveBeenCalledTimes(3)
    
    vi.useRealTimers()
  })
  
  it('stops retrying when shouldRetry returns false', async () => {
    const error = new Error('Do not retry')
    const fn = vi.fn().mockRejectedValue(error)
    
    await expect(retry(fn, {
      retries: 3,
      shouldRetry: () => false,
    })).rejects.toBe(error)
    
    expect(fn).toHaveBeenCalledTimes(1)
  })
})
