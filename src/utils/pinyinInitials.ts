import { normalizeForSearch } from './textNormalize';

/**
 * 零依赖中文拼音首字母提取引擎：
 * 基于浏览器内置 Intl.Collator('zh-Hans-CN-u-co-pinyin') 的 23 声母临界字二分查找，
 * 并针对华语音乐常见多音字（如 乐/重/长/调/行/藏）补齐双首字母变体，
 * 支持诸如 jn->江南、xlaq->修炼爱情、cyx->陈奕迅、nc->鸟巢、cskl/zskl->重拾快乐 瞬时匹配。
 */
const PINYIN_BOUNDARIES: [string, string][] = [
  ['阿', 'a'],
  ['芭', 'b'],
  ['擦', 'c'],
  ['搭', 'd'],
  ['蛾', 'e'],
  ['发', 'f'],
  ['噶', 'g'],
  ['哈', 'h'],
  ['击', 'j'],
  ['喀', 'k'],
  ['拉', 'l'],
  ['妈', 'm'],
  ['拿', 'n'],
  ['哦', 'o'],
  ['啪', 'p'],
  ['期', 'q'],
  ['然', 'r'],
  ['撒', 's'],
  ['塌', 't'],
  ['挖', 'w'],
  ['昔', 'x'],
  ['压', 'y'],
  ['匝', 'z']
];

const POLYPHONE_ALT: Record<string, string> = {
  乐: 'y',
  重: 'c',
  长: 'z',
  调: 'd',
  行: 'h',
  藏: 'c',
  弹: 't',
  传: 'c',
  还: 'h',
  为: 'w',
  朝: 'z'
};

let collator: Intl.Collator | null = null;
const charCache = new Map<string, string>();

function getCollator(): Intl.Collator | null {
  if (collator) return collator;
  try {
    collator = new Intl.Collator('zh-Hans-CN-u-co-pinyin');
    return collator;
  } catch {
    return null;
  }
}

function getCharInitial(ch: string): string {
  const cached = charCache.get(ch);
  if (cached !== undefined) return cached;
  if (/^[a-z0-9]$/i.test(ch)) {
    const low = ch.toLowerCase();
    charCache.set(ch, low);
    return low;
  }
  if (!/[\u4e00-\u9fff]/.test(ch)) {
    charCache.set(ch, '');
    return '';
  }
  const col = getCollator();
  if (!col) {
    charCache.set(ch, '');
    return '';
  }
  let lo = 0;
  let hi = PINYIN_BOUNDARIES.length - 1;
  let ans = '';
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (col.compare(ch, PINYIN_BOUNDARIES[mid][0]) >= 0) {
      ans = PINYIN_BOUNDARIES[mid][1];
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  charCache.set(ch, ans);
  return ans;
}

/** 提取字符串的紧凑拼音首字母（若有常见音乐多音字则附加一份替代首字母串） */
export function buildPinyinInitials(input: string): string {
  const normalized = normalizeForSearch(input);
  let primary = '';
  let alt = '';
  let hasAlt = false;

  for (const ch of normalized) {
    if (ch === ' ') {
      primary += ' ';
      alt += ' ';
      continue;
    }
    const init = getCharInitial(ch);
    if (!init) continue;
    primary += init;
    const altChar = POLYPHONE_ALT[ch];
    if (altChar && altChar !== init) {
      alt += altChar;
      hasAlt = true;
    } else {
      alt += init;
    }
  }

  return hasAlt ? `${primary} ${alt}` : primary;
}
