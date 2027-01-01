import {
  ArrowRight,
  Award,
  BookOpen,
  Compass,
  Disc3,
  ExternalLink,
  HelpCircle,
  ListMusic,
  Music2,
  ShieldCheck
} from 'lucide-react';
import { AWARD_RECORDS } from '../data/awards';
import { NEWS_BRIEFS } from '../data/briefs';
import { STUDIO_ALBUMS } from '../data/discography';
import { ARCHIVE_FAQS } from '../data/faq';
import { OBJECTIVE_PROFILE, OFFICIAL_PLATFORMS, SITE_META } from '../data/profile';
import {
  DREAM_VOICE_SONGS,
  OTHER_RELEASES,
  PUBLISHED_BOOKS,
  SCREEN_WORKS,
  STANDALONE_SINGLES
} from '../data/singles';
import { SONGWRITING_CREDITS, TOTAL_CAREER_CREATIONS } from '../data/songwriting';
import { CONCERT_TOURS, GUEST_APPEARANCES, OTHER_CONCERTS } from '../data/tours';
import type { MapFocusPresetId } from '../data/tourGeo';
import type { LiveGithubStats } from '../hooks/useGithubStats';
import type { RouteId } from '../types/archive';
import { CareerCharts } from './CareerCharts';
import { HomeTourMap } from './HomeTourMap';
import { SupportStarBanner } from './SupportStarBanner';
import { buildUnifiedTracks } from './TracksSection';

interface OverviewSectionProps {
  onNavigate: (route: RouteId, targetId?: string) => void;
  onOpenTourMap: (opts?: { city?: string; focusPreset?: MapFocusPresetId }) => void;
  onOpenSearch: () => void;
  listenedCount: number;
  githubStats: LiveGithubStats;
  t: (text: string) => string;
}

export function OverviewSection({
  onNavigate,
  onOpenTourMap,
  onOpenSearch,
  listenedCount,
  githubStats,
  t
}: OverviewSectionProps) {
  const totalUniqueTracks = buildUnifiedTracks().length;
  const totalShows = CONCERT_TOURS.reduce((sum, item) => sum + item.totalShows, 0);
  const gmaAll = AWARD_RECORDS.filter((a) => a.group === 'gma');
  const gmaWon = gmaAll.filter((a) => a.outcome === 'won').length;

  return (
    <div>
      <section className="hero-masthead">
        <div className="eyebrow font-mono">
          <ShieldCheck size={15} />
          <span>
            {SITE_META.domain.toUpperCase()} · {t('纯静态文字全量典藏')} · {SITE_META.coverageSpan}
          </span>
        </div>
        <h1 className="hero-title font-serif">
          {t('林俊杰音乐文字档案')}
          <span
            style={{
              display: 'inline-block',
              marginLeft: '0.6rem',
              fontSize: '0.52em',
              fontWeight: 500,
              color: 'var(--ink-muted)',
              verticalAlign: 'middle'
            }}
          >
            {t('非官方独立公开资料整理站')}
          </span>
        </h1>
        <p className="hero-lead">
          {t(
            `本站遵循极低法律风险纯文字模式建设，系统补全并编目新加坡唱作歌手林俊杰（JJ Lin）自 1999 年发掘与 2003 年正式出道以来（${SITE_META.coverageSpan}）的全部公开客观资料：${STUDIO_ALBUMS.length} 张录音室专辑、${STANDALONE_SINGLES.length} 首单曲与合作、${DREAM_VOICE_SONGS.length} 首《梦想的声音》改编、${SONGWRITING_CREDITS.length} 首为他人创作、${CONCERT_TOURS.length} 轮 ${totalShows} 场逐场巡演明细、${AWARD_RECORDS.length} 条奖项台账及影视书籍书目。全站零歌词、零搬运全文、零八卦隐私、零盗版资源、零商业化及零评论区。`
          )}
        </p>
        <div className="hero-cta-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('discography')}
          >
            <Disc3 size={16} />
            {t(`浏览作品全集（${STUDIO_ALBUMS.length}+${OTHER_RELEASES.length} 专辑）`)}
          </button>
          <button type="button" className="btn" onClick={() => onNavigate('tracks')}>
            <ListMusic size={16} />
            {t(`全曲目索引（${totalUniqueTracks} 首）`)}
          </button>
          <button type="button" className="btn" onClick={() => onNavigate('theory')}>
            <Music2 size={16} />
            {t('客观乐理元数据图谱')}
          </button>
          <button type="button" className="btn" onClick={() => onNavigate('tours')}>
            <Compass size={16} />
            {t(`巡演逐场年表（${totalShows} 场）`)}
          </button>
          <button type="button" className="btn" onClick={onOpenSearch}>
            {t('即时检索全站 (Ctrl+K)')}
          </button>
        </div>
      </section>

      <section className="metrics-grid" aria-label={t('核心档案统计')}>
        <div className="metric-card">
          <div className="metric-value font-mono">
            {STUDIO_ALBUMS.length} + {OTHER_RELEASES.length}
          </div>
          <div className="metric-label">{t('正规专辑 + 现场/精选/EP')}</div>
          <div className="metric-sub">{t(`另录 ${PUBLISHED_BOOKS.length} 条书籍 ISBN · ${SCREEN_WORKS.length} 条影视综艺`)}</div>
        </div>
        <div className="metric-card">
          <div className="metric-value font-mono">{totalUniqueTracks}</div>
          <div className="metric-label">{t('首全量编目曲目')}</div>
          <div className="metric-sub">{t(`含 ${STANDALONE_SINGLES.length} 首单曲记录 · ${DREAM_VOICE_SONGS.length} 首梦声改编`)}</div>
        </div>
        <div className="metric-card">
          <div className="metric-value font-mono">{totalShows}</div>
          <div className="metric-label">{t('场世界巡演逐场明细')}</div>
          <div className="metric-sub">{t(`另录 ${OTHER_CONCERTS.length} 场专场/音乐节 · ${GUEST_APPEARANCES.length} 次嘉宾`)}</div>
        </div>
        <div className="metric-card">
          <div className="metric-value font-mono">{AWARD_RECORDS.length}</div>
          <div className="metric-label">{t('条获奖与提名完整台账')}</div>
          <div className="metric-sub">{t(`含金曲奖 ${gmaWon} 胜 / ${gmaAll.length} 入围及 2026 金像奖提名`)}</div>
        </div>
        <div className="metric-card">
          <div className="metric-value font-mono">{SONGWRITING_CREDITS.length}</div>
          <div className="metric-label">{t('首为他人创作与制作')}</div>
          <div className="metric-sub">{t(`全生涯创作 ${TOTAL_CAREER_CREATIONS} 首 · 本地已听 ${listenedCount} 首`)}</div>
        </div>
      </section>

      <HomeTourMap
        onSelectCity={(city) => onOpenTourMap({ city })}
        onSelectRegion={(focusPreset) => onOpenTourMap({ focusPreset })}
        onOpenFullMap={() => onOpenTourMap({ focusPreset: 'world' })}
        t={t}
      />

      <CareerCharts t={t} />

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <section className="panel">
          <h2 className="panel-title font-serif">
            <BookOpen size={18} style={{ color: 'var(--accent)' }} />
            {t('客观公开档案摘要')}
          </h2>
          <dl
            style={{
              margin: 0,
              display: 'grid',
              gridTemplateColumns: 'auto 1fr',
              gap: '0.55rem 1rem',
              fontSize: '0.88rem'
            }}
          >
            <dt style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>{t('姓名')}</dt>
            <dd style={{ margin: 0 }}>
              {t(OBJECTIVE_PROFILE.nameZh)}（{OBJECTIVE_PROFILE.nameEn}）
            </dd>
            <dt style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>{t('出生与籍贯')}</dt>
            <dd style={{ margin: 0 }}>
              {t(`${OBJECTIVE_PROFILE.birthDate} · 生于${OBJECTIVE_PROFILE.birthPlace}（祖籍${OBJECTIVE_PROFILE.ancestry}）`)}
            </dd>
            <dt style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>{t('教育背景')}</dt>
            <dd style={{ margin: 0 }}>{t(OBJECTIVE_PROFILE.education)}</dd>
            <dt style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>{t('正式出道')}</dt>
            <dd style={{ margin: 0 }}>{t(OBJECTIVE_PROFILE.debutDate)}</dd>
            <dt style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>{t('音乐厂牌历程')}</dt>
            <dd style={{ margin: 0 }}>
              {OBJECTIVE_PROFILE.labelsHistory.map((item) => (
                <div key={item}>{t(item)}</div>
              ))}
            </dd>
            <dt style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>{t('公开跨界履历')}</dt>
            <dd style={{ margin: 0 }}>
              <ul style={{ margin: 0, paddingLeft: '1.1rem' }}>
                {OBJECTIVE_PROFILE.publicCrossovers.map((item) => (
                  <li key={item} style={{ marginBottom: '0.2rem' }}>
                    {t(item)}
                  </li>
                ))}
              </ul>
            </dd>
          </dl>
        </section>

        <section className="panel">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '0.85rem'
            }}
          >
            <h2 className="panel-title font-serif" style={{ margin: 0 }}>
              <Award size={18} style={{ color: 'var(--accent)' }} />
              {t(`近期公开动态简讯（2024—${SITE_META.lastUpdated.slice(0, 4)}）`)}
            </h2>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => onNavigate('briefs')}
            >
              {t('查看全部')} <ArrowRight size={14} />
            </button>
          </div>
          <p style={{ margin: '0 0 0.85rem', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            {t('遵循文字著作权规范：仅展示站长独立总结的 1~2 句客观简讯，并附权威来源原文外链。')}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {NEWS_BRIEFS.slice(0, 4).map((brief) => (
              <article
                key={brief.id}
                style={{
                  paddingBottom: '0.75rem',
                  borderBottom: '1px solid var(--border)'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    marginBottom: '0.25rem'
                  }}
                >
                  <span className="tag font-mono">{brief.date}</span>
                  <span className="tag tag-accent">{t(brief.tag)}</span>
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{t(brief.headline)}</div>
                <p
                  style={{
                    margin: '0.25rem 0 0.35rem',
                    fontSize: '0.83rem',
                    color: 'var(--ink-secondary)'
                  }}
                >
                  {t(brief.summary)}
                </p>
                <a
                  href={brief.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                >
                  {t(`原文/来源入口：${brief.sourceName}`)} <ExternalLink size={12} />
                </a>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="panel">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            gap: '0.5rem',
            marginBottom: '0.95rem'
          }}
        >
          <h2 className="panel-title font-serif" style={{ margin: 0 }}>
            {t('正版授权收听与公开资料入口')}
          </h2>
          <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            {t('本站绝不提供任何未授权音频、网盘下载或盗版录屏链接')}
          </span>
        </div>
        <div className="grid-3">
          {OFFICIAL_PLATFORMS.map((plat) => (
            <a
              key={plat.id}
              href={plat.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'block',
                padding: '0.9rem 1rem',
                borderRadius: '10px',
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                color: 'inherit',
                textDecoration: 'none'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '0.3rem'
                }}
              >
                <strong style={{ fontSize: '0.93rem' }}>{t(plat.name)}</strong>
                <span className="tag tag-ok">{t(plat.badge)}</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                {t(plat.description)}
              </div>
              <div
                style={{
                  marginTop: '0.45rem',
                  fontSize: '0.76rem',
                  color: 'var(--accent)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                {t('前往正版平台')} <ExternalLink size={12} />
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="panel" style={{ marginTop: '1.15rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            gap: '0.5rem',
            marginBottom: '0.85rem'
          }}
        >
          <h2 className="panel-title font-serif" style={{ margin: 0 }}>
            <HelpCircle size={18} style={{ color: 'var(--accent)' }} />
            {t('常见问题与快速索引（FAQ）')}
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.76rem' }}>
            <a href="/llms.txt" target="_blank" rel="noopener noreferrer" className="font-mono">
              llms.txt
            </a>
            <span style={{ color: 'var(--ink-muted)' }}>·</span>
            <a href="/llms-full.txt" target="_blank" rel="noopener noreferrer" className="font-mono">
              llms-full.txt
            </a>
            <span style={{ color: 'var(--ink-muted)' }}>·</span>
            <a
              href="/archive-summary.json"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono"
            >
              archive-summary.json
            </a>
          </div>
        </div>
        <div className="faq-list">
          {ARCHIVE_FAQS.map((faq, idx) => (
            <details key={faq.id} className="faq-item" open={idx === 0}>
              <summary className="faq-summary">{t(faq.question)}</summary>
              <p className="faq-answer">{t(faq.answer)}</p>
            </details>
          ))}
        </div>
      </section>

      <SupportStarBanner githubStats={githubStats} t={t} />
    </div>
  );
}
