import { unless } from '@peiyanlu/ts-utils'
import { hasUpstream } from './misc.ts'
import { gitPush } from './raw.ts'


/**
 * 推送 tag 到远程
 * @defaults `git push <args> <remote> refs/tags/<tag>`
 */
export const gitPushTag = async (remote: string, tag: string, args: string[] = []): Promise<void> => {
  await gitPush([ ...args, remote, `refs/tags/${ tag }` ])
}

/**
 * 推送分支到远程 自动处理 upstream
 * @defaults `git push [--set-upstream] <args> <remote> refs/heads/<branch>`
 */
export const gitPushBranch = async (remote: string, branch: string, args: string[] = []): Promise<void> => {
  const u = unless(await hasUpstream(branch), '--set-upstream')
  
  await gitPush([ ...u, ...args, remote, `refs/heads/${ branch }` ])
}

/**
 * 删除远程引用（分支、tag）
 * @defaults `git push --delete <args> <remote> <ref>`
 */
export const gitPushDeleteRef = async (remote: string, ref: string, args: string[] = []): Promise<void> => {
  await gitPush([ '--delete', ...args, remote, ref ])
}
