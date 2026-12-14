import { isSuccessSync, joinSpace } from '@peiyanlu/ts-utils'
import { Tool } from './base.ts'


export class GitTool extends Tool {
  init(branch: string = 'master', dir: string = '.'): string {
    return this.exec(`git init --initial-branch ${ branch } ${ dir }`)
  }
  
  initBare(dir: string, branch: string = 'master'): string {
    return this.exec(`git init --bare --initial-branch ${ branch } ${ dir }`)
  }
  
  clone(repo: string, dir?: string): string {
    return this.exec(`git clone -- ${ repo } ${ dir ?? '' }`)
  }
  
  // ----------------------------------------------------------
  
  config(key: string, value?: string): string {
    return this.exec(`git config ${ key } ${ value ?? '' }`)
  }
  
  globalConfig(key: string, value?: string): string {
    return this.exec(`git config --global ${ key } ${ value ?? '' }`)
  }
  
  // ----------------------------------------------------------
  
  addRemote(name: string, url: string): string {
    return this.exec(`git remote add ${ name } ${ url }`)
  }
  
  remotes(): string {
    return this.exec('git remote')
  }
  
  upstream(branch?: string): string {
    return this.exec(`git rev-parse --abbrev-ref --symbolic-full-name ${ branch ?? '' }@{u}`)
  }
  
  push(remote: string, ref: string): string
  push(...args: string[]): string
  push(...args: string[]): string {
    /* v8 ignore start -- @preserve */
    if (args.length === 1 && !args[0].startsWith('--')) {
      args[1] ??= 'HEAD'
      console.warn(
        '`tool.push(remote)` will be unsupported in a future version;' +
        'explicitly specify the branch or tag to push.',
      )
    }
    /* v8 ignore stop -- @preserve */
    return this.exec(`git push ${ joinSpace(args) }`)
  }
  
  fetch(remote: string): string
  fetch(...args: string[]): string
  fetch(...args: string[]): string {
    return this.exec(`git fetch ${ joinSpace(args) }`)
  }
  
  // ----------------------------------------------------------
  
  branch(branch: string): string
  branch(...args: string[]): string
  branch(...args: string[]): string {
    return this.exec(`git branch ${ joinSpace(args) }`)
  }
  
  checkout(branch: string): string
  checkout(...args: string[]): string
  checkout(...args: string[]): string {
    return this.exec(`git checkout ${ joinSpace(args) }`)
  }
  
  merge(branch: string): string
  merge(...args: string[]): string
  merge(...args: string[]): string {
    return this.exec(`git merge ${ joinSpace(args) }`)
  }
  
  tag(name: string): string
  tag(...args: string[]): string
  tag(...args: string[]): string {
    return this.exec(`git tag ${ joinSpace(args) }`)
  }
  
  hasRef(ref: string): boolean {
    return isSuccessSync(() => this.exec(`git show-ref --verify --quiet ${ ref }`))
  }
  
  hasRemoteRef(remote: string, ...patterns: string[]): boolean {
    return isSuccessSync(() => this.exec(`git ls-remote --exit-code ${ remote } ${ joinSpace(patterns) }`))
  }
  
  currentBranch(): string {
    return this.exec('git branch --show-current')
  }
  
  branches(): string {
    return this.exec(`git branch --format="%(refname:short)"`)
  }
  
  tags(): string {
    return this.exec(`git tag --format="%(refname:short)"`)
  }
  
  revParse(ref: string): string
  revParse(...args: string[]): string
  revParse(...args: string[]): string {
    return this.exec(`git rev-parse ${ joinSpace(args) }`)
  }
  
  symbolicRef(name: string): string
  symbolicRef(name: string, ref: string): string
  symbolicRef(...args: string[]): string
  symbolicRef(...args: string[]): string {
    return this.exec(`git symbolic-ref ${ joinSpace(args) }`)
  }
  
  // ----------------------------------------------------------
  
  commit(msg: string): string {
    return this.exec(`git commit -m "${ msg }" --allow-empty --no-gpg-sign`)
  }
  
  logOne(pretty: string = '%s'): string {
    return this.exec(`git log -1 --pretty=${ pretty }`)
  }
  
  commitCount(): string {
    return this.exec('git rev-list --count HEAD')
  }
  
  // ----------------------------------------------------------
  
  stage(file: string = '.', ...files: string[]): string {
    return this.exec(`git add ${ file } ${ joinSpace(files) }`)
  }
  
  status(): string {
    return this.exec('git status --porcelain')
  }
  
  stagedFiles(): string {
    return this.exec('git diff --cached --name-only')
  }
  
  unstagedFiles(): string {
    return this.exec('git diff --name-only')
  }
  
  untrackedFiles(): string {
    return this.exec('git ls-files --others --exclude-standard')
  }
  
  resetHard(): string {
    return this.exec(`git reset --hard HEAD`)
  }
  
  // ----------------------------------------------------------
  
  headHash(): string {
    return this.revParse('HEAD')
  }
  
  headRef(): string {
    return this.symbolicRef('HEAD')
  }
  
  lastAuthor(): string {
    return this.logOne('%an')
  }
  
  lastEmail(): string {
    return this.logOne('%ae')
  }
  
  hasBranch(branch: string): boolean {
    return this.hasRef(`refs/heads/${ branch }`)
  }
  
  hasRemoteTrackingBranch(remote: string, branch: string): boolean {
    return this.hasRef(`refs/remotes/${ remote }/${ branch }`)
  }
  
  hasTag(tag: string): boolean {
    return this.hasRef(`refs/tags/${ tag }`)
  }
  
  hasRemoteBranch(remote: string, branch: string): boolean {
    return this.hasRemoteRef(remote, `refs/heads/${ branch }`)
  }
  
  hasRemoteTag(remote: string, tag: string): boolean {
    return this.hasRemoteRef(remote, `refs/tags/${ tag }`)
  }
  
  // ----------------------------------------------------------
  /* istanbul ignore start -- @preserve */
  
  /** @deprecated */
  removeRemote(name: string): string {
    return this.exec(`git remote remove ${ name }`)
  }
  
  /** @deprecated */
  pushSetUpstream(remote: string, ref: string = 'HEAD'): string {
    return this.exec(`git push --set-upstream ${ remote } ${ ref }`)
  }
  
  /** @deprecated */
  deleteBranch(branch: string): string {
    return this.exec(`git branch --delete ${ branch }`)
  }
  
  /** @deprecated */
  deleteTag(tag: string): string {
    return this.exec(`git tag --delete ${ tag }`)
  }
  
  /** @deprecated */
  deleteHeadRef(): string {
    return this.exec(`git update-ref -d HEAD`)
  }
  
  /* istanbul ignore stop -- @preserve */
}
