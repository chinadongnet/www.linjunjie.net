import { useEffect, useState } from 'react';
import { GITHUB_REPO_META } from '../data/repoMeta';

export interface LiveGithubStats {
  stars: number;
  forks: number;
  syncedAt: string;
  isLive: boolean;
}

const CACHE_KEY = 'jj_archive_github_stats_v1';
const CACHE_TTL_MS = 10 * 60 * 1000;

interface CachedPayload {
  stars: number;
  forks: number;
  fetchedAt: number;
}

function readCachedStats(): LiveGithubStats | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedPayload>;
    if (
      typeof parsed.stars === 'number' &&
      typeof parsed.forks === 'number' &&
      typeof parsed.fetchedAt === 'number' &&
      Date.now() - parsed.fetchedAt < CACHE_TTL_MS
    ) {
      return {
        stars: Math.max(parsed.stars, 0),
        forks: Math.max(parsed.forks, 0),
        syncedAt: new Date(parsed.fetchedAt).toISOString().slice(0, 10),
        isLive: true
      };
    }
  } catch {
    // 忽略隐私模式或存储受限错误
  }
  return null;
}

export function useGithubStats(): LiveGithubStats {
  const [stats, setStats] = useState<LiveGithubStats>(() => {
    const cached = typeof window !== 'undefined' ? readCachedStats() : null;
    if (cached) return cached;
    return {
      stars: GITHUB_REPO_META.stars,
      forks: GITHUB_REPO_META.forks,
      syncedAt: GITHUB_REPO_META.syncedAt,
      isLive: false
    };
  });

  useEffect(() => {
    const cached = readCachedStats();
    if (cached) {
      setStats(cached);
      return;
    }

    const controller = new AbortController();
    fetch(GITHUB_REPO_META.apiUrl, {
      headers: {
        Accept: 'application/vnd.github+json'
      },
      signal: controller.signal
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { stargazers_count?: unknown; forks_count?: unknown } | null) => {
        if (!data || typeof data.stargazers_count !== 'number') return;
        const stars = Math.max(0, data.stargazers_count);
        const forks =
          typeof data.forks_count === 'number' ? Math.max(0, data.forks_count) : GITHUB_REPO_META.forks;
        const now = Date.now();
        const next: LiveGithubStats = {
          stars,
          forks,
          syncedAt: new Date(now).toISOString().slice(0, 10),
          isLive: true
        };
        setStats(next);
        try {
          window.sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ stars, forks, fetchedAt: now } satisfies CachedPayload)
          );
        } catch {
          // 忽略存储受限
        }
      })
      .catch(() => {
        // 离线或遇到 GitHub API 限流时静默使用构建期快照值
      });

    return () => controller.abort();
  }, []);

  return stats;
}
