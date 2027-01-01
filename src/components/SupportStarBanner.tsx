import {
  Check,
  ExternalLink,
  GitFork,
  GitPullRequest,
  Share2,
  Sparkles,
  Star
} from 'lucide-react';
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { SITE_META } from '../data/profile';
import type { LiveGithubStats } from '../hooks/useGithubStats';
import { playSoundFx } from '../utils/soundFx';

interface SupportStarBannerProps {
  githubStats: LiveGithubStats;
  t: (text: string) => string;
}

interface BurstParticle {
  id: string;
  symbol: string;
  dx: string;
  dy: string;
  rot: string;
  delay: string;
  scale: number;
  tone: 'gold' | 'accent';
}

const CHEER_STORAGE_KEY = 'jj_archive_local_cheer_v1';

const PARTICLE_PRESETS: Omit<BurstParticle, 'id'>[] = [
  { symbol: '★', dx: '-92px', dy: '-76px', rot: '-38deg', delay: '0ms', scale: 1.15, tone: 'gold' },
  { symbol: '♪', dx: '-64px', dy: '-104px', rot: '-18deg', delay: '35ms', scale: 1.05, tone: 'accent' },
  { symbol: '✦', dx: '-28px', dy: '-114px', rot: '16deg', delay: '20ms', scale: 0.95, tone: 'gold' },
  { symbol: '★', dx: '12px', dy: '-118px', rot: '24deg', delay: '50ms', scale: 1.2, tone: 'gold' },
  { symbol: '♫', dx: '52px', dy: '-102px', rot: '28deg', delay: '30ms', scale: 1.0, tone: 'accent' },
  { symbol: '✧', dx: '88px', dy: '-78px', rot: '42deg', delay: '15ms', scale: 1.1, tone: 'gold' },
  { symbol: '★', dx: '-112px', dy: '-30px', rot: '-52deg', delay: '40ms', scale: 0.9, tone: 'gold' },
  { symbol: '✧', dx: '112px', dy: '-34px', rot: '46deg', delay: '45ms', scale: 0.9, tone: 'gold' },
  { symbol: '♪', dx: '-86px', dy: '26px', rot: '-26deg', delay: '60ms', scale: 0.95, tone: 'accent' },
  { symbol: '✦', dx: '86px', dy: '24px', rot: '32deg', delay: '55ms', scale: 0.95, tone: 'gold' },
  { symbol: '★', dx: '-46px', dy: '-62px', rot: '-14deg', delay: '75ms', scale: 0.85, tone: 'gold' },
  { symbol: '✶', dx: '46px', dy: '-64px', rot: '20deg', delay: '70ms', scale: 0.85, tone: 'accent' },
  { symbol: '♫', dx: '-16px', dy: '-82px', rot: '-10deg', delay: '90ms', scale: 0.9, tone: 'accent' },
  { symbol: '★', dx: '26px', dy: '-80px', rot: '15deg', delay: '85ms', scale: 0.92, tone: 'gold' }
];

function readLocalCheerCount(): number {
  try {
    const raw = window.localStorage.getItem(CHEER_STORAGE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function SupportStarBanner({ githubStats, t }: SupportStarBannerProps) {
  const [cheerCount, setCheerCount] = useState<number>(() =>
    typeof window !== 'undefined' ? readLocalCheerCount() : 0
  );
  const [particles, setParticles] = useState<BurstParticle[]>([]);
  const [celebrating, setCelebrating] = useState(false);
  const [copied, setCopied] = useState(false);
  const burstSeq = useRef(0);
  const clearTimerRef = useRef<number | undefined>(undefined);
  const copyTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleLightUpStar = useCallback(() => {
    burstSeq.current += 1;
    const seq = burstSeq.current;
    playSoundFx('star');

    setCheerCount((prev) => {
      const next = prev + 1;
      try {
        window.localStorage.setItem(CHEER_STORAGE_KEY, String(next));
      } catch {
        // 忽略隐私模式
      }
      return next;
    });

    setCelebrating(true);
    setParticles(
      PARTICLE_PRESETS.map((preset, idx) => ({
        ...preset,
        id: `burst-${seq}-${idx}`
      }))
    );

    if (clearTimerRef.current) {
      window.clearTimeout(clearTimerRef.current);
    }
    clearTimerRef.current = window.setTimeout(() => {
      setCelebrating(false);
      setParticles([]);
    }, 1050);
  }, []);

  const handleCopyShareLink = useCallback(() => {
    const shareUrl = 'https://www.linjunjie.net/';
    const markCopied = () => {
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).then(markCopied).catch(markCopied);
    } else {
      markCopied();
    }
  }, []);

  return (
    <section
      className={`panel support-banner${celebrating ? ' support-banner--celebrating' : ''}`}
      style={{ marginTop: '1.15rem' }}
      aria-label={t('开源支持与点亮星光')}
    >
      <div className="support-banner-top">
        <div style={{ maxWidth: '64ch' }}>
          <div className="support-meta-pills">
            <span className="tag tag-gold font-mono">
              <Star size={12} fill="currentColor" />
              GitHub Stars · {githubStats.stars}
            </span>
            <span className="tag font-mono">
              <GitFork size={12} />
              Forks · {githubStats.forks}
            </span>
            <span className="tag tag-ok">
              {githubStats.isLive
                ? t('GitHub 实时同步')
                : t(`同步快照 · ${githubStats.syncedAt}`)}
            </span>
            <span className="tag">{t('纯公益开源 · 零广告零打赏')}</span>
          </div>

          <h2 className="panel-title font-serif" style={{ margin: '0.55rem 0 0.35rem' }}>
            <Sparkles size={18} style={{ color: 'var(--gold)' }} />
            {t('点亮星光 · 支持这份纯文字音乐档案持续维护')}
          </h2>

          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
            {t(
              `本站全程非商业化、不设商业广告与付费门槛，全部源码与客观数据均在 GitHub 公开托管。如果这份 ${SITE_META.coverageSpan.replace(/\s+/g, '')} 年的曲目、巡演与奖项档案对你有所帮助，欢迎先在下方点亮星光，或前往 GitHub 仓库免费送出一颗 Star、提 PR 一起完善档案。`
            )}
          </p>
        </div>

        <div className="support-cheer-wrap">
          <button
            type="button"
            className={`support-cheer-btn${celebrating ? ' is-bursting' : ''}`}
            onClick={handleLightUpStar}
            aria-label={t('点亮星光支持本站')}
          >
            <span className="support-cheer-icon" aria-hidden="true">
              <Star size={18} fill={cheerCount > 0 ? 'currentColor' : 'none'} />
            </span>
            <span className="support-cheer-text">
              <strong>{cheerCount > 0 ? t('再送一颗星光') : t('点亮星光支持')}</strong>
              <span className="font-mono">
                {cheerCount > 0 ? t(`本机已点亮 ×${cheerCount}`) : t('点击触发星光音符特效')}
              </span>
            </span>
          </button>

          {particles.length > 0 && (
            <div className="starlight-stage" aria-hidden="true">
              {particles.map((p) => (
                <span
                  key={p.id}
                  className={`starlight-particle starlight-particle--${p.tone}`}
                  style={
                    {
                      '--dx': p.dx,
                      '--dy': p.dy,
                      '--rot': p.rot,
                      '--delay': p.delay,
                      '--scale': p.scale
                    } as CSSProperties
                  }
                >
                  {p.symbol}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {cheerCount > 0 && (
        <div className="support-thankyou" role="status" aria-live="polite">
          <Sparkles size={14} style={{ color: 'var(--gold)', flexShrink: 0 }} />
          <span>
            {t(
              `感谢你为本站送出第 ${cheerCount} 次星光鼓励！也欢迎点击下方「前往 GitHub 点 Star」（当前 ★ ${githubStats.stars}），让更多乐迷与开发者发现这份非官方纯文字档案。`
            )}
          </span>
        </div>
      )}

      <div className="support-actions-row">
        <a
          href={SITE_META.githubRepoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`btn btn-sm support-github-cta${celebrating ? ' is-highlighted' : ''}`}
        >
          <Star size={14} fill="currentColor" />
          <span>{t('前往 GitHub 点 Star')}</span>
          <span className="support-cta-count font-mono">{githubStats.stars}</span>
          <ExternalLink size={12} />
        </a>

        <button type="button" className="btn btn-sm" onClick={handleCopyShareLink}>
          {copied ? <Check size={14} style={{ color: 'var(--ok)' }} /> : <Share2 size={14} />}
          <span>{copied ? t('已复制网址链接') : t('复制网址分享给乐迷')}</span>
        </button>

        <a
          href={SITE_META.githubContributingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-sm"
        >
          <GitPullRequest size={14} />
          {t('贡献 PR / 补充资料')}
          <ExternalLink size={12} />
        </a>

        <a
          href={SITE_META.githubIssuesUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-sm"
        >
          {t('GitHub Issue 联系 / 勘误')}
          <ExternalLink size={12} />
        </a>
      </div>
    </section>
  );
}
