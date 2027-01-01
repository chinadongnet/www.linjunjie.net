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
  Music2,
  PenTool,
  Search,
  ShieldCheck,
  Star,
  Sun,
  Type,
  Volume2,
  VolumeX
} from 'lucide-react';
import { type MouseEvent as ReactMouseEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { AwardsSection } from './components/AwardsSection';
import { BriefsSection } from './components/BriefsSection';
import { ComplianceSection } from './components/ComplianceSection';
import { DiscographySection } from './components/DiscographySection';
import { LibrarySection } from './components/LibrarySection';
import { MusicTheorySection } from './components/MusicTheorySection';
import { OverviewSection } from './components/OverviewSection';
import { type PaletteCommand, SearchModal } from './components/SearchModal';
import { SongwritingSection } from './components/SongwritingSection';
import { TimelineSection } from './components/TimelineSection';
import { ToursSection } from './components/ToursSection';
import { buildUnifiedTracks, TracksSection } from './components/TracksSection';
import { TRACK_THEORY_PROFILES } from './data/musicTheory';
import { SITE_META } from './data/profile';
import {
  getRouteCanonicalUrl,
  getRouteMarkdownUrl,
  getRoutePath,
  parseRouteFromLocation,
  ROUTE_BY_ID,
  ROUTE_LIST
} from './data/routes';
import { CITY_COORDS, MACRO_REGIONS, type MapFocusPresetId } from './data/tourGeo';
import { useGithubStats } from './hooks/useGithubStats';
import { useLocalArchive } from './hooks/useLocalArchive';
import type { FontScale, RouteId, ThemeMode } from './types/archive';
import type { SearchHit } from './utils/searchEngine';
import { playSoundFx } from './utils/soundFx';
import { formatScript } from './utils/textNormalize';
import { runViewTransition } from './utils/viewTransitions';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const ROUTE_ICONS: Record<RouteId, typeof Home> = {
  overview: Home,
  discography: Disc3,
  tracks: ListMusic,
  theory: Music2,
  songwriting: PenTool,
  tours: Compass,
  awards: Award,
  timeline: Clock,
  briefs: FileText,
  library: BookmarkCheck,
  compliance: ShieldCheck
};

const NAV_ITEMS = ROUTE_LIST.map((item) => ({
  ...item,
  icon: ROUTE_ICONS[item.id]
}));

function readCurrentRoute(): RouteId {
  if (typeof window === 'undefined') return 'overview';
  return parseRouteFromLocation(window.location.pathname, window.location.hash).route;
}

function updateMetaTag(selector: string, content: string) {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) el.setAttribute('content', content);
}

function updateLinkTag(selector: string, attrs: Record<string, string>) {
  const el = document.querySelector<HTMLLinkElement>(selector);
  if (!el) return;
  for (const [key, val] of Object.entries(attrs)) {
    el.setAttribute(key, val);
  }
}

function readInitialSearchParam(): string {
  if (typeof window === 'undefined') return '';
  const directQ = new URLSearchParams(window.location.search).get('q')?.trim();
  if (directQ) return directQ;
  const { legacyQuery } = parseRouteFromLocation(window.location.pathname, window.location.hash);
  if (legacyQuery) {
    return new URLSearchParams(legacyQuery).get('q')?.trim() ?? '';
  }
  return '';
}

function isPlainLeftClick(e: ReactMouseEvent<HTMLAnchorElement>): boolean {
  return !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0);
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
    setSoundEnabled,
    importJson,
    clearProgress
  } = useLocalArchive();

  const githubStats = useGithubStats();
  const [route, setRoute] = useState<RouteId>(readCurrentRoute);
  const [modalSeedQuery, setModalSeedQuery] = useState<string>(readInitialSearchParam);
  const [searchOpen, setSearchOpen] = useState<boolean>(() => Boolean(readInitialSearchParam()));
  const [focusTargetId, setFocusTargetId] = useState<string | undefined>(undefined);
  const [sectionSeedQuery, setSectionSeedQuery] = useState('');
  const [tourMapPreset, setTourMapPreset] = useState<MapFocusPresetId>('world');
  const [tourViewMode, setTourViewMode] = useState<'flat' | 'globe'>('flat');
  const [tourShowAllSeed, setTourShowAllSeed] = useState(false);
  const [tourNavNonce, setTourNavNonce] = useState(0);
  const [deferredInstallPrompt, setDeferredInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const t = useCallback((text: string) => formatScript(text, state.scriptMode), [state.scriptMode]);

  useEffect(() => {
    const activeMeta = ROUTE_BY_ID[route] ?? ROUTE_BY_ID.overview;
    const pageName = t(activeMeta.label);
    const nextTitle =
      route === 'overview'
        ? `${t(SITE_META.title)} · ${t(SITE_META.subtitle)} | ${SITE_META.domain}`
        : `${pageName} · ${t(SITE_META.title)} | ${SITE_META.domain}`;
    const nextDesc = t(activeMeta.description);
    const canonicalUrl = getRouteCanonicalUrl(route);
    const markdownUrl = getRouteMarkdownUrl(route);

    document.title = nextTitle;
    updateMetaTag('meta[name="description"]', nextDesc);
    updateMetaTag('meta[name="keywords"]', activeMeta.keywords);
    updateMetaTag('meta[property="og:url"]', canonicalUrl);
    updateMetaTag('meta[property="og:title"]', nextTitle);
    updateMetaTag('meta[property="og:description"]', nextDesc);
    updateMetaTag('meta[name="twitter:title"]', nextTitle);
    updateMetaTag('meta[name="twitter:description"]', nextDesc);
    updateLinkTag('link[rel="canonical"]', { href: canonicalUrl });
    updateLinkTag('link[rel="alternate"][type="text/markdown"]', {
      href: markdownUrl,
      title: `Markdown 版 · ${pageName}`
    });
  }, [route, t]);

  useEffect(() => {
    const syncFromLocation = () => {
      const parsed = parseRouteFromLocation(window.location.pathname, window.location.hash);
      setRoute(parsed.route);
      if (parsed.shouldNormalizeUrl) {
        const nextPath = getRoutePath(parsed.route);
        const search = window.location.search || (parsed.legacyQuery ? `?${parsed.legacyQuery}` : '');
        window.history.replaceState(null, '', `${nextPath}${search}`);
      }
    };

    syncFromLocation();
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const handleInstallPwa = useCallback(async () => {
    if (!deferredInstallPrompt) return;
    await deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    setDeferredInstallPrompt(null);
  }, [deferredInstallPrompt]);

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
    const apply = () => {
      setRoute(nextRoute);
      setFocusTargetId(targetId);
      setSectionSeedQuery(seedQuery);
      if (nextRoute === 'tours') {
        setTourMapPreset('world');
        setTourViewMode('flat');
        setTourShowAllSeed(Boolean(!targetId && seedQuery));
        setTourNavNonce((n) => n + 1);
      }
      const targetPath = getRoutePath(nextRoute);
      if (
        window.location.pathname !== targetPath ||
        window.location.hash !== '' ||
        window.location.search !== ''
      ) {
        window.history.pushState(null, '', targetPath);
      }
    };
    runViewTransition(apply, { kind: 'route' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAnchorNav = useCallback(
    (e: ReactMouseEvent<HTMLAnchorElement>, targetRoute: RouteId) => {
      if (!isPlainLeftClick(e)) return;
      e.preventDefault();
      navigate(targetRoute);
    },
    [navigate]
  );

  const handleOpenTourMap = useCallback(
    (opts?: { city?: string; focusPreset?: MapFocusPresetId; viewMode?: 'flat' | 'globe' }) => {
      const city = opts?.city ?? '';
      let preset: MapFocusPresetId = opts?.focusPreset ?? 'world';
      if (city && !opts?.focusPreset) {
        const meta = CITY_COORDS[city];
        if (meta) {
          const macro = MACRO_REGIONS.find((m) => m.id === meta.macroRegion);
          if (macro) preset = macro.focusPreset;
        }
      }
      const apply = () => {
        setRoute('tours');
        setFocusTargetId(undefined);
        setSectionSeedQuery(city);
        setTourMapPreset(preset);
        setTourViewMode(opts?.viewMode ?? 'flat');
        setTourShowAllSeed(true);
        setTourNavNonce((n) => n + 1);
        const targetPath = getRoutePath('tours');
        if (
          window.location.pathname !== targetPath ||
          window.location.hash !== '' ||
          window.location.search !== ''
        ) {
          window.history.pushState(null, '', targetPath);
        }
      };
      runViewTransition(apply, { kind: 'route' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleToggleListenedWithFx = useCallback(
    (trackId: string) => {
      playSoundFx('check');
      toggleListened(trackId);
    },
    [toggleListened]
  );

  const handleToggleFavoriteWithFx = useCallback(
    (trackId: string) => {
      playSoundFx('favorite');
      toggleFavorite(trackId);
    },
    [toggleFavorite]
  );

  const handleSelectSearchHit = useCallback(
    (hit: SearchHit) => {
      navigate(hit.route, hit.targetId, hit.seedQuery ?? '');
    },
    [navigate]
  );

  const cycleTheme = useCallback(
    (e?: ReactMouseEvent<HTMLButtonElement>) => {
      const order: ThemeMode[] = ['paper', 'night', 'minimal'];
      const next = order[(order.indexOf(state.theme) + 1) % order.length];
      const origin = e
        ? { x: e.clientX || window.innerWidth - 80, y: e.clientY || 44 }
        : { x: window.innerWidth - 80, y: 44 };
      playSoundFx('theme');
      runViewTransition(
        () => {
          document.documentElement.setAttribute('data-theme', next);
          setTheme(next);
        },
        { kind: 'theme', origin }
      );
    },
    [state.theme, setTheme]
  );

  const cycleFont = useCallback(() => {
    const order: FontScale[] = ['sm', 'md', 'lg'];
    const next = order[(order.indexOf(state.fontScale) + 1) % order.length];
    setFontScale(next);
  }, [state.fontScale, setFontScale]);

  const toggleSound = useCallback(() => {
    const next = !state.soundEnabled;
    setSoundEnabled(next);
    if (next) playSoundFx('star', true);
  }, [state.soundEnabled, setSoundEnabled]);

  const themeLabel =
    state.theme === 'paper' ? '纸本' : state.theme === 'night' ? '夜读' : '极简';

  const paletteCommands = useMemo<PaletteCommand[]>(() => {
    const pickRandomUnlistened = () => {
      const all = buildUnifiedTracks();
      const listenedSet = new Set(state.listenedIds);
      const pool = all.filter((tr) => !listenedSet.has(tr.id));
      const candidates = pool.length > 0 ? pool : all;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      if (chosen) {
        playSoundFx('star');
        navigate('tracks', chosen.id, chosen.title);
      }
    };
    return [
      {
        id: 'cmd-random-track',
        label: '随机推荐一首未听曲目（听歌盲盒）',
        subtitle: `从 ${buildUnifiedTracks().length} 首编目曲目中随机抽取一首你尚未打卡的作品`,
        keywords: 'suiji random manghe blindbox 随机 盲盒 未听 推荐 抽歌',
        badge: '盲盒',
        action: pickRandomUnlistened
      },
      {
        id: 'cmd-music-theory',
        label: '浏览客观乐理元数据图谱（调性 / BPM / 音域 / 通用和声公式）',
        subtitle: `查看 ${TRACK_THEORY_PROFILES.length} 首代表作原调、拍号、人声音域跨度、乐器编制与抽象和弦色彩演示`,
        keywords: 'theory yueli bpm key yinvyu 乐理 调性 音域 拍号 和弦 和声 节拍器',
        badge: '乐理',
        action: () => navigate('theory')
      },
      {
        id: 'cmd-globe-3d',
        label: '打开 3D 可旋转巡演地球仪',
        subtitle: '切换至巡演年表 3D 正射投影地球仪，自由拨动查看五大洲 233 场足迹',
        keywords: '3d globe diqiuyi 地球 地球仪 巡演 地图 map',
        badge: '3D 地球',
        action: () => handleOpenTourMap({ viewMode: 'globe' })
      },
      {
        id: 'cmd-collab-graph',
        label: '探索华语乐坛协作关系星图',
        subtitle: '交互式力导向星图：浏览 146 首为他人创作与历年演唱会同台嘉宾',
        keywords: 'collab xingtu guanxi 星图 协作 关系 为他人创作 嘉宾',
        badge: '星图',
        action: () => navigate('songwriting')
      },
      {
        id: 'cmd-poster-png',
        label: '生成我的黑胶听歌档案卡（PNG 海报）',
        subtitle: '基于本地听歌进度即时绘制复古黑胶海报，支持一键下载或复制',
        keywords: 'poster card png haibao 海报 卡片 听歌 报告 导出',
        badge: 'PNG',
        action: () => navigate('library')
      },
      {
        id: 'cmd-cycle-theme',
        label: `切换阅读主题（当前：${themeLabel}）`,
        subtitle: '圆形波纹平滑切换 典藏纸本 / 玄墨夜读 / 纯白极简',
        keywords: 'theme dark night paper zhuti 主题 夜读 纸本 极简 暗色',
        badge: themeLabel,
        action: () => cycleTheme()
      },
      {
        id: 'cmd-toggle-script',
        label: `切换简体 / 繁体显示（当前：${state.scriptMode === 'hans' ? '简体' : '繁體'}）`,
        subtitle: '全局切换站内简体中文与繁体中文展示',
        keywords: 'script fantizi jianfan 简繁 繁体 简体',
        badge: state.scriptMode === 'hans' ? '简→繁' : '繁→简',
        action: () => setScriptMode(state.scriptMode === 'hans' ? 'hant' : 'hans')
      },
      {
        id: 'cmd-toggle-sound',
        label: state.soundEnabled ? '关闭典藏钢琴微声效' : '开启典藏钢琴微声效（Web Audio）',
        subtitle: '纯浏览器实时合成五声音阶泛音，零外部音频文件',
        keywords: 'sound audio sfx 声效 音效 静音 钢琴',
        badge: state.soundEnabled ? '已开启' : '静音中',
        action: toggleSound
      }
    ];
  }, [
    state.listenedIds,
    state.scriptMode,
    state.soundEnabled,
    themeLabel,
    navigate,
    handleOpenTourMap,
    cycleTheme,
    setScriptMode,
    toggleSound
  ]);

  return (
    <div className="app-shell">
      <div className="scroll-progress-bar" aria-hidden="true" />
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
            <a
              href={getRoutePath('overview')}
              className="brand-btn"
              onClick={(e) => handleAnchorNav(e, 'overview')}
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
            </a>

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
                  onClick={(e) => cycleTheme(e)}
                  title={t('切换阅读主题：纸本 / 夜读 / 极简（波纹过渡）')}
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
                <button
                  type="button"
                  className={`control-btn${state.soundEnabled ? ' active' : ''}`}
                  onClick={toggleSound}
                  title={t(
                    state.soundEnabled
                      ? '典藏钢琴微声效：已开启（点击静音）'
                      : '典藏钢琴微声效：默认静音（点击开启 Web Audio 合成声效）'
                  )}
                  aria-label={t(state.soundEnabled ? '关闭微声效' : '开启微声效')}
                >
                  {state.soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                </button>
              </div>
            </div>
          </div>

          <nav className="site-nav" aria-label={t('主导航')}>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = route === item.id;
              return (
                <a
                  key={item.id}
                  href={item.path}
                  className={`nav-tab${isActive ? ' active' : ''}`}
                  onClick={(e) => handleAnchorNav(e, item.id)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon size={15} />
                  <span>{t(item.label)}</span>
                  {item.id === 'library' && state.listenedIds.length > 0 && (
                    <span className="nav-badge font-mono">{state.listenedIds.length}</span>
                  )}
                </a>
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
              onToggleListened={handleToggleListenedWithFx}
              onMarkManyListened={markManyListened}
              onToggleFavorite={handleToggleFavoriteWithFx}
              onOpenTheory={(trackId) => navigate('theory', trackId)}
              initialFocusId={focusTargetId}
              t={t}
            />
          )}
          {route === 'tracks' && (
            <TracksSection
              key={sectionSeedQuery || 'tracks-default'}
              listenedIds={state.listenedIds}
              favoriteIds={state.favoriteIds}
              onToggleListened={handleToggleListenedWithFx}
              onToggleFavorite={handleToggleFavoriteWithFx}
              onOpenTheory={(trackId) => navigate('theory', trackId)}
              initialQuery={sectionSeedQuery}
              t={t}
            />
          )}
          {route === 'theory' && (
            <MusicTheorySection
              key={`${focusTargetId ?? ''}-${sectionSeedQuery}`}
              initialFocusId={focusTargetId}
              initialQuery={sectionSeedQuery}
              t={t}
            />
          )}
          {route === 'songwriting' && (
            <SongwritingSection
              key={sectionSeedQuery || 'songwriting-default'}
              initialQuery={sectionSeedQuery}
              onJumpToTourGuest={(artistKey) => navigate('tours', undefined, artistKey)}
              t={t}
            />
          )}
          {route === 'tours' && (
            <ToursSection
              initialTourId={focusTargetId}
              initialQuery={sectionSeedQuery}
              initialFocusPreset={tourMapPreset}
              initialViewMode={tourViewMode}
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
              onToggleFavorite={handleToggleFavoriteWithFx}
              onSetNote={setNote}
              onImportJson={importJson}
              onClearProgress={clearProgress}
              canInstallPwa={Boolean(deferredInstallPrompt)}
              onInstallPwa={handleInstallPwa}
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
                <a
                  href={getRoutePath('discography')}
                  className="btn btn-sm btn-ghost"
                  style={{ justifyContent: 'flex-start', paddingLeft: 0 }}
                  onClick={(e) => handleAnchorNav(e, 'discography')}
                >
                  {t('15 张录音室专辑全集')}
                </a>
                <a
                  href={getRoutePath('songwriting')}
                  className="btn btn-sm btn-ghost"
                  style={{ justifyContent: 'flex-start', paddingLeft: 0 }}
                  onClick={(e) => handleAnchorNav(e, 'songwriting')}
                >
                  {t('146 首为他人创作档案')}
                </a>
                <a
                  href={getRoutePath('tours')}
                  className="btn btn-sm btn-ghost"
                  style={{ justifyContent: 'flex-start', paddingLeft: 0 }}
                  onClick={(e) => handleAnchorNav(e, 'tours')}
                >
                  {t('233 场世界巡回演唱会年表')}
                </a>
                <a
                  href={getRoutePath('awards')}
                  className="btn btn-sm btn-ghost"
                  style={{ justifyContent: 'flex-start', paddingLeft: 0 }}
                  onClick={(e) => handleAnchorNav(e, 'awards')}
                >
                  {t('482 条奖项与金曲奖完整名录')}
                </a>
                <a
                  href={getRoutePath('theory')}
                  className="btn btn-sm btn-ghost"
                  style={{ justifyContent: 'flex-start', paddingLeft: 0 }}
                  onClick={(e) => handleAnchorNav(e, 'theory')}
                >
                  {t('客观乐理元数据图谱')}
                </a>
                <a
                  href={getRoutePath('compliance')}
                  className="btn btn-sm btn-ghost"
                  style={{ justifyContent: 'flex-start', paddingLeft: 0 }}
                  onClick={(e) => handleAnchorNav(e, 'compliance')}
                >
                  {t('五项合规规范与架构白皮书')}
                </a>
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
        commands={paletteCommands}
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
