import { Compass, Sparkles, Users, X } from 'lucide-react';
import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { SONGWRITING_CREDITS } from '../data/songwriting';
import { CONCERT_TOURS, GUEST_APPEARANCES } from '../data/tours';
import { playSoundFx } from '../utils/soundFx';

interface CollabGraphProps {
  onFilterSongwriting: (artistKeyword: string) => void;
  onJumpToTourGuest?: (artistKeyword: string) => void;
  t: (text: string) => string;
}

type FilterMode = 'all' | 'dual' | 'songwriting' | 'stage';

interface CollabNodeData {
  name: string;
  queryKey: string;
  songs: { year: number; title: string; roles: string[] }[];
  stageMoments: { date: string; context: string }[];
  totalWeight: number;
  kind: 'dual' | 'songwriting' | 'stage';
}

interface SimNode extends CollabNodeData {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  orbitRx: number;
  orbitRy: number;
}

function normalizeArtistName(raw: string): string | null {
  const cleaned = raw
    .replace(/（[^）]*）/g, '')
    .replace(/\([^)]*\)/g, '')
    .trim();
  if (!cleaned || cleaned === '林俊杰' || cleaned === 'JJ' || cleaned === '群星' || cleaned.length > 22) {
    return null;
  }
  if (/jasmine\s*sokko|楚晴/i.test(cleaned)) return 'Jasmine Sokko 楚晴';
  if (/阿信|五月天/.test(cleaned)) return '五月天 / 阿信';
  if (/蔡宥绮/.test(cleaned)) return '蔡宥绮';
  if (/张惠妹|阿妹/.test(cleaned)) return '张惠妹';
  if (/孙燕姿/.test(cleaned)) return '孙燕姿';
  if (/周杰伦/.test(cleaned)) return '周杰伦';
  if (/林志颖/.test(cleaned)) return '林志颖';
  if (/陈奕迅/.test(cleaned)) return '陈奕迅';
  if (/王心凌/.test(cleaned)) return '王心凌';
  if (/蔡依林/.test(cleaned)) return '蔡依林';
  if (/萧敬腾/.test(cleaned)) return '萧敬腾';
  if (/张怀秋|怀秋/.test(cleaned)) return '张怀秋';
  if (/阿杜/.test(cleaned)) return '阿杜';
  if (/陶喆/.test(cleaned)) return '陶喆';
  if (/邓紫棋|G\.E\.M/i.test(cleaned)) return '邓紫棋';
  if (/王力宏/.test(cleaned)) return '王力宏';
  if (/刘德华/.test(cleaned)) return '刘德华';
  if (/任家萱|Selina/i.test(cleaned)) return '任家萱';
  if (/S\.H\.E/i.test(cleaned)) return 'S.H.E';
  if (/BY2/i.test(cleaned)) return 'BY2';
  if (/张艺兴/.test(cleaned)) return '张艺兴';
  if (/A-Lin/i.test(cleaned)) return 'A-Lin';
  if (/王源/.test(cleaned)) return '王源';
  if (/韩红/.test(cleaned)) return '韩红';
  if (/容祖儿/.test(cleaned)) return '容祖儿';
  if (/郭静/.test(cleaned)) return '郭静';
  if (/萧亚轩/.test(cleaned)) return '萧亚轩';
  if (/金莎/.test(cleaned)) return '金莎';
  if (/徐若瑄/.test(cleaned)) return '徐若瑄';
  if (/庾澄庆/.test(cleaned)) return '庾澄庆';
  if (/韦礼安/.test(cleaned)) return '韦礼安';
  if (/动力火车/.test(cleaned)) return '动力火车';
  if (/陈信宏/.test(cleaned)) return '五月天 / 阿信';
  if (/告五人/.test(cleaned)) return '告五人';
  if (/蔡健雅/.test(cleaned)) return '蔡健雅';
  if (/莫文蔚/.test(cleaned)) return '莫文蔚';
  if (/张靓颖/.test(cleaned)) return '张靓颖';
  if (/吴克群/.test(cleaned)) return '吴克群';
  return cleaned;
}

function queryKeyFor(canonical: string): string {
  if (canonical === 'Jasmine Sokko 楚晴') return 'Jasmine';
  if (canonical === '五月天 / 阿信') return '五月天';
  return canonical;
}

function buildCollabUniverse(): CollabNodeData[] {
  const map = new Map<string, CollabNodeData>();
  const ensure = (name: string) => {
    let entry = map.get(name);
    if (!entry) {
      entry = {
        name,
        queryKey: queryKeyFor(name),
        songs: [],
        stageMoments: [],
        totalWeight: 0,
        kind: 'songwriting'
      };
      map.set(name, entry);
    }
    return entry;
  };

  for (const sw of SONGWRITING_CREDITS) {
    const parts = sw.artist.split(/[、/&,，]/).map((s) => s.trim());
    for (const part of parts) {
      const name = normalizeArtistName(part);
      if (!name) continue;
      const node = ensure(name);
      if (!node.songs.some((s) => s.title === sw.title && s.year === sw.year)) {
        node.songs.push({ year: sw.year, title: sw.title, roles: sw.roles });
      }
    }
  }

  for (const ga of GUEST_APPEARANCES) {
    const parts = ga.artist.split(/[、/&,，]/).map((s) => s.trim());
    for (const part of parts) {
      const name = normalizeArtistName(part);
      if (!name) continue;
      const node = ensure(name);
      node.stageMoments.push({ date: ga.date, context: `担任嘉宾 · ${ga.concert}` });
    }
  }

  for (const tour of CONCERT_TOURS) {
    const shortTour = tour.title.replace('世界巡回演唱会', '');
    for (const stop of tour.stops) {
      if (!stop.guest) continue;
      const parts = stop.guest.split(/[、/&,，]/).map((s) => s.trim());
      for (const part of parts) {
        const name = normalizeArtistName(part);
        if (!name) continue;
        const node = ensure(name);
        // 同一巡演同城连续多场合并为简洁记录避免刷屏
        const key = `${shortTour}·${stop.city}`;
        if (!node.stageMoments.some((m) => m.context.includes(key))) {
          node.stageMoments.push({ date: stop.date, context: `${shortTour} · ${stop.city}站嘉宾` });
        }
      }
    }
  }

  const list: CollabNodeData[] = [];
  for (const entry of map.values()) {
    const hasSong = entry.songs.length > 0;
    const hasStage = entry.stageMoments.length > 0;
    entry.kind = hasSong && hasStage ? 'dual' : hasSong ? 'songwriting' : 'stage';
    entry.totalWeight = entry.songs.length * 1.35 + entry.stageMoments.length * 1.15 + (entry.kind === 'dual' ? 2.5 : 0);
    list.push(entry);
  }
  return list.sort((a, b) => b.totalWeight - a.totalWeight);
}

function readGraphColors() {
  const s = getComputedStyle(document.documentElement);
  const g = (k: string, fb: string) => s.getPropertyValue(k).trim() || fb;
  const isNight = document.documentElement.getAttribute('data-theme') === 'night';
  return {
    bg: g('--bg', '#f8f4ec'),
    bgElevated: g('--bg-elevated', '#fffdf8'),
    bgSubtle: g('--bg-subtle', '#efe9dc'),
    border: g('--border', '#dfd6c5'),
    borderStrong: g('--border-strong', '#c8bca6'),
    ink: g('--ink', '#1a1815'),
    inkSecondary: g('--ink-secondary', '#4a453e'),
    inkMuted: g('--ink-muted', '#726b60'),
    accent: g('--accent', '#9f3e2b'),
    gold: g('--gold', '#8c621d'),
    ok: g('--ok', '#256449'),
    isNight
  };
}

export function CollabGraph({ onFilterSongwriting, onJumpToTourGuest, t }: CollabGraphProps) {
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [hoveredInfo, setHoveredInfo] = useState<{
    node: CollabNodeData;
    x: number;
    y: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const allNodes = useMemo(() => buildCollabUniverse(), []);
  const displayedData = useMemo(() => {
    const filtered = allNodes.filter((n) => {
      if (filterMode === 'all') return true;
      if (filterMode === 'dual') return n.kind === 'dual';
      if (filterMode === 'songwriting') return n.songs.length > 0;
      return n.stageMoments.length > 0;
    });
    return filtered.slice(0, 34);
  }, [allNodes, filterMode]);

  const dualCount = useMemo(() => allNodes.filter((n) => n.kind === 'dual').length, [allNodes]);

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simNodesRef = useRef<SimNode[]>([]);
  const colorsRef = useRef(typeof document !== 'undefined' ? readGraphColors() : ({} as ReturnType<typeof readGraphColors>));
  const hoveredNameRef = useRef<string | null>(null);
  const selectedNameRef = useRef<string | null>(selectedName);
  selectedNameRef.current = selectedName;

  const dragNodeRef = useRef<{
    node: SimNode;
    pointerId: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    colorsRef.current = readGraphColors();
    const obs = new MutationObserver(() => {
      colorsRef.current = readGraphColors();
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  // 构建并运行轻量力导向弹簧星图
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    const initLayout = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(300, Math.round(rect.width));
      height = Math.min(430, Math.max(320, Math.round(width * 0.42)));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const cx = width / 2;
      const cy = height / 2;
      const maxRx = Math.min(width * 0.43, 430);
      const maxRy = Math.max(130, height * 0.41);

      // 按权重自然分入三层椭圆星轨（内圈 7 颗、中圈 12 颗、外圈其余），充分利用宽屏画布且零挤压
      const tierRanges = [
        { start: 0, count: Math.min(7, displayedData.length), scale: 0.4 },
        { start: 7, count: Math.min(12, Math.max(0, displayedData.length - 7)), scale: 0.69 },
        { start: 19, count: Math.max(0, displayedData.length - 19), scale: 0.96 }
      ];

      simNodesRef.current = displayedData.map((d, idx) => {
        const tier =
          idx < 7 ? tierRanges[0] : idx < 19 ? tierRanges[1] : tierRanges[2];
        const posInTier = idx - tier.start;
        const tierLen = Math.max(1, tier.count);
        const angleOffset = tier === tierRanges[0] ? -Math.PI / 2 : tier === tierRanges[1] ? -Math.PI / 2 + 0.28 : -Math.PI / 2 + 0.14;
        const angle = (posInTier / tierLen) * Math.PI * 2 + angleOffset;
        const orbitRx = Math.max(92, maxRx * tier.scale);
        const orbitRy = Math.max(66, maxRy * tier.scale);
        return {
          ...d,
          x: cx + Math.cos(angle) * orbitRx,
          y: cy + Math.sin(angle) * orbitRy,
          vx: 0,
          vy: 0,
          r: Math.min(13.5, Math.max(6.2, 5.4 + Math.sqrt(d.totalWeight) * 1.72)),
          orbitRx,
          orbitRy
        };
      });
    };

    initLayout();
    const ro = new ResizeObserver(initLayout);
    ro.observe(wrap);

    const stepAndDraw = (nowMs: number) => {
      const nodes = simNodesRef.current;
      const cx = width / 2;
      const cy = height / 2;
      const pad = 26;

      // 椭圆轨道弹簧 + 宽间距防重叠排斥
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (dragNodeRef.current?.node === a) continue;

        const dxC = a.x - cx;
        const dyC = a.y - cy;
        const angle = Math.atan2(dyC / Math.max(1, a.orbitRy), dxC / Math.max(1, a.orbitRx));
        const tx = cx + Math.cos(angle) * a.orbitRx;
        const ty = cy + Math.sin(angle) * a.orbitRy;
        a.vx += (tx - a.x) * 0.032;
        a.vy += (ty - a.y) * 0.032;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.5;
          const minSep = a.r + b.r + 44;
          if (dist < minSep) {
            const push = ((minSep - dist) / minSep) * 0.72;
            const nx = dx / dist;
            const ny = dy / dist;
            if (dragNodeRef.current?.node !== a) {
              a.vx -= nx * push;
              a.vy -= ny * push;
            }
            if (dragNodeRef.current?.node !== b) {
              b.vx += nx * push;
              b.vy += ny * push;
            }
          }
        }

        a.vx *= 0.84;
        a.vy *= 0.84;
        a.x = Math.max(pad + 18, Math.min(width - pad - 18, a.x + a.vx));
        a.y = Math.max(pad, Math.min(height - pad - 10, a.y + a.vy));
      }

      const pal = colorsRef.current;
      const focusName = hoveredNameRef.current ?? selectedNameRef.current;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // 背景椭圆星轨
      const maxRxDraw = Math.min(width * 0.43, 430);
      const maxRyDraw = Math.max(130, height * 0.41);
      ctx.save();
      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 0.75;
      ctx.setLineDash([3, 5]);
      for (const ratio of [0.4, 0.69, 0.96]) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, maxRxDraw * ratio, maxRyDraw * ratio, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();

      // 连线层
      for (const node of nodes) {
        const isFocus = focusName === node.name;
        const alpha = focusName ? (isFocus ? 0.92 : 0.12) : node.kind === 'dual' ? 0.55 : 0.34;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = node.kind === 'stage' ? pal.gold : pal.accent;
        ctx.lineWidth = isFocus ? 2.2 : node.kind === 'dual' ? 1.55 : 1.05;
        if (node.kind === 'stage') ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(node.x, node.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 中心中枢：林俊杰 JJ Lin
      const beat = (nowMs * 0.0011) % 1;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 24 + beat * 16, 0, Math.PI * 2);
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = (1 - beat) * 0.45;
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fillStyle = pal.accent;
      ctx.fill();
      ctx.strokeStyle = pal.bgElevated;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = pal.isNight ? '#14120e' : '#ffffff';
      ctx.font = '700 12px "Songti SC", "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t('林俊杰'), cx, cy - 3);
      ctx.font = '600 8.5px ui-monospace, monospace';
      ctx.fillText('JJ LIN', cx, cy + 9);
      ctx.restore();

      // 协作歌手节点（先统一绘制圆球，再统一绘制顶层文字标签，确保文字永不被相邻圆球遮挡）
      for (const node of nodes) {
        const isFocus = focusName === node.name;
        const dimmed = focusName !== null && !isFocus;
        const color =
          node.kind === 'dual' ? pal.accent : node.kind === 'songwriting' ? pal.ok : pal.gold;

        ctx.save();
        ctx.globalAlpha = dimmed ? 0.28 : 1;

        if (isFocus) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.r + 5, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.globalAlpha = 0.2;
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        ctx.beginPath();
        ctx.arc(node.x, node.y, isFocus ? node.r * 1.18 : node.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = pal.bgElevated;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }

      // 顶层文字标签层
      for (const node of nodes) {
        const isFocus = focusName === node.name;
        const dimmed = focusName !== null && !isFocus;
        const label = t(node.name);
        ctx.save();
        ctx.globalAlpha = dimmed ? 0.28 : 1;
        ctx.font = `${isFocus || node.totalWeight >= 4 ? '700' : '500'} ${isFocus ? 11.5 : 10.2}px "PingFang SC", "Microsoft YaHei", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = pal.bgElevated;
        ctx.lineJoin = 'round';
        ctx.strokeText(label, node.x, node.y + node.r + 4);
        ctx.fillStyle = isFocus ? pal.ink : pal.inkSecondary;
        ctx.fillText(label, node.x, node.y + node.r + 4);
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(stepAndDraw);
    };

    rafId = requestAnimationFrame(stepAndDraw);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [displayedData, t]);

  const hitNode = useCallback((clientX: number, clientY: number): SimNode | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    let best: SimNode | null = null;
    let bestD = Infinity;
    for (const n of simNodesRef.current) {
      const d = Math.hypot(n.x - x, n.y - y);
      if (d <= Math.max(14, n.r + 6) && d < bestD) {
        bestD = d;
        best = n;
      }
    }
    return best;
  }, []);

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    const hit = hitNode(e.clientX, e.clientY);
    if (!hit) return;
    dragNodeRef.current = {
      node: hit,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const drag = dragNodeRef.current;
    const canvas = canvasRef.current;
    if (drag && canvas) {
      const rect = canvas.getBoundingClientRect();
      if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 4) {
        drag.moved = true;
        setIsDragging(true);
      }
      if (drag.moved) {
        drag.node.x = Math.max(24, Math.min(rect.width - 24, e.clientX - rect.left));
        drag.node.y = Math.max(24, Math.min(rect.height - 24, e.clientY - rect.top));
        drag.node.vx = 0;
        drag.node.vy = 0;
      }
      return;
    }

    const hit = hitNode(e.clientX, e.clientY);
    hoveredNameRef.current = hit?.name ?? null;
    setHoveredInfo(hit ? { node: hit, x: hit.x, y: hit.y } : null);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const drag = dragNodeRef.current;
    if (drag && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragNodeRef.current = null;
    if (drag?.moved) {
      setIsDragging(false);
      return;
    }
    const hit = drag?.node ?? hitNode(e.clientX, e.clientY);
    if (hit) {
      playSoundFx('nav');
      const next = selectedName === hit.name ? null : hit.name;
      setSelectedName(next);
      if (next && hit.songs.length > 0) {
        onFilterSongwriting(hit.queryKey);
      } else if (!next) {
        onFilterSongwriting('');
      }
    } else if (selectedName) {
      setSelectedName(null);
      onFilterSongwriting('');
    }
  };

  const selectedNode = useMemo(
    () => (selectedName ? allNodes.find((n) => n.name === selectedName) ?? null : null),
    [allNodes, selectedName]
  );

  return (
    <section className="panel collab-graph-panel" style={{ marginBottom: '1.25rem' }}>
      <div className="tour-map-header" style={{ marginBottom: '0.7rem' }}>
        <div>
          <div className="tour-map-kicker font-mono">
            <Sparkles size={13} />
            <span>{t('COLLABORATION CONSTELLATION · 音乐协作关系星图')}</span>
          </div>
          <h2 className="panel-title font-serif" style={{ margin: '0.15rem 0 0.2rem' }}>
            {t('华语乐坛创作与舞台协作宇宙')}
          </h2>
          <p className="tour-map-sub">
            {t(
              `聚合 146 首为他人创作/制作曲目与历年巡演及演唱会嘉宾记录（共关联 ${allNodes.length} 位音乐人，其中 ${dualCount} 位兼具幕后创作与舞台同台）。可自由拖拽节点、点击任意歌手联动筛选下方曲目表。`
            )}
          </p>
        </div>

        <div className="pill-bar" role="group" aria-label={t('协作星图筛选')}>
          {(
            [
              ['all', '核心全景'],
              ['dual', `双栖深交 (${dualCount})`],
              ['songwriting', '幕后词曲制作'],
              ['stage', '舞台同台嘉宾']
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`pill pill-compact${filterMode === id ? ' active' : ''}`}
              onClick={() => {
                setFilterMode(id);
                setSelectedName(null);
                onFilterSongwriting('');
              }}
            >
              {t(label)}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={wrapRef}
        className={`collab-stage${isDragging ? ' is-dragging' : ''}`}
      >
        <canvas
          ref={canvasRef}
          className="collab-canvas"
          aria-label={t('林俊杰华语乐坛创作与舞台协作关系力导向星图')}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            hoveredNameRef.current = null;
            setHoveredInfo(null);
          }}
        />

        {hoveredInfo && (
          <div
            className="map-tooltip"
            style={{
              left: `${Math.max(95, Math.min((wrapRef.current?.clientWidth ?? 400) - 95, hoveredInfo.x))}px`,
              top: `${Math.max(58, hoveredInfo.y)}px`
            }}
          >
            <div className="map-tooltip-head">
              <strong>{t(hoveredInfo.node.name)}</strong>
              {hoveredInfo.node.songs.length > 0 && (
                <span className="tag tag-ok font-mono">
                  {hoveredInfo.node.songs.length} {t('首创作')}
                </span>
              )}
              {hoveredInfo.node.stageMoments.length > 0 && (
                <span className="tag tag-gold font-mono">
                  {hoveredInfo.node.stageMoments.length} {t('次同台')}
                </span>
              )}
            </div>
            <div className="map-tooltip-hint">{t('可拖拽节点 · 点击查看协作详情')}</div>
          </div>
        )}
      </div>

      <div className="tour-map-footer">
        <div className="map-legend">
          <span className="map-legend-item">
            <span className="map-legend-dot is-accent" />
            {t('词曲创作 + 同台双栖')}
          </span>
          <span className="map-legend-item">
            <span className="map-legend-dot is-ok" />
            {t('幕后创作 / 制作')}
          </span>
          <span className="map-legend-item">
            <span className="map-legend-dot is-gold" />
            {t('演唱会嘉宾同台')}
          </span>
        </div>
        <span className="map-home-tip">{t('提示：拖拽任意星球感受物理弹簧引力')}</span>
      </div>

      {selectedNode && (
        <div className="map-city-drawer">
          <div className="map-drawer-top">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
              <Users size={15} style={{ color: 'var(--accent)' }} />
              <strong className="font-serif" style={{ fontSize: '1.05rem' }}>
                {t(selectedNode.name)}
              </strong>
              {selectedNode.songs.length > 0 && (
                <span className="tag tag-ok font-mono">
                  {selectedNode.songs.length} {t('首创作/制作')}
                </span>
              )}
              {selectedNode.stageMoments.length > 0 && (
                <span className="tag tag-gold font-mono">
                  {selectedNode.stageMoments.length} {t('次舞台同台')}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {selectedNode.stageMoments.length > 0 && onJumpToTourGuest && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onJumpToTourGuest(selectedNode.queryKey)}
                >
                  <Compass size={13} /> {t('前往巡演页查同台')}
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setSelectedName(null);
                  onFilterSongwriting('');
                }}
              >
                <X size={13} /> {t('取消选中')}
              </button>
            </div>
          </div>

          <div className="map-drawer-grid">
            <div>
              <div className="map-drawer-label">{t(`幕后创作与制作（${selectedNode.songs.length} 首）`)}</div>
              {selectedNode.songs.length > 0 ? (
                <div className="map-drawer-tags">
                  {selectedNode.songs.slice(0, 10).map((s) => (
                    <span key={`${s.year}-${s.title}`} className="tag">
                      《{t(s.title)}》<span className="font-mono">({s.year})</span>
                    </span>
                  ))}
                  {selectedNode.songs.length > 10 && (
                    <span className="tag tag-accent">
                      +{selectedNode.songs.length - 10} {t('首见下表')}
                    </span>
                  )}
                </div>
              ) : (
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                  {t('暂无公开为对方发表的词曲创作条目')}
                </div>
              )}
            </div>

            <div>
              <div className="map-drawer-label">{t(`演唱会公开同台（${selectedNode.stageMoments.length} 次）`)}</div>
              {selectedNode.stageMoments.length > 0 ? (
                <div className="map-drawer-tags">
                  {selectedNode.stageMoments.slice(0, 8).map((m, idx) => (
                    <span key={`${m.date}-${idx}`} className="tag tag-gold">
                      <span className="font-mono">{m.date.slice(0, 4)}</span> · {t(m.context)}
                    </span>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                  {t('暂无公开巡演嘉宾记录')}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
