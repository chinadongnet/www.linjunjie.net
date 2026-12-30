import { Command, Search, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { RouteId } from '../types/archive';
import { buildPinyinInitials } from '../utils/pinyinInitials';
import { searchArchive, type SearchHit } from '../utils/searchEngine';
import { playSoundFx } from '../utils/soundFx';
import { normalizeForSearch } from '../utils/textNormalize';

export interface PaletteCommand {
  id: string;
  label: string;
  subtitle: string;
  keywords: string;
  badge?: string;
  action: () => void;
}

interface SearchModalProps {
  open: boolean;
  initialQuery?: string;
  commands?: PaletteCommand[];
  onClose: () => void;
  onSelectHit: (hit: SearchHit) => void;
  t: (text: string) => string;
}

const QUICK_SUGGESTIONS = [
  '江南',
  'jn',
  'xlaq',
  '不为谁而作的歌',
  '愿与愁',
  '鸟巢',
  '金曲奖',
  'cyx',
  '新加坡'
];

export function SearchModal({
  open,
  initialQuery = '',
  commands = [],
  onClose,
  onSelectHit,
  t
}: SearchModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const isCommandPrefix = query.trim().startsWith('>');
  const cleanQuery = isCommandPrefix ? query.trim().slice(1).trim() : query.trim();

  const matchedCommands = useMemo(() => {
    if (!commands.length) return [];
    if (!cleanQuery) return commands;
    const q = normalizeForSearch(cleanQuery);
    return commands.filter((cmd) => {
      const hay = normalizeForSearch(`${cmd.label} ${cmd.subtitle} ${cmd.keywords}`);
      const py = buildPinyinInitials(`${cmd.label} ${cmd.keywords}`);
      return hay.includes(q) || (/^[a-z]{2,}$/.test(q) && py.includes(q));
    });
  }, [commands, cleanQuery]);

  const hits = useMemo(
    () => (isCommandPrefix ? [] : searchArchive(cleanQuery, 38)),
    [isCommandPrefix, cleanQuery]
  );

  // 统一上下键可导航列表：有输入时先展示匹配命令（或全部命令当 > 开头），再展示检索结果
  const navigableItems = useMemo(() => {
    const items: ({ kind: 'cmd'; cmd: PaletteCommand } | { kind: 'hit'; hit: SearchHit })[] = [];
    if (!cleanQuery || isCommandPrefix || matchedCommands.length > 0) {
      const cmdsToShow = !cleanQuery ? commands : matchedCommands.slice(0, isCommandPrefix ? 12 : 4);
      for (const cmd of cmdsToShow) items.push({ kind: 'cmd', cmd });
    }
    for (const hit of hits) items.push({ kind: 'hit', hit });
    return items;
  }, [cleanQuery, isCommandPrefix, commands, matchedCommands, hits]);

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
        setActiveIdx((prev) => (navigableItems.length ? (prev + 1) % navigableItems.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((prev) =>
          navigableItems.length ? (prev - 1 + navigableItems.length) % navigableItems.length : 0
        );
      } else if (e.key === 'Enter' && navigableItems[activeIdx]) {
        e.preventDefault();
        const chosen = navigableItems[activeIdx];
        playSoundFx('nav');
        if (chosen.kind === 'cmd') {
          onClose();
          chosen.cmd.action();
        } else {
          onSelectHit(chosen.hit);
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, navigableItems, activeIdx, onClose, onSelectHit]);

  if (!open) return null;

  const visibleCommands = !cleanQuery
    ? commands
    : matchedCommands.slice(0, isCommandPrefix ? 12 : 4);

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
      aria-label={t('全站命令面板与即时检索')}
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ background: 'var(--bg-elevated)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flex: 1 }}>
            {isCommandPrefix ? (
              <Command size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} />
            ) : (
              <Search size={18} style={{ color: 'var(--ink-muted)', flexShrink: 0 }} />
            )}
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(
                '搜专辑/曲目/场馆/嘉宾，支持拼音首字母（如 jn / xlaq），输入 > 唤起快捷命令…'
              )}
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                width: '100%',
                fontSize: '0.95rem'
              }}
            />
          </div>
          <button
            type="button"
            className="icon-toggle"
            onClick={onClose}
            aria-label={t('关闭命令面板')}
          >
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {!cleanQuery && !isCommandPrefix && (
            <div style={{ marginBottom: '1rem' }}>
              <p style={{ margin: '0 0 0.65rem', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                {t('快捷检索建议（原生支持简体 / 繁体 / 拼音首字母直出，如 jn → 江南、cyx → 陈奕迅）：')}
              </p>
              <div className="pill-bar">
                {QUICK_SUGGESTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="pill pill-compact"
                    onClick={() => setQuery(item)}
                  >
                    {t(item)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {visibleCommands.length > 0 && (
            <div style={{ marginBottom: hits.length > 0 ? '1rem' : 0 }}>
              <div
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: 'var(--accent)',
                  padding: '0 0.5rem 0.35rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <Sparkles size={12} />
                <span>{t('快捷命令与探索动作')}</span>
              </div>
              <div>
                {visibleCommands.map((cmd) => {
                  runningIndex += 1;
                  const isCurrent = runningIndex === activeIdx;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      className={`search-hit${isCurrent ? ' active' : ''}`}
                      onClick={() => {
                        playSoundFx('nav');
                        onClose();
                        cmd.action();
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t(cmd.label)}</div>
                        <div
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--ink-muted)',
                            marginTop: '0.12rem'
                          }}
                        >
                          {t(cmd.subtitle)}
                        </div>
                      </div>
                      {cmd.badge && <span className="tag tag-accent font-mono">{t(cmd.badge)}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {cleanQuery && !isCommandPrefix && hits.length === 0 && visibleCommands.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--ink-muted)' }}>
              {t('未在公开客观档案中找到匹配条目，请尝试更换曲名、拼音首字母、城市或年份关键词。')}
            </div>
          ) : (
            hits.length > 0 && (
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
                              playSoundFx('nav');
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
            )
          )}

          <div
            style={{
              marginTop: '0.9rem',
              paddingTop: '0.65rem',
              borderTop: '1px solid var(--border)',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: '0.5rem',
              fontSize: '0.74rem',
              color: 'var(--ink-muted)'
            }}
          >
            <span>{t('↑↓ 移动 · Enter 执行 · Esc 关闭 · 输入 > 仅筛选命令')}</span>
            <span>{t('纯文字客观目录 · 零歌词与盗版检索')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export type SearchNavigateHandler = (route: RouteId, targetId?: string) => void;
