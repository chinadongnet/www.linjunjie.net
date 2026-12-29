export interface GithubRepoMeta {
  owner: string;
  repo: string;
  stars: number;
  forks: number;
  syncedAt: string;
  apiUrl: string;
  repoUrl: string;
}

export const GITHUB_REPO_META: GithubRepoMeta = {
  owner: 'chinadongnet',
  repo: 'www.linjunjie.net',
  stars: 1,
  forks: 0,
  syncedAt: '2026-12-29',
  apiUrl: 'https://api.github.com/repos/chinadongnet/www.linjunjie.net',
  repoUrl: 'https://github.com/chinadongnet/www.linjunjie.net'
};
