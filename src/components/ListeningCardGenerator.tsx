import { Check, Copy, Download, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { STUDIO_ALBUMS } from '../data/discography';
import { ERA_LABELS } from '../data/profile';
import type { LocalArchiveState } from '../hooks/useLocalArchive';
import type { EraId, ThemeMode } from '../types/archive';
import { playSoundFx } from '../utils/soundFx';
import { buildUnifiedTracks } from './TracksSection';

interface ListeningCardGeneratorProps {
  state: LocalArchiveState;
  t: (text: string) => string;
}

const POSTER_W = 900;
const POSTER_H = 1180;

const POSTER_PALETTES: Record<
  ThemeMode,
  {
    name: string;
    bg: string;
    card: string;
    subtle: string;
    border: string;
    ink: string;
    secondary: string;
    muted: string;
    accent: string;
    gold: string;
    ok: string;
  }
> = {
  paper: {
    name: '典藏纸本',
    bg: '#f8f4ec',
    card: '#fffdf8',
    subtle: '#efe9dc',
    border: '#d6cbb6',
    ink: '#1a1815',
    secondary: '#4a453e',
    muted: '#726b60',
    accent: '#9f3e2b',
    gold: '#8c621d',
    ok: '#256449'
  },
  night: {
    name: '玄墨黑胶',
    bg: '#111216',
    card: '#171920',
    subtle: '#222632',
    border: '#323746',
    ink: '#eee9e0',
    secondary: '#c1bab0',
    muted: '#8e887e',
    accent: '#d89b52',
    gold: '#e0b464',
    ok: '#58b38a'
  },
  minimal: {
    name: '极简蓝调',
    bg: '#ffffff',
    card: '#f8fafc',
    subtle: '#edf2f7',
    border: '#cbd5e1',
    ink: '#0f172a',
    secondary: '#334155',
    muted: '#64748b',
    accent: '#1d4ed8',
    gold: '#9a6700',
    ok: '#15803d'
  }
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function ListeningCardGenerator({ state, t }: ListeningCardGeneratorProps) {
  const [posterTheme, setPosterTheme] = useState<ThemeMode>(state.theme);
  const [nickname, setNickname] = useState('JJ 音乐档案收藏家');
  const [statusMsg, setStatusMsg] = useState('');
  const [copiedImg, setCopiedImg] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const allTracks = useMemo(() => buildUnifiedTracks(), []);
  const listenedSet = useMemo(() => new Set(state.listenedIds), [state.listenedIds]);

  const stats = useMemo(() => {
    const total = allTracks.length;
    const listened = state.listenedIds.length;
    const pct = total ? Math.round((listened / total) * 100) : 0;
    const completedAlbums = STUDIO_ALBUMS.filter((a) =>
      a.tracks.every((tr) => listenedSet.has(tr.id))
    ).length;

    const eraHits: Record<EraId, number> = {
      'pre-debut': 0,
      'ocean-butterflies': 0,
      warner: 0,
      independent: 0
    };
    for (const album of STUDIO_ALBUMS) {
      for (const tr of album.tracks) {
        if (listenedSet.has(tr.id)) eraHits[album.era] += 1;
      }
    }
    const topEraEntry = (Object.entries(eraHits) as [EraId, number][]).sort((a, b) => b[1] - a[1])[0];
    const topEraLabel =
      topEraEntry && topEraEntry[1] > 0 ? ERA_LABELS[topEraEntry[0]].label : '待开启听歌打卡';

    const trackMap = new Map(allTracks.map((tr) => [tr.id, tr]));
    const favorites = state.favoriteIds
      .map((id) => trackMap.get(id))
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .slice(0, 6);

    const albums = STUDIO_ALBUMS.map((album) => {
      const done = album.tracks.filter((tr) => listenedSet.has(tr.id)).length;
      return {
        title: album.title,
        year: album.year,
        done,
        total: album.tracks.length,
        pct: Math.round((done / album.tracks.length) * 100),
        accentHue: album.accentHue
      };
    });

    return { total, listened, pct, completedAlbums, topEraLabel, favorites, albums };
  }, [allTracks, listenedSet, state.listenedIds.length, state.favoriteIds]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pal = POSTER_PALETTES[posterTheme];
    canvas.width = POSTER_W;
    canvas.height = POSTER_H;

    // 背景
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, POSTER_W, POSTER_H);

    // 顶部三色装饰线
    const topGrad = ctx.createLinearGradient(0, 0, POSTER_W, 0);
    topGrad.addColorStop(0, pal.accent);
    topGrad.addColorStop(0.5, pal.gold);
    topGrad.addColorStop(1, pal.accent);
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, POSTER_W, 10);

    // 外双框典藏边框
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 28, 32, POSTER_W - 56, POSTER_H - 64, 18);
    ctx.stroke();
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, 36, 40, POSTER_W - 72, POSTER_H - 80, 14);
    ctx.stroke();

    // 报头文字
    ctx.fillStyle = pal.accent;
    ctx.font = '700 16px ui-monospace, Consolas, monospace';
    ctx.fillText('WWW.LINJUNJIE.NET · PERSONAL VINYL ARCHIVE CARD', 66, 90);

    ctx.fillStyle = pal.ink;
    ctx.font = '700 40px "Songti SC", "Noto Serif SC", Georgia, serif';
    ctx.fillText(t('林俊杰音乐听歌年鉴'), 66, 144);

    const displayName = (nickname.trim() || 'JJ 音乐档案收藏家').slice(0, 24);
    const today = new Date().toISOString().slice(0, 10);
    ctx.fillStyle = pal.secondary;
    ctx.font = '500 20px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`${t(displayName)}  ·  ${today}`, 66, 184);

    // 右上角程序化黑胶进度徽章
    const vx = 744;
    const vy = 136;
    const vr = 72;
    ctx.save();
    ctx.beginPath();
    ctx.arc(vx, vy, vr, 0, Math.PI * 2);
    ctx.fillStyle = posterTheme === 'night' ? '#090a0d' : '#1b1917';
    ctx.fill();
    for (const rGroove of [58, 48, 38]) {
      ctx.beginPath();
      ctx.arc(vx, vy, rGroove, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.13)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    // 进度金环
    ctx.beginPath();
    ctx.arc(vx, vy, vr - 5, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * Math.max(4, stats.pct)) / 100);
    ctx.strokeStyle = pal.gold;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();
    // 唱片中心签
    ctx.beginPath();
    ctx.arc(vx, vy, 26, 0, Math.PI * 2);
    ctx.fillStyle = pal.accent;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 17px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${stats.pct}%`, vx, vy);
    ctx.restore();

    // 4 格核心指标卡片
    const kpis = [
      { label: t('已听打卡曲目'), value: `${stats.listened} / ${stats.total}` },
      { label: t('全碟完听专辑'), value: `${stats.completedAlbums} / 15` },
      { label: t('星标收藏曲目'), value: `${state.favoriteIds.length} ${t('首')}` },
      { label: t('最常听时期'), value: t(stats.topEraLabel) }
    ];
    const cardGap = 16;
    const cardW = (POSTER_W - 132 - cardGap * 3) / 4;
    kpis.forEach((item, idx) => {
      const x = 66 + idx * (cardW + cardGap);
      const y = 230;
      drawRoundedRect(ctx, x, y, cardW, 92, 12);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = pal.muted;
      ctx.font = '600 14px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText(item.label, x + 16, y + 32);

      ctx.fillStyle = pal.ink;
      ctx.font =
        idx === 3
          ? '700 19px "PingFang SC", "Microsoft YaHei", sans-serif'
          : '700 24px ui-monospace, Consolas, monospace';
      ctx.fillText(item.value, x + 16, y + 68);
    });

    // 15 张正规专辑听歌矩阵标题
    ctx.fillStyle = pal.ink;
    ctx.font = '700 22px "Songti SC", "Noto Serif SC", Georgia, serif';
    ctx.fillText(t('15 张正规录音室专辑打卡进度（2003—2023）'), 66, 372);

    // 3 列 × 5 行 专辑进度卡片
    const colGap = 18;
    const rowGap = 14;
    const colW = (POSTER_W - 132 - colGap * 2) / 3;
    const rowH = 82;
    stats.albums.forEach((alb, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = 66 + col * (colW + colGap);
      const y = 394 + row * (rowH + rowGap);

      drawRoundedRect(ctx, x, y, colW, rowH, 10);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.strokeStyle = alb.pct === 100 ? pal.ok : pal.border;
      ctx.lineWidth = alb.pct === 100 ? 1.8 : 1;
      ctx.stroke();

      // 左侧专辑色条
      drawRoundedRect(ctx, x, y, 6, rowH, 4);
      ctx.fillStyle = alb.accentHue;
      ctx.fill();

      ctx.fillStyle = pal.muted;
      ctx.font = '600 13px ui-monospace, Consolas, monospace';
      ctx.fillText(`${alb.year}`, x + 18, y + 25);

      ctx.fillStyle = alb.pct === 100 ? pal.ok : pal.muted;
      ctx.textAlign = 'right';
      ctx.fillText(`${alb.done}/${alb.total}`, x + colW - 14, y + 25);
      ctx.textAlign = 'left';

      ctx.fillStyle = pal.ink;
      ctx.font = '700 16px "PingFang SC", "Microsoft YaHei", sans-serif';
      const titleText = `《${t(alb.title)}》`;
      ctx.fillText(titleText.length > 12 ? `${titleText.slice(0, 11)}…》` : titleText, x + 16, y + 49);

      // 进度槽
      const barX = x + 18;
      const barY = y + 62;
      const barW = colW - 32;
      drawRoundedRect(ctx, barX, barY, barW, 8, 4);
      ctx.fillStyle = pal.subtle;
      ctx.fill();
      if (alb.pct > 0) {
        drawRoundedRect(ctx, barX, barY, Math.max(8, (barW * alb.pct) / 100), 8, 4);
        ctx.fillStyle = alb.pct === 100 ? pal.ok : alb.accentHue;
        ctx.fill();
      }
    });

    // 我的星标收藏精选区
    const favTop = 894;
    drawRoundedRect(ctx, 66, favTop, POSTER_W - 132, 168, 12);
    ctx.fillStyle = pal.card;
    ctx.fill();
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = pal.gold;
    ctx.font = '700 17px "Songti SC", "Noto Serif SC", Georgia, serif';
    ctx.fillText(t('★ 我的星标收藏代表作'), 88, favTop + 34);

    if (stats.favorites.length === 0) {
      ctx.fillStyle = pal.muted;
      ctx.font = '500 16px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText(
        t('暂未添加星标曲目 — 前往「专辑全集」或「全曲目索引」点亮你最爱的林俊杰歌曲'),
        88,
        favTop + 88
      );
      ctx.fillText(t('每一首打勾与星标都会实时绘制到这张专属黑胶档案卡上。'), 88, favTop + 120);
    } else {
      stats.favorites.forEach((fav, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const fx = 88 + col * 372;
        const fy = favTop + 72 + row * 34;
        ctx.fillStyle = pal.ink;
        ctx.font = '600 16px "PingFang SC", "Microsoft YaHei", sans-serif';
        const line = `${idx + 1}. 《${t(fav.title)}》`;
        ctx.fillText(line.length > 18 ? `${line.slice(0, 17)}…` : line, fx, fy);
        ctx.fillStyle = pal.muted;
        ctx.font = '500 13px ui-monospace, Consolas, monospace';
        ctx.fillText(`${fav.year}`, fx + 292, fy);
      });
    }

    // 底部印记
    ctx.fillStyle = pal.muted;
    ctx.font = '500 14px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(
      t('纯本地浏览器即时渲染 · 零云端上传 · 非官方纯文字音乐资料整理站'),
      66,
      POSTER_H - 64
    );
    ctx.textAlign = 'right';
    ctx.fillStyle = pal.accent;
    ctx.font = '700 15px ui-monospace, Consolas, monospace';
    ctx.fillText('www.linjunjie.net', POSTER_W - 66, POSTER_H - 64);
    ctx.textAlign = 'left';
  }, [posterTheme, nickname, stats, state.favoriteIds.length, t]);

  const handleDownloadPng = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    playSoundFx('star');
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `linjunjie-listening-card-${new Date().toISOString().slice(0, 10)}.png`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg(t('已导出 900×1180 高清黑胶听歌档案卡 PNG！'));
    }, 'image/png');
  }, [t]);

  const handleCopyPng = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        if (navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          playSoundFx('check');
          setCopiedImg(true);
          setStatusMsg(t('高清海报已复制至剪贴板，可直接粘贴发送！'));
          window.setTimeout(() => setCopiedImg(false), 2200);
          return;
        }
      } catch {
        // 降级为直接下载
      }
      handleDownloadPng();
    }, 'image/png');
  }, [handleDownloadPng, t]);

  return (
    <section className="panel poster-gen-panel" style={{ marginTop: '1.25rem' }}>
      <div className="tour-map-header" style={{ marginBottom: '0.9rem' }}>
        <div>
          <div className="tour-map-kicker font-mono">
            <Sparkles size={13} />
            <span>{t('LOCAL CANVAS POSTER · 零上传高清海报生成器')}</span>
          </div>
          <h2 className="panel-title font-serif" style={{ margin: '0.15rem 0 0.2rem' }}>
            {t('生成我的黑胶听歌档案卡（一键导出 PNG）')}
          </h2>
          <p className="tour-map-sub">
            {t(
              '基于你本地浏览器中的听歌打卡与收藏数据，使用纯 Canvas 2D 实时绘制复古黑胶排版报告卡，完全离线渲染，零服务器上传。'
            )}
          </p>
        </div>
      </div>

      <div className="poster-gen-grid">
        <div className="poster-controls">
          <div className="poster-field">
            <label htmlFor="poster-nickname" className="map-drawer-label" style={{ display: 'block' }}>
              {t('自定义档案署名（仅保存在本机绘制，最多 24 字）')}
            </label>
            <input
              id="poster-nickname"
              type="text"
              className="input-box"
              style={{ width: '100%' }}
              maxLength={24}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder={t('例如：十年林迷 · 台北场见')}
            />
          </div>

          <div className="poster-field">
            <div className="map-drawer-label">{t('海报纸张 / 黑胶配色风格')}</div>
            <div className="pill-bar">
              {(['paper', 'night', 'minimal'] as ThemeMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`pill${posterTheme === mode ? ' active' : ''}`}
                  onClick={() => {
                    setPosterTheme(mode);
                    playSoundFx('nav');
                  }}
                >
                  {t(POSTER_PALETTES[mode].name)}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', marginTop: '0.4rem' }}>
            <button type="button" className="btn btn-primary" onClick={handleDownloadPng}>
              <Download size={15} />
              <span>{t('下载高清 PNG 海报')}</span>
            </button>
            <button type="button" className="btn" onClick={handleCopyPng}>
              {copiedImg ? <Check size={15} /> : <Copy size={15} />}
              <span>{t(copiedImg ? '已复制图片' : '复制图片到剪贴板')}</span>
            </button>
          </div>

          {statusMsg && (
            <div className="poster-status-note" role="status">
              {statusMsg}
            </div>
          )}

          <p style={{ margin: '0.5rem 0 0', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            {t('提示：先在「专辑全集」或「全曲目索引」打勾已听曲目与星标，再回到此处，右上角黑胶金环与 15 张专辑进度条将即时同步刷新。')}
          </p>
        </div>

        <div className="poster-preview-wrap">
          <canvas
            ref={canvasRef}
            className="poster-preview-canvas"
            aria-label={t('林俊杰个人黑胶听歌档案卡实时预览')}
          />
        </div>
      </div>
    </section>
  );
}
