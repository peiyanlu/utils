import { describe, expect, it } from 'vitest'
import { EMPTY_HOSTED_GIT_INFO, getRepositoryUrl, type HostedGitInfo, parseHostedGitUrl } from '../src/hosting.ts'


type PartialInfo = Partial<HostedGitInfo>

const cases: [ string, PartialInfo, string ][] = [
  [
    'ssh://git@[::1]:2222/u/r.git',
    {
      protocol: 'ssh',
      userinfo: 'git',
      hostname: '[::1]',
      owner: 'u',
      repo: 'r',
      port: '2222',
    },
    'https://[::1]:2222/u/r',
  ],
  [
    'https://github.com/user/repo/',
    { hostname: 'github.com', prefix: '', owner: 'user', repo: 'repo' },
    'https://github.com/user/repo',
  ],
  [
    'git+https://github.com/user/repo/',
    {
      hostname: 'github.com',
      protocol: 'https',
      owner: 'user',
      repo: 'repo',
    },
    'https://github.com/user/repo',
  ],
  [
    'https://gitlab.com/user/repo#readme',
    { hostname: 'gitlab.com', owner: 'user', repo: 'repo' },
    'https://gitlab.com/user/repo',
  ],
  [
    'https://bitbucket.org/user/repo.git',
    { hostname: 'bitbucket.org', owner: 'user', repo: 'repo' },
    'https://bitbucket.org/user/repo',
  ],
  [
    'https://gitee.com/user/repo/tree/main/packages',
    { hostname: 'gitee.com', owner: 'user', repo: 'repo' },
    'https://gitee.com/user/repo',
  ],
  [
    'https://codeberg.org/user/repo',
    { hostname: 'codeberg.org', owner: 'user', repo: 'repo' },
    'https://codeberg.org/user/repo',
  ],
  [
    'https://sourceforge.net/projects/repo',
    { hostname: 'sourceforge.net', owner: '', repo: 'repo' },
    'https://sourceforge.net/projects/repo',
  ],
  [
    'https://git.sr.ht/~username/repo',
    {
      hostname: 'git.sr.ht',
      prefix: '~',
      owner: 'username',
      repo: 'repo',
    },
    'https://git.sr.ht/~username/repo',
  ],
  [
    'git@git.sr.ht:~username/repo',
    {
      hostname: 'git.sr.ht',
      protocol: '',
      prefix: '~',
      owner: 'username',
      repo: 'repo',
    },
    'https://git.sr.ht/~username/repo',
  ],
  [
    'https://github.com/shashkovdanil/clean-publish.git',
    { owner: 'shashkovdanil', repo: 'clean-publish' },
    'https://github.com/shashkovdanil/clean-publish',
  ],
  [
    'https://github.com/shashkovdanil/clean-publish/tree/dependabot/npm_and_yarn/brace-expansion-5.0.12',
    { owner: 'shashkovdanil', repo: 'clean-publish' },
    'https://github.com/shashkovdanil/clean-publish',
  ],
  [
    'ssh://git@10.217.147.97:8080/cyber/cyber-server-example.git',
    {
      hostname: '10.217.147.97',
      port: '8080',
      protocol: 'ssh',
      owner: 'cyber',
      repo: 'cyber-server-example',
    },
    'https://10.217.147.97:8080/cyber/cyber-server-example',
  ],
  [
    'ssh://git@github.com:shashkovdanil/clean-publish.git',
    {
      hostname: 'github.com',
      owner: 'shashkovdanil',
      repo: 'clean-publish',
    },
    'https://github.com/shashkovdanil/clean-publish',
  ],
  [
    'git@github.com:vuejs/core.git',
    {
      hostname: 'github.com',
      protocol: '',
      owner: 'vuejs',
      repo: 'core',
    },
    'https://github.com/vuejs/core',
  ],
  [
    'git://github.com/vuejs/core.git',
    {
      hostname: 'github.com',
      protocol: 'git',
      owner: 'vuejs',
      repo: 'core',
    },
    'https://github.com/vuejs/core',
  ],
  [
    'github.com/vuejs/core',
    { hostname: 'github.com', owner: 'vuejs', repo: 'core' },
    'https://github.com/vuejs/core',
  ],
  [
    'https://git.example.com/group/sub/repo',
    { hostname: 'git.example.com', group: 'group/sub', repo: 'repo' },
    'https://git.example.com/group/sub/repo',
  ],
  [
    'https://gitlab.com/group/sub/repo/-/tree/main',
    { group: 'group/sub', repo: 'repo' },
    'https://gitlab.com/group/sub/repo',
  ],
  [
    'https://github.com/user/repo/issues',
    { owner: 'user', repo: 'repo' },
    'https://github.com/user/repo',
  ],
  [
    'https://github.com/user/raw',
    { owner: 'user', repo: 'raw' },
    'https://github.com/user/raw',
  ],
  [
    'https://github.com/user/tree',
    { owner: 'user', repo: 'tree' },
    'https://github.com/user/tree',
  ],
  [
    'http://git.example.com/user/repo',
    { hostname: 'git.example.com', protocol: 'http' },
    'https://git.example.com/user/repo',
  ],
  [
    'https://user:pass@github.com/user/repo.git',
    { hostname: 'github.com', owner: 'user', repo: 'repo' },
    'https://github.com/user/repo',
  ],
  // Invalid URL
  [
    '',
    EMPTY_HOSTED_GIT_INFO,
    'https:////',
  ],
  [
    'git+',
    EMPTY_HOSTED_GIT_INFO,
    'https:////',
  ],
  [
    'https://',
    { ...EMPTY_HOSTED_GIT_INFO, protocol: 'https' },
    'https:////',
  ],
  [
    'https://github.com/',
    { ...EMPTY_HOSTED_GIT_INFO, protocol: 'https', host: 'github.com', hostname: 'github.com', separator: '/' },
    'https://github.com//',
  ],
]


describe('parseHostedGitUrl', () => {
  it.each(cases)('should parse "%s"', (url, expected, repository) => {
    const info = parseHostedGitUrl(url)
    
    expect(info).toMatchObject(expected)
    expect(getRepositoryUrl(info)).toBe(repository)
  })
})
