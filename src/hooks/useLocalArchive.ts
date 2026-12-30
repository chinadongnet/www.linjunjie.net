import { useCallback, useEffect, useState } from 'react';
import type { FontScale, ScriptMode, ThemeMode } from '../types/archive';
import { setSoundFxEnabled } from '../utils/soundFx';

const STORAGE_KEY = 'linjunjie_text_archive_v1';

export interface LocalArchiveState {
  listenedIds: string[];
  favoriteIds: string[];
  notes: Record<string, string>;
  theme: ThemeMode;
  fontScale: FontScale;
  scriptMode: ScriptMode;
  soundEnabled: boolean;
}

const DEFAULT_STATE: LocalArchiveState = {
  listenedIds: [],
  favoriteIds: [],
  notes: {},
  theme: 'paper',
  fontScale: 'md',
  scriptMode: 'hans',
  soundEnabled: false
};

function readInitialState(): LocalArchiveState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<LocalArchiveState>;
    return {
      listenedIds: Array.isArray(parsed.listenedIds) ? parsed.listenedIds.filter((x) => typeof x === 'string') : [],
      favoriteIds: Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds.filter((x) => typeof x === 'string') : [],
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
      theme: parsed.theme === 'night' || parsed.theme === 'minimal' ? parsed.theme : 'paper',
      fontScale: parsed.fontScale === 'sm' || parsed.fontScale === 'lg' ? parsed.fontScale : 'md',
      scriptMode: parsed.scriptMode === 'hant' ? 'hant' : 'hans',
      soundEnabled: Boolean(parsed.soundEnabled)
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useLocalArchive() {
  const [state, setState] = useState<LocalArchiveState>(readInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // 忽略浏览器隐私模式下的本地存储写入异常
    }
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.setAttribute('data-font-scale', state.fontScale);
    document.documentElement.setAttribute('lang', state.scriptMode === 'hant' ? 'zh-Hant' : 'zh-Hans');
    setSoundFxEnabled(state.soundEnabled);
  }, [state]);

  const toggleListened = useCallback((trackId: string) => {
    setState((prev) => {
      const exists = prev.listenedIds.includes(trackId);
      return {
        ...prev,
        listenedIds: exists
          ? prev.listenedIds.filter((id) => id !== trackId)
          : [...prev.listenedIds, trackId]
      };
    });
  }, []);

  const markManyListened = useCallback((trackIds: string[], listened: boolean) => {
    setState((prev) => {
      const next = new Set(prev.listenedIds);
      for (const id of trackIds) {
        if (listened) next.add(id);
        else next.delete(id);
      }
      return { ...prev, listenedIds: Array.from(next) };
    });
  }, []);

  const toggleFavorite = useCallback((trackId: string) => {
    setState((prev) => {
      const exists = prev.favoriteIds.includes(trackId);
      return {
        ...prev,
        favoriteIds: exists
          ? prev.favoriteIds.filter((id) => id !== trackId)
          : [...prev.favoriteIds, trackId]
      };
    });
  }, []);

  const setNote = useCallback((trackId: string, note: string) => {
    setState((prev) => {
      const trimmed = note.slice(0, 200);
      const nextNotes = { ...prev.notes };
      if (!trimmed.trim()) delete nextNotes[trackId];
      else nextNotes[trackId] = trimmed;
      return { ...prev, notes: nextNotes };
    });
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const setFontScale = useCallback((fontScale: FontScale) => {
    setState((prev) => ({ ...prev, fontScale }));
  }, []);

  const setScriptMode = useCallback((scriptMode: ScriptMode) => {
    setState((prev) => ({ ...prev, scriptMode }));
  }, []);

  const setSoundEnabled = useCallback((soundEnabled: boolean) => {
    setSoundFxEnabled(soundEnabled);
    setState((prev) => ({ ...prev, soundEnabled }));
  }, []);

  const importJson = useCallback((rawJson: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<LocalArchiveState>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, message: 'JSON 格式无效，请检查导入文件内容。' };
      }
      setState((prev) => ({
        ...prev,
        listenedIds: Array.isArray(parsed.listenedIds)
          ? parsed.listenedIds.filter((x): x is string => typeof x === 'string')
          : prev.listenedIds,
        favoriteIds: Array.isArray(parsed.favoriteIds)
          ? parsed.favoriteIds.filter((x): x is string => typeof x === 'string')
          : prev.favoriteIds,
        notes:
          parsed.notes && typeof parsed.notes === 'object'
            ? Object.fromEntries(
                Object.entries(parsed.notes)
                  .filter(([k, v]) => typeof k === 'string' && typeof v === 'string')
                  .map(([k, v]) => [k, (v as string).slice(0, 200)])
              )
            : prev.notes
      }));
      return { ok: true, message: '已成功恢复本地听歌打卡与收藏记录。' };
    } catch {
      return { ok: false, message: '解析 JSON 失败，请确认为本站导出的备份文件。' };
    }
  }, []);

  const clearProgress = useCallback(() => {
    setState((prev) => ({ ...prev, listenedIds: [], favoriteIds: [], notes: {} }));
  }, []);

  return {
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
  };
}
