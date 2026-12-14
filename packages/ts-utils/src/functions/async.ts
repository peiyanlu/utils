import type { Awaitable } from '../types/index.ts'
import { randomInt } from './number.ts'


export interface RetryOptions {
  retries?: number
  shouldRetry?: (error: unknown) => boolean
}


/** 延后执行 */
export const sleep = (ms: number): Promise<void> => new Promise<void>(r => setTimeout(r, ms))

/** 重试执行 */
export const retry = async <T>(fn: () => Awaitable<T>, options: RetryOptions = {}): Promise<T> => {
  const { retries = 3, shouldRetry = () => true } = options
  
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn()
    } catch (error) {
      if (attempt >= retries || !shouldRetry(error)) {
        throw error
      }
      
      // 1s、2s、4s，最多等 30s；加少量随机抖动
      const delay = Math.min(30_000, 1_000 * 2 ** attempt) + randomInt(0, 250)
      await sleep(delay)
    }
  }
}
