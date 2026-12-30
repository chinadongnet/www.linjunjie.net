import { Download, Lock, Smartphone, Star, Trash2, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { STUDIO_ALBUMS } from '../data/discography';
import type { LocalArchiveState } from '../hooks/useLocalArchive';
import { ListeningCardGenerator } from './ListeningCardGenerator';
import { buildUnifiedTracks } from './TracksSection';

interface LibrarySectionProps {
  state: LocalArchiveState;
  onToggleFavorite: (id: string) => void;
  onSetNote: (id: string, note: string) => void;
  onImportJson: (raw: string) => { ok: boolean; message: string };
  onClearProgress: () => void;
  canInstallPwa?: boolean;
  onInstallPwa?: () => void;
  t: (text: string) => string;
}

export function LibrarySection({
  state,
  onToggleFavorite,
  onSetNote,
  onImportJson,
  onClearProgress,
  canInstallPwa = false,
  onInstallPwa,
  t
}: LibrarySectionProps) {
  const allTracks = useMemo(() => buildUnifiedTracks(), []);
  const trackMap = useMemo(() => new Map(allTracks.map((tr) => [tr.id, tr])), [allTracks]);
  const listenedSet = useMemo(() => new Set(state.listenedIds), [state.listenedIds]);
  const [feedback, setFeedback] = useState<string>('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const overallPct = allTracks.length
    ? Math.round((state.listenedIds.length / allTracks.length) * 100)
    : 0;

  const favoriteTracks = useMemo(
    () =>
      state.favoriteIds
        .map((id) => trackMap.get(id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [state.favoriteIds, trackMap]
  );

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      source: 'www.linjunjie.net (local-only archive)',
      listenedIds: state.listenedIds,
      favoriteIds: state.favoriteIds,
      notes: state.notes
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `linjunjie-archive-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback(t('已导出本地 JSON 备份文件。'));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = onImportJson(text);
    setFeedback(t(res.message));
    e.target.value = '';
  };

  return (
    <div>
      <header className="section-header">
        <div>
          <h1 className="section-title font-serif">{t('个人本地听歌清单')}</h1>
          <p className="section-desc">
            {t(
              '100% 运行于您的本地浏览器（localStorage）：无账号体系、无服务器数据库、无公开评论与社交广场。您可记录自己的听歌进度与私有听感备忘，并随时导出 JSON 备份。'
            )}
          </p>
        </div>
        <span className="tag tag-ok">
          <Lock size={13} /> {t('仅保存在本地浏览器 · 零云端上传')}
        </span>
      </header>

      <section className="metrics-grid">
        <div className="metric-card">
          <div className="metric-value font-mono">
            {state.listenedIds.length} / {allTracks.length}
          </div>
          <div className="metric-label">{t('已听曲目打卡')}</div>
          <div className="metric-sub font-mono">{overallPct}% {t('总档案完成度')}</div>
        </div>
        <div className="metric-card">
          <div className="metric-value font-mono">{favoriteTracks.length}</div>
          <div className="metric-label">{t('星标收藏曲目')}</div>
          <div className="metric-sub">{t('支持附加仅本人可见的本地备忘')}</div>
        </div>
        <div className="metric-card">
          <div className="metric-value font-mono">
            {
              STUDIO_ALBUMS.filter((a) => a.tracks.every((tr) => listenedSet.has(tr.id))).length
            }{' '}
            / {STUDIO_ALBUMS.length}
          </div>
          <div className="metric-label">{t('已全碟听完的正规专辑')}</div>
          <div className="metric-sub">{t('可在专辑详情页一键标记整张已听')}</div>
        </div>
      </section>

      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button type="button" className="btn btn-primary" onClick={handleExport}>
            <Download size={15} /> {t('导出本地进度 JSON')}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} /> {t('从 JSON 恢复备份')}
          </button>
          {canInstallPwa && onInstallPwa && (
            <button type="button" className="btn" onClick={onInstallPwa}>
              <Smartphone size={15} /> {t('安装离线 PWA 应用')}
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </div>

        <div>
          {!confirmReset ? (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setConfirmReset(true)}
            >
              <Trash2 size={14} /> {t('清空本地记录')}
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>
                {t('确认清空全部本地打卡与收藏？')}
              </span>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => {
                  onClearProgress();
                  setConfirmReset(false);
                  setFeedback(t('已清空本地浏览器内的打卡与收藏记录。'));
                }}
              >
                {t('确认清空')}
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setConfirmReset(false)}
              >
                {t('取消')}
              </button>
            </div>
          )}
        </div>
      </div>

      {feedback && (
        <div className="notice-banner" role="status">
          {feedback}
        </div>
      )}

      <div className="grid-2">
        <section className="panel">
          <h2 className="panel-title font-serif">{t('15 张正规专辑听歌进度矩阵')}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            {STUDIO_ALBUMS.map((album) => {
              const done = album.tracks.filter((tr) => listenedSet.has(tr.id)).length;
              const pct = Math.round((done / album.tracks.length) * 100);
              return (
                <div key={album.id}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.84rem',
                      marginBottom: '0.24rem'
                    }}
                  >
                    <span>
                      <span className="font-mono" style={{ color: 'var(--ink-muted)', marginRight: '0.45rem' }}>
                        {album.year}
                      </span>
                      <strong>《{t(album.title)}》</strong>
                    </span>
                    <span className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                      {done}/{album.tracks.length} ({pct}%)
                    </span>
                  </div>
                  <div className="progress-bar-track">
                    <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel">
          <h2 className="panel-title font-serif">
            <Star size={17} style={{ color: 'var(--gold)' }} />
            {t('我的星标收藏与私有备忘')}
          </h2>
          {favoriteTracks.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
              {t('您尚未收藏任何曲目。可在「专辑与作品全集」或「全曲目总索引」中点击星标图标添加。')}
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {favoriteTracks.map((tr) => (
                <div
                  key={tr.id}
                  style={{
                    padding: '0.8rem 0.9rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    background: 'var(--bg)'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.35rem'
                    }}
                  >
                    <div>
                      <strong>{t(tr.title)}</strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginLeft: '0.45rem' }}>
                        {t(tr.sourceTitle)} · {tr.year}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => onToggleFavorite(tr.id)}
                    >
                      {t('移除')}
                    </button>
                  </div>
                  <input
                    type="text"
                    className="input-box"
                    style={{ width: '100%', minWidth: 0, fontSize: '0.8rem', padding: '0.35rem 0.6rem' }}
                    value={state.notes[tr.id] ?? ''}
                    maxLength={200}
                    onChange={(e) => onSetNote(tr.id, e.target.value)}
                    placeholder={t('添加仅保存在本机的私人听感备忘（不上传服务器、限 200 字）…')}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <ListeningCardGenerator state={state} t={t} />
    </div>
  );
}
