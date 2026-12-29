import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { RouteId } from '../types/archive';
import { searchArchive, type SearchHit } from '../utils/searchEngine';

interface SearchModalProps {
  open: boolean;
  initialQuery?: string;
  onClose: () => void;
  onSelectHit: (hit: SearchHit) => void;
  t: (text: string) => string;
}

const QUICK_SUGGESTIONS = ['江南', '不为谁而作的歌', '愿与愁', 'Rise Without A Sound', '鸟巢', '金曲奖', '陈奕迅', '记得'];

export function SearchModal({ open, initialQuery = '', onClose, onSelectHit, t }: SearchModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const hits = useMemo(() => searchArchive(query, 40), [query]);

  useEffect(() => {
    if (open) {
      if (initialQuery) {
        setQuery(initialQuery);
      }
      setActiveIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open, initialQuery]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((prev) => (hits.length ? (prev + 1) % hits.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((prev) => (hits.length ? (prev - 1 + hits.length) % hits.length : 0));
      } else if (e.key === 'Enter' && hits[activeIdx]) {
        e.preventDefault();
        onSelectHit(hits[activeIdx]);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, hits, activeIdx, onClose, onSelectHit]);

  if (!open) return null;

  const grouped = new Map<SearchHit['group'], SearchHit[]>();
  for (const hit of hits) {
    const list = grouped.get(hit.group) ?? [];
    list.push(hit);
    grouped.set(hit.group, list);
  }

  let runningIndex = -1;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t('全站档案即时检索')}
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ background: 'var(--bg-elevated)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flex: 1 }}>
            <Search size={18} style={{ color: 'var(--ink-muted)', flexShrink: 0 }} />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('检索专辑、曲目、为他人创作、巡演场馆、金曲奖或年份（支持简繁互搜）…')}
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                width: '100%',
                fontSize: '0.96rem'
              }}
            />
          </div>
          <button
            type="button"
            className="icon-toggle"
            onClick={onClose}
            aria-label={t('关闭搜索')}
          >
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {!query.trim() ? (
            <div>
              <p style={{ margin: '0 0 0.75rem', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                {t('快捷检索建议（支持简体 / 繁体 / 英文自动匹配）：')}
              </p>
              <div className="pill-bar">
                {QUICK_SUGGESTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="pill"
                    onClick={() => setQuery(item)}
                  >
                    {t(item)}
                  </button>
                ))}
              </div>
              <p style={{ margin: '1rem 0 0', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                {t('提示：本站为纯文字客观资料目录，不提供歌词文本搜索或第三方网盘资源检索。')}
              </p>
            </div>
          ) : hits.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--ink-muted)' }}>
              {t('未在公开客观档案中找到匹配条目，请尝试更换曲名、专辑名、城市或年份关键词。')}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {Array.from(grouped.entries()).map(([groupName, groupHits]) => (
                <div key={groupName}>
                  <div
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      color: 'var(--ink-muted)',
                      padding: '0 0.5rem 0.35rem'
                    }}
                  >
                    {t(groupName)}（{groupHits.length}）
                  </div>
                  <div>
                    {groupHits.map((hit) => {
                      runningIndex += 1;
                      const isCurrent = runningIndex === activeIdx;
                      return (
                        <button
                          key={hit.id}
                          type="button"
                          className={`search-hit${isCurrent ? ' active' : ''}`}
                          onClick={() => {
                            onSelectHit(hit);
                            onClose();
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                              {t(hit.title)}
                            </div>
                            <div
                              style={{
                                fontSize: '0.8rem',
                                color: 'var(--ink-muted)',
                                marginTop: '0.15rem'
                              }}
                            >
                              {t(hit.subtitle)}
                            </div>
                          </div>
                          {hit.year && <span className="tag font-mono">{hit.year}</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export type SearchNavigateHandler = (route: RouteId, targetId?: string) => void;
