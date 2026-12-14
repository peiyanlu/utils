import { filterByValue, isUndefined, omit } from '@peiyanlu/ts-utils'


export interface HostedGitInfo {
  protocol: string
  userinfo: string
  host: string
  hostname: string
  port: string
  separator: string
  prefix: string
  projects: string
  group: string
  owner: string
  repo: string
}

interface HostedGitInfoParse extends HostedGitInfo {
  next: string
  end: string
}


export const EMPTY_HOSTED_GIT_INFO: HostedGitInfo = {
  protocol: '',
  userinfo: '',
  host: '',
  hostname: '',
  port: '',
  separator: '',
  prefix: '',
  projects: '',
  group: '',
  owner: '',
  repo: '',
} as const

/** 解析托管的 git URL */
export const parseHostedGitUrl = (url: string): HostedGitInfo => {
  const PROTOCOL_REG = /(?:git\+)?(?:(?<protocol>[^\/:]+):\/\/)?(?:(?<userinfo>([^:]+:)?[^@]+)?@)?(?<next>.*)/
  const HOST_REG = /(?<host>(?<hostname>\[[^\]]+]|[^\/\s:]+)(?::(?<port>\d+))?)(?<separator>[:/])(?<next>.*)/
  const OWNER_REPO_REG = /(?<prefix>~)?(?:(?<projects>projects)|(?<group>group\/[^/]+?)|(?<owner>[^/]+?))\/(?<repo>[^/]+?)(?<end>(?:[#/?](?:.+?)?)?(?:\.git)?$)/
  
  const res: HostedGitInfoParse = { ...EMPTY_HOSTED_GIT_INFO, next: '', end: '' }
  
  const assign = (source: Record<string, string>) => {
    const filter = (obj: object) => filterByValue(obj, v => !isUndefined(v))
    Object.assign(res, filter(source))
  }
  
  const match = url.trim().match(PROTOCOL_REG)!
  assign(match.groups!)
  
  const match1 = res.next.match(HOST_REG)
  if (match1) {
    assign(match1.groups!)
    
    const match2 = res.next.match(OWNER_REPO_REG)
    if (match2) {
      assign(match2.groups!)
    }
  }
  
  return omit(res, [ 'next', 'end' ])
}

/** 获取仓库 URL */
export const getRepositoryUrl = (info: HostedGitInfo) => {
  const { host, prefix, projects, group, owner, repo } = info
  return `https://${ host }/${ prefix }${ projects }${ group }${ owner }/${ repo }`
}
