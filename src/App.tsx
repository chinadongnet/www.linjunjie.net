import {
  Award,
  BookmarkCheck,
  Clock,
  Compass,
  Disc3,
  ExternalLink,
  FileText,
  GitPullRequest,
  Home,
  ListMusic,
  Moon,
  PenTool,
  Search,
  ShieldCheck,
  Star,
  Sun,
  Type
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AwardsSection } from './components/AwardsSection';
import { BriefsSection } from './components/BriefsSection';
import { ComplianceSection } from './components/ComplianceSection';
import { DiscographySection } from './components/DiscographySection';
import { LibrarySection } from './components/LibrarySection';
import { OverviewSection } from './components/OverviewSection';
import { SearchModal } from './components/SearchModal';
import { SongwritingSection } from './components/SongwritingSection';
import { TimelineSection } from './components/TimelineSection';
import { ToursSection } from './components/ToursSection';
import { TracksSection } from './components/TracksSection';
import { SITE_META } from './data/profile';
import { CITY_COORDS, MACRO_REGIONS, type MapFocusPresetId } from './data/tourGeo';
import { useGithubStats } from './hooks/useGithubStats';
import { useLocalArchive } from './hooks/useLocalArchive';
import type { FontScale, RouteId, ThemeMode } from './types/archive';
import type { SearchHit } from './utils/searchEngine';
import { formatScript } from './utils/textNormalize';

const VALID_ROUTES: RouteId[] = [
  'overview',
  'discography',
  'tracks',
  'songwriting',
  'tours',
  'awards',
  'timeline',
  'briefs',
  'library',
  'compliance'
];

function parseHashRoute(): RouteId {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].trim() as RouteId;
  return VALID_ROUTES.includes(raw) ? raw : 'overview';
}

const NAV_ITEMS: { id: RouteId; label: string; icon: typeof Home; description: string }[] = [
  {
    id: 'overview',
    label: '档案总览',
    icon: Home,
    description:
      '非官方、非商业化纯文字音乐资料整理站（www.linjunjie.net）。系统收录林俊杰自2003年出道至2026年的15张录音室专辑、98首单曲、146首为他人创作、233场世界巡演、482条奖项记录与正版平台入口。'
  },
  {
    id: 'discography',
    label: '专辑全集',
    icon: Disc3,
    description:
      '林俊杰 2003—2026 全部 15 张正规录音室专辑逐曲目录（标注词曲编制作角色）、现场/精选/EP 发行、出版书籍 ISBN 与影视综艺公开档案。'
  },
  {
    id: 'tracks',
    label: '全曲目索引',
    icon: ListMusic,
    description:
      '跨录音室专辑、独立单曲与《梦想的声音》改编现场的林俊杰全曲目统一检索索引，支持简体繁体互搜与本地听歌进度打卡（零歌词、正版直链）。'
  },
  {
    id: 'songwriting',
    label: '为他人创作',
    icon: PenTool,
    description:
      '林俊杰自 2000 年起为张惠妹、王心凌、陈奕迅、S.H.E 等歌手担任作曲、作词、编曲或制作的 146 首公开幕后音乐创作完整档案。'
  },
  {
    id: 'tours',
    label: '巡演年表',
    icon: Compass,
    description:
      '林俊杰 6 大系列（7 阶段）共 233 场世界巡回演唱会逐场时间、城市、场馆与嘉宾记录，涵盖 JJ20 / JJ20 FINAL LAP 104 场完整年表。'
  },
  {
    id: 'awards',
    label: '奖项荣誉',
    icon: Award,
    description:
      '林俊杰 2003—2026 全部 482 条公开颁奖礼获奖与提名台账，完整梳理台湾金曲奖 22 次入围 4 次获奖及 2026 年最新荣誉。'
  },
  {
    id: 'timeline',
    label: '演艺大事记',
    icon: Clock,
    description:
      '1999—2026 年林俊杰音乐生涯公开演艺大事记时间轴，客观记录重要专辑发行、巡演里程碑与奖项节点。'
  },
  {
    id: 'briefs',
    label: '客观简讯',
    icon: FileText,
    description:
      '林俊杰 2024—2026 公开音乐发行、巡演与奖项客观简讯，严格遵循 1~2 句原创事实摘要并附权威来源外链。'
  },
  {
    id: 'library',
    label: '本地清单',
    icon: BookmarkCheck,
    description:
      '纯本地浏览器 localStorage 听歌打卡、收藏歌单与 JSON 备份恢复工具，零账号、零云端上报。'
  },
  {
    id: 'compliance',
    label: '合规与声明',
    icon: ShieldCheck,
    description:
      'www.linjunjie.net 五项纯文字法律合规准则、海外纯静态 CSP 安全架构、GitHub 开源共创及侵权下架联系说明。'
  }
];

function updateMetaTag(selector: string, content: string) {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) el.setAttribute('content', content);
}

function readInitialSearchParam(): string {
  if (typeof window === 'undefined') return '';
  return new URLSearchParams(window.location.search).get('q')?.trim() ?? '';
}

export function App() {
  const {
    state,
    toggleListened,
    markManyListened,
    toggleFavorite,
    setNote,
    setTheme,
    setFontScale,
    setScriptMode,
    importJson,
    clearProgress
  } = useLocalArchive();

  const githubStats = useGithubStats();
  const [route, setRoute] = useState<RouteId>(parseHashRoute);
  const [modalSeedQuery, setModalSeedQuery] = useState<string>(readInitialSearchParam);
  const [searchOpen, setSearchOpen] = useState<boolean>(() => Boolean(readInitialSearchParam()));
  const [focusTargetId, setFocusTargetId] = useState<string | undefined>(undefined);
  const [sectionSeedQuery, setSectionSeedQuery] = useState('');
  const [tourMapPreset, setTourMapPreset] = useState<MapFocusPresetId>('world');
  const [tourShowAllSeed, setTourShowAllSeed] = useState(false);
  const [tourNavNonce, setTourNavNonce] = useState(0);

  const t = useCallback((text: string) => formatScript(text, state.scriptMode), [state.scriptMode]);

  useEffect(() => {
    const activeNav = NAV_ITEMS.find((n) => n.id === route) ?? NAV_ITEMS[0];
    const pageName = t(activeNav.label);
    const nextTitle =
      route === 'overview'
        ? `${t(SITE_META.title)} · ${t(SITE_META.subtitle)} | ${SITE_META.domain}`
        : `${pageName} · ${t(SITE_META.title)} | ${SITE_META.domain}`;
    const nextDesc = t(activeNav.description);
    document.title = nextTitle;
    updateMetaTag('meta[name="description"]', nextDesc);
    updateMetaTag('meta[property="og:title"]', nextTitle);
    updateMetaTag('meta[property="og:description"]', nextDesc);
    updateMetaTag('meta[name="twitter:title"]', nextTitle);
    updateMetaTag('meta[name="twitter:description"]', nextDesc);
  }, [route, t]);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = useCallback((nextRoute: RouteId, targetId?: string, seedQuery = '') => {
    setRoute(nextRoute);
    setFocusTargetId(targetId);
    setSectionSeedQuery(seedQuery);
    if (nextRoute === 'tours') {
      setTourMapPreset('world');
      setTourShowAllSeed(Boolean(!targetId && seedQuery));
      setTourNavNonce((n) => n + 1);
    }
    const targetHash = `#/${nextRoute}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenTourMap = useCallback(
    (opts?: { city?: string; focusPreset?: MapFocusPresetId }) => {
      const city = opts?.city ?? '';
      let preset: MapFocusPresetId = opts?.focusPreset ?? 'world';
      if (city && !opts?.focusPreset) {
        const meta = CITY_COORDS[city];
        if (meta) {
          const macro = MACRO_REGIONS.find((m) => m.id === meta.macroRegion);
          if (macro) preset = macro.focusPreset;
        }
      }
      setRoute('tours');
      setFocusTargetId(undefined);
      setSectionSeedQuery(city);
      setTourMapPreset(preset);
      setTourShowAllSeed(true);
      setTourNavNonce((n) => n + 1);
      if (window.location.hash !== '#/tours') {
        window.location.hash = '#/tours';
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleSelectSearchHit = useCallback(
    (hit: SearchHit) => {
      navigate(hit.route, hit.targetId, hit.seedQuery ?? '');
    },
    [navigate]
  );

  const cycleTheme = () => {
    const order: ThemeMode[] = ['paper', 'night', 'minimal'];
    const next = order[(order.indexOf(state.theme) + 1) % order.length];
    setTheme(next);
  };

  const cycleFont = () => {
    const order: FontScale[] = ['sm', 'md', 'lg'];
    const next = order[(order.indexOf(state.fontScale) + 1) % order.length];
    setFontScale(next);
  };

  const themeLabel =
    state.theme === 'paper' ? '纸本' : state.theme === 'night' ? '夜读' : '极简';

  return (
    <div className="app-shell">
      <div className="compliance-ribbon">
        <div className="container compliance-ribbon-inner">
          <span>
            {t('非官方个人纯文字资料整理站 · 与林俊杰本人及 JFJ Productions 无关')}
          </span>
          <span>
            {t('无歌词 · 无搬运全文 · 无盗版外链 · 无评论区 · 海外静态托管')}
          </span>
        </div>
      </div>

      <header className="site-header">
        <div className="container">
          <div className="header-top">
            <button
              type="button"
              className="brand-btn"
              onClick={() => navigate('overview')}
              aria-label={t('返回档案总览首页')}
            >
              <svg viewBox="0 0 48 48" className="brand-emblem" aria-hidden="true">
                <rect width="48" height="48" rx="10" fill="var(--ink)" />
                <circle
                  cx="24"
                  cy="24"
                  r="15.5"
                  fill="none"
                  stroke="var(--gold)"
                  strokeWidth="1.8"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="10"
                  fill="none"
                  stroke="var(--bg)"
                  strokeWidth="0.9"
                  opacity="0.45"
                />
                <circle cx="24" cy="24" r="3.6" fill="var(--gold)" />
              </svg>
              <div>
                <div className="brand-title font-serif">{t(SITE_META.title)}</div>
                <span className="brand-sub font-mono">
                  {SITE_META.domain} · {t(SITE_META.subtitle)}
                </span>
              </div>
            </button>

            <div className="header-actions">
              <button
                type="button"
                className="search-trigger"
                onClick={() => setSearchOpen(true)}
              >
                <Search size={15} />
                <span>{t('全站检索')}</span>
                <span className="kbd font-mono">Ctrl K</span>
              </button>

              <a
                href={SITE_META.githubRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="star-pill-btn"
                title={t(
                  `前往 GitHub 仓库点亮 Star 支持本站（当前 ★ ${githubStats.stars} Stars / ${githubStats.forks} Forks）`
                )}
              >
                <Star size={14} fill="currentColor" className="star-pill-icon" />
                <span>Star</span>
                <span className="star-pill-count font-mono">{githubStats.stars}</span>
              </a>

              <a
                href={SITE_META.githubRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="search-trigger"
                style={{ textDecoration: 'none' }}
                title={t('在 GitHub 上公开贡献、反馈或联系')}
              >
                <GitPullRequest size={15} />
                <span>{t('GitHub 贡献')}</span>
              </a>

              <div className="control-group" aria-label={t('阅读偏好设置')}>
                <button
                  type="button"
                  className="control-btn"
                  onClick={cycleTheme}
                  title={t('切换阅读主题：纸本 / 夜读 / 极简')}
                >
                  {state.theme === 'night' ? <Moon size={14} /> : <Sun size={14} />}
                  <span>{t(themeLabel)}</span>
                </button>
                <button
                  type="button"
                  className="control-btn"
                  onClick={cycleFont}
                  title={t('切换阅读字号')}
                >
                  <Type size={14} />
                  <span>{state.fontScale.toUpperCase()}</span>
                </button>
                <button
                  type="button"
                  className={`control-btn${state.scriptMode === 'hant' ? ' active' : ''}`}
                  onClick={() =>
                    setScriptMode(state.scriptMode === 'hans' ? 'hant' : 'hans')
                  }
                  title={t('切换简体 / 繁体显示')}
                >
                  {state.scriptMode === 'hans' ? '简/繁' : '繁/簡'}
                </button>
              </div>
            </div>
          </div>

          <nav className="site-nav" aria-label={t('主导航')}>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-tab${isActive ? ' active' : ''}`}
                  onClick={() => navigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon size={15} />
                  <span>{t(item.label)}</span>
                  {item.id === 'library' && state.listenedIds.length > 0 && (
                    <span className="nav-badge font-mono">{state.listenedIds.length}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="main-stage">
        <div className="container">
          {route === 'overview' && (
            <OverviewSection
              onNavigate={navigate}
              onOpenTourMap={handleOpenTourMap}
              onOpenSearch={() => setSearchOpen(true)}
              listenedCount={state.listenedIds.length}
              githubStats={githubStats}
              t={t}
            />
          )}
          {route === 'discography' && (
            <DiscographySection
              listenedIds={state.listenedIds}
              favoriteIds={state.favoriteIds}
              onToggleListened={toggleListened}
              onMarkManyListened={markManyListened}
              onToggleFavorite={toggleFavorite}
              initialFocusId={focusTargetId}
              t={t}
            />
          )}
          {route === 'tracks' && (
            <TracksSection
              key={sectionSeedQuery || 'tracks-default'}
              listenedIds={state.listenedIds}
              favoriteIds={state.favoriteIds}
              onToggleListened={toggleListened}
              onToggleFavorite={toggleFavorite}
              initialQuery={sectionSeedQuery}
              t={t}
            />
          )}
          {route === 'songwriting' && (
            <SongwritingSection
              key={sectionSeedQuery || 'songwriting-default'}
              initialQuery={sectionSeedQuery}
              t={t}
            />
          )}
          {route === 'tours' && (
            <ToursSection
              initialTourId={focusTargetId}
              initialQuery={sectionSeedQuery}
              initialFocusPreset={tourMapPreset}
              initialShowAllTours={tourShowAllSeed}
              navNonce={tourNavNonce}
              t={t}
            />
          )}
          {route === 'awards' && (
            <AwardsSection
              key={sectionSeedQuery || 'awards-default'}
              initialQuery={sectionSeedQuery}
              t={t}
            />
          )}
          {route === 'timeline' && <TimelineSection onNavigate={navigate} t={t} />}
          {route === 'briefs' && <BriefsSection t={t} />}
          {route === 'library' && (
            <LibrarySection
              state={state}
              onToggleFavorite={toggleFavorite}
              onSetNote={setNote}
              onImportJson={importJson}
              onClearProgress={clearProgress}
              t={t}
            />
          )}
          {route === 'compliance' && <ComplianceSection t={t} />}
        </div>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <strong className="font-serif" style={{ fontSize: '1rem', display: 'block', marginBottom: '0.45rem' }}>
                {t(SITE_META.title)} · {SITE_META.domain}
              </strong>
              <p style={{ margin: '0 0 0.5rem' }}>{t(SITE_META.mandatoryDisclaimer)}</p>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                {t('注：本站所列合规规范为通用公开风险梳理，不构成正式法律意见。')}
              </p>
            </div>
            <div>
              <strong style={{ display: 'block', marginBottom: '0.45rem' }}>{t('档案导航')}</strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.32rem' }}>
                <button type="button" className="btn btn-sm btn-ghost" style={{ justifyContent: 'flex-start', paddingLeft: 0 }} onClick={() => navigate('discography')}>
                  {t('15 张录音室专辑全集')}
                </button>
                <button type="button" className="btn btn-sm btn-ghost" style={{ justifyContent: 'flex-start', paddingLeft: 0 }} onClick={() => navigate('tours')}>
                  {t('世界巡回演唱会年表')}
                </button>
                <button type="button" className="btn btn-sm btn-ghost" style={{ justifyContent: 'flex-start', paddingLeft: 0 }} onClick={() => navigate('awards')}>
                  {t('金曲奖完整名录')}
                </button>
                <button type="button" className="btn btn-sm btn-ghost" style={{ justifyContent: 'flex-start', paddingLeft: 0 }} onClick={() => navigate('compliance')}>
                  {t('五项合规规范与架构白皮书')}
                </button>
              </div>
            </div>
            <div>
              <strong style={{ display: 'block', marginBottom: '0.45rem' }}>{t('公开贡献与 GitHub 联系')}</strong>
              <p style={{ margin: '0 0 0.5rem', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                {t('欢迎任何人通过 GitHub 提 PR 补充资料；联系站长、勘误或侵权下架均直接走 GitHub Issue（无需发邮件）：')}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.32rem', fontSize: '0.82rem' }}>
                <a
                  href={SITE_META.githubRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 600 }}
                >
                  {t(`GitHub 开源仓库（★ ${githubStats.stars} Stars · Fork / PR）`)}{' '}
                  <ExternalLink size={12} />
                </a>
                <a
                  href={SITE_META.githubCorrectionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                >
                  {t('提交资料补充 / 事实勘误（Issue）')} <ExternalLink size={12} />
                </a>
                <a
                  href={SITE_META.githubTakedownUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                >
                  {t('版权 / 侵权下架与合规联系（Issue）')} <ExternalLink size={12} />
                </a>
              </div>
              <div style={{ marginTop: '0.55rem', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                {t(`档案核对更新日期：${SITE_META.lastUpdated}`)}
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              {t('非官方个人资料整理站，与林俊杰本人及 JFJ Productions 无关')}
            </span>
            <span className="font-mono">
              Static Overseas Archive · Zero Ads · Zero Lyrics · Zero UGC
            </span>
          </div>
        </div>
      </footer>

      <SearchModal
        open={searchOpen}
        initialQuery={modalSeedQuery}
        onClose={() => {
          setSearchOpen(false);
          setModalSeedQuery('');
        }}
        onSelectHit={handleSelectSearchHit}
        t={t}
      />
    </div>
  );
}
export default App;
