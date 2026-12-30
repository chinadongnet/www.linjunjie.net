import {
  Compass,
  Globe,
  Globe2,
  Layers,
  Map as MapIcon,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  aggregateTourStopsGeo,
  type CityMapNode,
  MACRO_REGIONS,
  MAP_FOCUS_PRESETS,
  type MapFocusPresetId,
  type MapViewBox,
  type NormalizedStopItem
} from '../data/tourGeo';
import {
  GLOBE_OUTLINE_PATH,
  GRATICULE_PATH,
  MAP_VIEW_HEIGHT,
  MAP_VIEW_WIDTH,
  WORLD_LAND_PATH
} from '../data/worldMapGeo';
import { playSoundFx } from '../utils/soundFx';
import { TourGlobe3D } from './TourGlobe3D';

interface TourWorldMapProps {
  stops: NormalizedStopItem[];
  isSingleTour: boolean;
  scopeTitle: string;
  selectedCity: string | null;
  onSelectCity: (city: string | null) => void;
  initialFocusPreset?: MapFocusPresetId;
  initialViewMode?: 'flat' | 'globe';
  includeOtherConcerts?: boolean;
  onToggleIncludeOther?: () => void;
  onJumpToTable?: () => void;
  t: (text: string) => string;
}

const FULL_BOX: MapViewBox = { x: 0, y: 0, w: MAP_VIEW_WIDTH, h: MAP_VIEW_HEIGHT };
const MIN_VIEW_W = 115;
const MAX_VIEW_W = MAP_VIEW_WIDTH;

function clampViewBox(vb: MapViewBox): MapViewBox {
  const w = Math.max(MIN_VIEW_W, Math.min(MAX_VIEW_W, vb.w));
  const h = (w * MAP_VIEW_HEIGHT) / MAP_VIEW_WIDTH;
  const x = Math.max(0, Math.min(MAP_VIEW_WIDTH - w, vb.x));
  const y = Math.max(0, Math.min(MAP_VIEW_HEIGHT - h, vb.y));
  return { x, y, w, h };
}

function getLabelOffset(dir: CityMapNode['labelDir'], dist: number): {
  dx: number;
  dy: number;
  anchor: 'start' | 'middle' | 'end';
} {
  switch (dir) {
    case 'n':
      return { dx: 0, dy: -dist, anchor: 'middle' };
    case 's':
      return { dx: 0, dy: dist * 1.45, anchor: 'middle' };
    case 'e':
      return { dx: dist * 1.15, dy: dist * 0.35, anchor: 'start' };
    case 'w':
      return { dx: -dist * 1.15, dy: dist * 0.35, anchor: 'end' };
    case 'ne':
      return { dx: dist * 0.95, dy: -dist * 0.72, anchor: 'start' };
    case 'nw':
      return { dx: -dist * 0.95, dy: -dist * 0.72, anchor: 'end' };
    case 'se':
      return { dx: dist * 0.95, dy: dist * 1.2, anchor: 'start' };
    case 'sw':
      return { dx: -dist * 0.95, dy: dist * 1.2, anchor: 'end' };
  }
}

export function TourWorldMap({
  stops,
  isSingleTour,
  scopeTitle,
  selectedCity,
  onSelectCity,
  initialFocusPreset = 'world',
  initialViewMode = 'flat',
  includeOtherConcerts = false,
  onToggleIncludeOther,
  onJumpToTable,
  t
}: TourWorldMapProps) {
  const presetBoxFor = useCallback((id: MapFocusPresetId): MapViewBox => {
    const found = MAP_FOCUS_PRESETS.find((p) => p.id === id);
    return found ? clampViewBox(found.viewBox) : FULL_BOX;
  }, []);

  const [viewBox, setViewBox] = useState<MapViewBox>(() => presetBoxFor(initialFocusPreset));
  const [activePreset, setActivePreset] = useState<MapFocusPresetId | 'custom'>(initialFocusPreset);
  const [viewMode, setViewMode] = useState<'flat' | 'globe'>(initialViewMode);
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);
  const [showArcs, setShowArcs] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playStep, setPlayStep] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const animRef = useRef<number | null>(null);
  const viewBoxRef = useRef<MapViewBox>(viewBox);
  viewBoxRef.current = viewBox;

  const dragStateRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startBox: MapViewBox;
    moved: boolean;
  } | null>(null);

  const geo = useMemo(
    () => aggregateTourStopsGeo(stops, { buildSequentialArcs: isSingleTour }),
    [stops, isSingleTour]
  );

  // 单轮巡演按时间序的不重复连续城市行程（用于动态路线回放）
  const playbackSequence = useMemo(() => {
    if (!isSingleTour) return [];
    const seq: { city: string; date: string; venue: string; region: string; showCountInLeg: number }[] = [];
    for (const st of stops) {
      if (st.city === '全球' || st.region === '全球') continue;
      const last = seq[seq.length - 1];
      if (last && last.city === st.city) {
        last.showCountInLeg += 1;
      } else {
        seq.push({
          city: st.city,
          date: st.date,
          venue: st.venue,
          region: st.region,
          showCountInLeg: 1
        });
      }
    }
    return seq;
  }, [stops, isSingleTour]);

  const animateViewBoxTo = useCallback((targetRaw: MapViewBox) => {
    const target = clampViewBox(targetRaw);
    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setViewBox(target);
      return;
    }
    const start = viewBoxRef.current;
    const duration = 320;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      setViewBox({
        x: start.x + (target.x - start.x) * ease,
        y: start.y + (target.y - start.y) * ease,
        w: start.w + (target.w - start.w) * ease,
        h: start.h + (target.h - start.h) * ease
      });
      if (p < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        animRef.current = null;
      }
    };
    animRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    };
  }, []);

  // 响应外部传入的初始聚焦区域（例如从首页地图点击某大洲跳转而来）
  useEffect(() => {
    setActivePreset(initialFocusPreset);
    animateViewBoxTo(presetBoxFor(initialFocusPreset));
  }, [initialFocusPreset, presetBoxFor, animateViewBoxTo]);

  useEffect(() => {
    setViewMode(initialViewMode);
  }, [initialViewMode]);

  // 切换巡演或范围时停止回放
  useEffect(() => {
    setIsPlaying(false);
    setPlayStep(0);
  }, [stops, isSingleTour]);

  // 路线回放定时器
  useEffect(() => {
    if (!isPlaying || playbackSequence.length <= 1) return;
    const timer = window.setInterval(() => {
      setPlayStep((prev) => {
        if (prev >= playbackSequence.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1050);
    return () => window.clearInterval(timer);
  }, [isPlaying, playbackSequence.length]);

  const handleSelectPreset = useCallback(
    (presetId: MapFocusPresetId) => {
      setActivePreset(presetId);
      animateViewBoxTo(presetBoxFor(presetId));
    },
    [animateViewBoxTo, presetBoxFor]
  );

  const handleZoom = useCallback(
    (factor: number) => {
      const cur = viewBoxRef.current;
      const nextW = Math.max(MIN_VIEW_W, Math.min(MAX_VIEW_W, cur.w * factor));
      const nextH = (nextW * MAP_VIEW_HEIGHT) / MAP_VIEW_WIDTH;
      const cx = cur.x + cur.w / 2;
      const cy = cur.y + cur.h / 2;
      setActivePreset(nextW >= MAX_VIEW_W - 2 ? 'world' : 'custom');
      animateViewBoxTo({ x: cx - nextW / 2, y: cy - nextH / 2, w: nextW, h: nextH });
    },
    [animateViewBoxTo]
  );

  const handleResetView = useCallback(() => {
    setActivePreset('world');
    animateViewBoxTo(FULL_BOX);
  }, [animateViewBoxTo]);

  const handlePointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 || viewBoxRef.current.w >= MAP_VIEW_WIDTH - 2) return;
    // 若点在城市节点上，不立即截获，等待拖动超过阈值才进入平移
    dragStateRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startBox: viewBoxRef.current,
      moved: false
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const drag = dragStateRef.current;
    if (!drag || !svgRef.current) return;
    const dxPx = e.clientX - drag.startClientX;
    const dyPx = e.clientY - drag.startClientY;
    if (!drag.moved && Math.hypot(dxPx, dyPx) < 5) return;
    if (!drag.moved) {
      drag.moved = true;
      setIsDragging(true);
      svgRef.current.setPointerCapture(e.pointerId);
    }
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dxSvg = (dxPx / rect.width) * drag.startBox.w;
    const dySvg = (dyPx / rect.height) * drag.startBox.h;
    setActivePreset('custom');
    setViewBox(
      clampViewBox({
        ...drag.startBox,
        x: drag.startBox.x - dxSvg,
        y: drag.startBox.y - dySvg
      })
    );
  };

  const handlePointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    if (drag.moved && svgRef.current?.hasPointerCapture(e.pointerId)) {
      svgRef.current.releasePointerCapture(e.pointerId);
    }
    dragStateRef.current = null;
    if (drag.moved) {
      // 稍延后清空拖拽状态，防止抬起瞬间触发背景点击清除
      window.setTimeout(() => setIsDragging(false), 30);
    }
  };

  const handleTogglePlay = () => {
    if (playbackSequence.length <= 1) return;
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (playStep >= playbackSequence.length - 1) setPlayStep(0);
      setShowArcs(true);
      onSelectCity(null);
      setIsPlaying(true);
    }
  };

  const handleCityClick = (city: string) => {
    if (isDragging) return;
    setIsPlaying(false);
    playSoundFx('nav');
    onSelectCity(selectedCity === city ? null : city);
  };

  /** 将指针客户端坐标转为当前 SVG 视口坐标，在重叠城市群中优先命中距离光标最近的真实城市节点 */
  const resolveNearestCityAtPointer = useCallback(
    (clientX: number, clientY: number, fallbackCity: string): string => {
      if (clientX === 0 && clientY === 0) return fallbackCity;
      const svg = svgRef.current;
      if (!svg) return fallbackCity;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return fallbackCity;
      const vb = viewBoxRef.current;
      const svgX = vb.x + ((clientX - rect.left) / rect.width) * vb.w;
      const svgY = vb.y + ((clientY - rect.top) / rect.height) * vb.h;
      const z = MAP_VIEW_WIDTH / vb.w;
      const maxHitDist = 11 * Math.pow(1 / z, 0.72);
      let bestCity = fallbackCity;
      let bestDist = Infinity;
      for (const c of geo.cities) {
        const d = Math.hypot(c.x - svgX, c.y - svgY);
        if (d <= maxHitDist && d < bestDist - 0.05) {
          bestDist = d;
          bestCity = c.city;
        }
      }
      return bestCity;
    },
    [geo.cities]
  );

  const cityByName = useMemo(() => {
    const m = new Map<string, CityMapNode>();
    for (const c of geo.cities) m.set(c.city, c);
    return m;
  }, [geo.cities]);

  const activePlaybackStop =
    isSingleTour && (isPlaying || playStep > 0) ? playbackSequence[playStep] ?? null : null;

  const focusCityName = hoveredCity ?? selectedCity ?? activePlaybackStop?.city ?? null;
  const selectedNode = selectedCity ? cityByName.get(selectedCity) ?? null : null;
  const hoveredNode = hoveredCity ? cityByName.get(hoveredCity) ?? null : null;

  /** 同区邻近城市消歧列表：当多个城市地理坐标高度紧邻（如台北/桃园/新北、香港/深圳/澳门/珠海、西安/咸阳），在档案卡内提供一键切换 */
  const nearbyCities = useMemo(() => {
    if (!selectedNode) return [];
    return geo.cities
      .filter(
        (c) =>
          c.city !== selectedNode.city &&
          Math.hypot(c.x - selectedNode.x, c.y - selectedNode.y) <= 6.5
      )
      .sort(
        (a, b) =>
          Math.hypot(a.x - selectedNode.x, a.y - selectedNode.y) -
          Math.hypot(b.x - selectedNode.x, b.y - selectedNode.y)
      );
  }, [geo.cities, selectedNode]);

  const zoomLevel = MAP_VIEW_WIDTH / viewBox.w;
  const invScale = Math.pow(1 / zoomLevel, 0.72);

  // 屏幕空间标签防重叠算法：按优先级（选中/悬停/起终点/场次高者优先）贪心排布，彻底杜绝密集城市群文字重叠
  const visibleLabelCities = useMemo(() => {
    const allowed = new Set<string>();
    const placed: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const scaleX = MAP_VIEW_WIDTH / viewBox.w;
    const scaleY = MAP_VIEW_HEIGHT / viewBox.h;

    const priorityScore = (n: CityMapNode) => {
      if (n.city === hoveredCity) return 10000;
      if (n.city === selectedCity) return 9500;
      if (activePlaybackStop?.city === n.city) return 9000;
      if (isSingleTour && (n.isStart || n.isEnd)) return 5000 + n.showsCount;
      return n.showsCount * 10 + (n.majorHub ? 120 : 0);
    };

    const sorted = [...geo.cities].sort((a, b) => priorityScore(b) - priorityScore(a));
    for (const node of sorted) {
      const isForced =
        node.city === selectedCity ||
        node.city === hoveredCity ||
        activePlaybackStop?.city === node.city;

      const eligibleByZoom =
        isForced ||
        (isSingleTour && geo.cities.length <= 16) ||
        (zoomLevel < 1.8 && (node.majorHub || node.showsCount >= 10)) ||
        (zoomLevel >= 1.8 && zoomLevel < 3.2 && (node.majorHub || node.showsCount >= 3)) ||
        zoomLevel >= 3.2;

      if (!eligibleByZoom) continue;

      const sx = (node.x - viewBox.x) * scaleX;
      const sy = (node.y - viewBox.y) * scaleY;
      if (!isForced && (sx < -20 || sx > MAP_VIEW_WIDTH + 20 || sy < -15 || sy > MAP_VIEW_HEIGHT + 15)) {
        continue;
      }

      const baseR = Math.min(8.4, 2.7 + Math.sqrt(node.showsCount) * 1.28);
      const rSvg = baseR * invScale * (isForced ? 1.28 : 1);
      const { dx, dy, anchor } = getLabelOffset(node.labelDir, rSvg + 3.2 * invScale);
      const lx = sx + dx * scaleX;
      const ly = sy + dy * scaleY;
      const fontPx = (isForced ? 11.2 : 9.6) * invScale * scaleX;
      const textW = node.city.length * fontPx * 0.98 + 8;
      const textH = fontPx * 1.28 + 4;
      const x1 = anchor === 'start' ? lx - 2 : anchor === 'end' ? lx - textW + 2 : lx - textW / 2;
      const x2 = x1 + textW;
      const y1 = ly - textH * 0.78;
      const y2 = y1 + textH;

      const collides =
        !isForced &&
        placed.some((b) => !(x2 < b.x1 || x1 > b.x2 || y2 < b.y1 || y1 > b.y2));
      if (!collides) {
        allowed.add(node.city);
        placed.push({ x1, y1, x2, y2 });
      }
    }
    return allowed;
  }, [geo.cities, viewBox, hoveredCity, selectedCity, activePlaybackStop, isSingleTour, zoomLevel, invScale]);

  const topCities = useMemo(
    () => [...geo.cities].sort((a, b) => b.showsCount - a.showsCount).slice(0, 8),
    [geo.cities]
  );

  // 计算悬浮提示卡片的百分比位置（防止越出左右/上边缘）
  const tooltipStyle = useMemo(() => {
    if (!hoveredNode) return null;
    const pctX = ((hoveredNode.x - viewBox.x) / viewBox.w) * 100;
    const pctY = ((hoveredNode.y - viewBox.y) / viewBox.h) * 100;
    if (pctX < -5 || pctX > 105 || pctY < -5 || pctY > 105) return null;
    return {
      left: `${Math.max(12, Math.min(88, pctX))}%`,
      top: `${Math.max(16, Math.min(86, pctY))}%`,
      placeBelow: pctY < 28
    };
  }, [hoveredNode, viewBox]);

  const physicalShowsTotal = stops.length - geo.onlineStops.length;

  return (
    <section className="panel tour-map-panel" aria-label={t('世界巡回演唱会交互地图')}>
      <div className="tour-map-header">
        <div>
          <div className="tour-map-kicker font-mono">
            <Compass size={13} />
            <span>{t('INTERACTIVE TOUR ATLAS · 太平洋视角纯矢量底图')}</span>
          </div>
          <h3 className="tour-map-title font-serif">{t(scopeTitle)}</h3>
          <p className="tour-map-sub">
            {t(
              `共标注 ${geo.cities.length} 座实体城市、${geo.uniqueRegionsCount} 个国家/地区（${physicalShowsTotal} 场线下演出${
                geo.onlineStops.length > 0 ? ` + ${geo.onlineStops.length} 场全球线上` : ''
              }）；点击任意城市节点即可查看详情并联动筛选下方场次表。`
            )}
          </p>
        </div>

        <div className="tour-map-actions">
          <div className="map-mode-switch" role="group" aria-label={t('切换平面地图或 3D 地球仪')}>
            <button
              type="button"
              className={`map-mode-btn${viewMode === 'flat' ? ' active' : ''}`}
              onClick={() => {
                setViewMode('flat');
                playSoundFx('nav');
              }}
            >
              <MapIcon size={13} />
              <span>{t('平面地图')}</span>
            </button>
            <button
              type="button"
              className={`map-mode-btn${viewMode === 'globe' ? ' active' : ''}`}
              onClick={() => {
                setViewMode('globe');
                setIsPlaying(false);
                playSoundFx('nav');
              }}
            >
              <Globe2 size={13} />
              <span>{t('3D 地球仪')}</span>
            </button>
          </div>
          {viewMode === 'flat' && isSingleTour && playbackSequence.length > 1 && (
            <button
              type="button"
              className={`btn btn-sm${isPlaying ? ' btn-primary' : ''}`}
              onClick={handleTogglePlay}
              title={t('按时间顺序动态回放本轮巡演路线')}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              <span>{t(isPlaying ? '暂停回放' : '路线回放')}</span>
            </button>
          )}
          {viewMode === 'flat' && (
            <button
              type="button"
              className={`btn btn-sm${showArcs ? ' map-btn-active' : ''}`}
              onClick={() => setShowArcs((prev) => !prev)}
              title={t('显示或隐藏城市航线连线')}
            >
              <Sparkles size={13} />
              <span>{t(showArcs ? '航线：开' : '航线：关')}</span>
            </button>
          )}
          {onToggleIncludeOther && (
            <button
              type="button"
              className={`btn btn-sm${includeOtherConcerts ? ' map-btn-active' : ''}`}
              onClick={onToggleIncludeOther}
              title={t('叠加展示 39 场单独/线上/合作演唱会与音乐节')}
            >
              <Layers size={13} />
              <span>{t(includeOtherConcerts ? '已含专场/音乐节' : '叠加专场/音乐节')}</span>
            </button>
          )}
        </div>
      </div>

      {/* 区域快速聚焦 + 缩放控制条（平面模式） */}
      {viewMode === 'flat' && (
        <div className="tour-map-controls">
        <div className="pill-bar" role="group" aria-label={t('地图区域快捷缩放')}>
          {MAP_FOCUS_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`pill pill-compact${activePreset === preset.id ? ' active' : ''}`}
              onClick={() => handleSelectPreset(preset.id)}
            >
              {t(preset.label)}
            </button>
          ))}
        </div>

        <div className="map-zoom-cluster" role="group" aria-label={t('地图缩放控制')}>
          <span className="map-zoom-readout font-mono">{zoomLevel.toFixed(1)}×</span>
          <button
            type="button"
            className="map-icon-btn"
            onClick={() => handleZoom(0.68)}
            disabled={viewBox.w <= MIN_VIEW_W + 1}
            aria-label={t('放大地图')}
            title={t('放大地图')}
          >
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            className="map-icon-btn"
            onClick={() => handleZoom(1.45)}
            disabled={viewBox.w >= MAX_VIEW_W - 1}
            aria-label={t('缩小地图')}
            title={t('缩小地图')}
          >
            <ZoomOut size={14} />
          </button>
          <button
            type="button"
            className="map-icon-btn"
            onClick={handleResetView}
            disabled={activePreset === 'world'}
            aria-label={t('重置为全球全景')}
            title={t('重置为全球全景')}
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>
      )}

      {/* 交互式矢量世界地图画布 / 3D 地球仪 */}
      <div
        className={`tour-map-stage vt-tour-atlas${
          viewMode === 'flat' && viewBox.w < MAP_VIEW_WIDTH - 2 ? ' is-pannable' : ''
        }${isDragging ? ' is-dragging' : ''}`}
      >
        {viewMode === 'globe' ? (
          <TourGlobe3D
            cities={geo.cities}
            arcs={geo.arcs}
            selectedCity={selectedCity}
            onSelectCity={handleCityClick}
            t={t}
          />
        ) : (
          <>
        <svg
          ref={svgRef}
          viewBox={`${viewBox.x.toFixed(1)} ${viewBox.y.toFixed(1)} ${viewBox.w.toFixed(1)} ${viewBox.h.toFixed(1)}`}
          className="tour-map-svg"
          role="img"
          aria-label={t(`${scopeTitle} 全球巡演交互地图`)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClick={(e) => {
            if (!isDragging && (e.target === e.currentTarget || (e.target as Element).getAttribute('data-map-bg') === '1')) {
              if (selectedCity) onSelectCity(null);
            }
          }}
        >
          <defs>
            <clipPath id="tour-globe-clip">
              <path d={GLOBE_OUTLINE_PATH} />
            </clipPath>
            <radialGradient id="tour-ocean-grad" cx="50%" cy="46%" r="60%">
              <stop offset="0%" stopColor="var(--bg)" stopOpacity="0.95" />
              <stop offset="100%" stopColor="var(--bg-subtle)" stopOpacity="0.98" />
            </radialGradient>
          </defs>

          {/* 海洋底框 */}
          <path
            d={GLOBE_OUTLINE_PATH}
            fill="url(#tour-ocean-grad)"
            stroke="var(--border-strong)"
            strokeWidth={1.1 * invScale}
            data-map-bg="1"
          />

          {/* 经纬网格线 */}
          <path
            d={GRATICULE_PATH}
            clipPath="url(#tour-globe-clip)"
            fill="none"
            stroke="var(--border)"
            strokeWidth={0.55 * invScale}
            strokeDasharray={`${3 * invScale} ${3 * invScale}`}
            opacity="0.7"
            pointerEvents="none"
          />

          {/* 陆地轮廓 */}
          <path
            d={WORLD_LAND_PATH}
            clipPath="url(#tour-globe-clip)"
            fillRule="evenodd"
            className="map-land-path"
            strokeWidth={0.62 * invScale}
            data-map-bg="1"
          />

          {/* 巡演航线层 */}
          {showArcs && (
            <g clipPath="url(#tour-globe-clip)" pointerEvents="none">
              {geo.arcs.map((arc) => {
                const isPlaybackActive = isSingleTour && (isPlaying || playStep > 0);
                const isPastOrCurrentLeg = isPlaybackActive && arc.stepIndex < playStep;
                const isCurrentLeg = isPlaybackActive && arc.stepIndex === playStep - 1;
                const isConnectedToFocus =
                  focusCityName !== null &&
                  (arc.fromCity === focusCityName || arc.toCity === focusCityName);

                let opacity = isSingleTour ? 0.56 : 0.42;
                if (isPlaybackActive) {
                  opacity = isCurrentLeg ? 0.96 : isPastOrCurrentLeg ? 0.62 : 0.12;
                } else if (focusCityName) {
                  opacity = isConnectedToFocus ? 0.92 : 0.12;
                }

                const strokeColor =
                  isCurrentLeg || isConnectedToFocus ? 'var(--accent)' : 'var(--gold)';
                const strokeW = (isCurrentLeg || isConnectedToFocus ? 1.85 : 1.15) * invScale;

                return (
                  <g key={arc.id} opacity={opacity} style={{ transition: 'opacity 0.2s ease' }}>
                    {arc.paths.map((d, pIdx) => (
                      <g key={pIdx}>
                        <path
                          d={d}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth={strokeW * 0.72}
                          opacity="0.35"
                        />
                        <path
                          d={d}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth={strokeW}
                          strokeLinecap="round"
                          strokeDasharray={`${4.5 * invScale} ${5 * invScale}`}
                          className="map-arc-flow"
                        />
                      </g>
                    ))}
                  </g>
                );
              })}
            </g>
          )}

          {/* 城市节点与文字标注层 */}
          <g>
            {geo.cities.map((node) => {
              const isSelected = selectedCity === node.city;
              const isHovered = hoveredCity === node.city;
              const isPlayCurrent = activePlaybackStop?.city === node.city;
              const isDimmed =
                selectedCity !== null && !isSelected && !isHovered && !isPlayCurrent;

              const baseR = Math.min(8.4, 2.7 + Math.sqrt(node.showsCount) * 1.28);
              const r = baseR * invScale * (isSelected || isHovered || isPlayCurrent ? 1.28 : 1);
              const hitR = Math.max(4.5 * invScale, r * 1.25);

              const showPulse =
                isSelected ||
                isPlayCurrent ||
                (isSingleTour && (node.isStart || node.isEnd)) ||
                (!isSingleTour && !selectedCity && node.showsCount >= 10);

              const showLabel = visibleLabelCities.has(node.city);

              const labelDist = r + 3.2 * invScale;
              const { dx, dy, anchor } = getLabelOffset(node.labelDir, labelDist);
              const fillColor =
                isSelected || isPlayCurrent || node.showsCount >= 6 || node.isStart || node.isEnd
                  ? 'var(--accent)'
                  : 'var(--gold)';

              return (
                <g
                  key={node.city}
                  transform={`translate(${node.x}, ${node.y})`}
                  className="map-city-node"
                  opacity={isDimmed ? 0.36 : 1}
                  role="button"
                  tabIndex={0}
                  aria-label={t(`${node.city}（${node.region}），共 ${node.showsCount} 场演出`)}
                  onMouseEnter={(e) =>
                    setHoveredCity(resolveNearestCityAtPointer(e.clientX, e.clientY, node.city))
                  }
                  onMouseMove={(e) =>
                    setHoveredCity(resolveNearestCityAtPointer(e.clientX, e.clientY, node.city))
                  }
                  onMouseLeave={() => setHoveredCity(null)}
                  onFocus={() => setHoveredCity(node.city)}
                  onBlur={() => setHoveredCity((prev) => (prev === node.city ? null : prev))}
                  onClick={(e) => {
                    e.stopPropagation();
                    const picked = resolveNearestCityAtPointer(e.clientX, e.clientY, node.city);
                    handleCityClick(picked);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleCityClick(node.city);
                    }
                  }}
                >
                  {/* 扩大透明点击热区 */}
                  <circle r={hitR} fill="transparent" />

                  {/* 动态脉冲光环 */}
                  {showPulse && (
                    <circle
                      r={r * 1.45}
                      fill="none"
                      stroke={fillColor}
                      strokeWidth={1.15 * invScale}
                      className="map-pulse-ring"
                    />
                  )}

                  {/* 选中双圈高亮 */}
                  {(isSelected || isPlayCurrent) && (
                    <circle
                      r={r * 1.75}
                      fill={fillColor}
                      opacity="0.18"
                    />
                  )}

                  {/* 城市实心圆点 */}
                  <circle
                    r={r}
                    fill={fillColor}
                    stroke="var(--bg-elevated)"
                    strokeWidth={1.25 * invScale}
                  />

                  {/* 城市标签 */}
                  {showLabel && (
                    <text
                      x={dx}
                      y={dy}
                      textAnchor={anchor}
                      fontSize={
                        (isSelected || isHovered || isPlayCurrent ? 10.8 : 9.1) * invScale
                      }
                      fontWeight={isSelected || isHovered || isPlayCurrent || node.majorHub ? 700 : 500}
                      className={`map-city-label${isSelected || isHovered || isPlayCurrent ? ' is-active' : ''}`}
                      strokeWidth={2.8 * invScale}
                      pointerEvents="none"
                    >
                      {t(node.city)}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* 左上角动态路线回放状态条 */}
        {activePlaybackStop && (
          <div className="map-playback-ticker">
            <span className="tag tag-accent font-mono">
              {playStep + 1} / {playbackSequence.length}
            </span>
            <strong>{t(activePlaybackStop.city)}</strong>
            <span className="font-mono" style={{ color: 'var(--ink-muted)' }}>
              {activePlaybackStop.date}
            </span>
            <span className="map-ticker-venue">{t(activePlaybackStop.venue)}</span>
          </div>
        )}

        {/* 右下角全球线上演唱会徽章（确保 233 场数据零遗漏） */}
        {geo.onlineStops.length > 0 && (
          <button
            type="button"
            className={`map-online-badge${selectedCity === '全球' ? ' active' : ''}`}
            onClick={() => handleCityClick('全球')}
            title={t('查看全球线上直播演唱会场次')}
          >
            <Globe size={13} />
            <span>
              {t(`全球线上演出 · ${geo.onlineStops.length} 场`)}
            </span>
          </button>
        )}

        {/* 悬浮城市气泡 */}
        {hoveredNode && tooltipStyle && (
          <div
            className={`map-tooltip${tooltipStyle.placeBelow ? ' is-below' : ''}`}
            style={{ left: tooltipStyle.left, top: tooltipStyle.top }}
            role="status"
          >
            <div className="map-tooltip-head">
              <strong>{t(hoveredNode.city)}</strong>
              <span className="map-tooltip-region">{t(hoveredNode.region)}</span>
              <span className="tag tag-accent font-mono">
                {hoveredNode.showsCount} {t('场')}
              </span>
            </div>
            <div className="map-tooltip-meta font-mono">
              {hoveredNode.firstDate === hoveredNode.lastDate
                ? hoveredNode.firstDate
                : `${hoveredNode.firstDate.slice(0, 4)} — ${hoveredNode.lastDate.slice(0, 4)}`}
              {hoveredNode.firstOrder !== undefined && (
                <span> · {t(`第 ${hoveredNode.firstOrder} 站`)}</span>
              )}
            </div>
            {hoveredNode.venues[0] && (
              <div className="map-tooltip-venue">
                {t(hoveredNode.venues[0])}
                {hoveredNode.venues.length > 1 ? t(` 等 ${hoveredNode.venues.length} 座场馆`) : ''}
              </div>
            )}
            <div className="map-tooltip-hint">
              {t(selectedCity === hoveredNode.city ? '再次点击取消筛选' : '点击固定查看并筛选下方场次')}
            </div>
          </div>
        )}
          </>
        )}
      </div>

      {/* 图例 + 大洲统计条 */}
      <div className="tour-map-footer">
        <div className="map-macro-strip">
          {MACRO_REGIONS.map((mr) => {
            const stat = geo.macroCounts[mr.id];
            if (stat.shows === 0) return null;
            return (
              <button
                key={mr.id}
                type="button"
                className="map-macro-chip"
                onClick={() => handleSelectPreset(mr.focusPreset)}
                title={t(`点击缩放至${mr.label}区域`)}
              >
                <span>{t(mr.label)}</span>
                <strong className="font-mono">
                  {stat.shows}
                  {t('场')}
                </strong>
                <span className="map-macro-cities font-mono">
                  {stat.cities}
                  {t('城')}
                </span>
              </button>
            );
          })}
        </div>

        <div className="map-legend">
          <span className="map-legend-item">
            <span className="map-legend-dot is-accent" />
            {t(isSingleTour ? '重点 / 起终站' : '高频枢纽 (≥6场)')}
          </span>
          <span className="map-legend-item">
            <span className="map-legend-dot is-gold" />
            {t('演出城市')}
          </span>
          <span className="map-legend-item">
            <span className="map-legend-line" />
            {t(isSingleTour ? '巡演时间序航线' : '跨洲际巡演走廊')}
          </span>
        </div>
      </div>

      {/* 底部交互详情区：选中城市档案卡 或 热门高频城市快选 */}
      {selectedCity === '全球' && geo.onlineStops.length > 0 ? (
        <div className="map-city-drawer">
          <div className="map-drawer-top">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
              <Globe size={16} style={{ color: 'var(--accent)' }} />
              <strong className="font-serif" style={{ fontSize: '1.05rem' }}>
                {t('全球线上直播演出')}
              </strong>
              <span className="tag tag-accent font-mono">
                {geo.onlineStops.length} {t('场')}
              </span>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onSelectCity(null)}
            >
              <X size={13} /> {t('清除筛选')}
            </button>
          </div>
          <div className="map-drawer-stops">
            {geo.onlineStops.map((st) => (
              <div key={st.id} className="map-drawer-stop-pill">
                <span className="font-mono" style={{ color: 'var(--ink-muted)' }}>
                  {st.date}
                </span>
                <span>{t(st.phase ?? st.tourTitle)}</span>
                <span style={{ color: 'var(--ink-muted)' }}>· {t(st.venue)}</span>
              </div>
            ))}
          </div>
        </div>
      ) : selectedNode ? (
        <div className="map-city-drawer">
          <div className="map-drawer-top">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={16} style={{ color: 'var(--accent)' }} />
              <strong className="font-serif" style={{ fontSize: '1.08rem' }}>
                {t(selectedNode.city)}
              </strong>
              <span className="tag">{t(selectedNode.region)}</span>
              <span className="tag tag-accent font-mono">
                {selectedNode.showsCount} {t('场演出')}
              </span>
              <span className="tag font-mono">
                {selectedNode.firstDate === selectedNode.lastDate
                  ? selectedNode.firstDate
                  : `${selectedNode.firstDate.slice(0, 4)}—${selectedNode.lastDate.slice(0, 4)}`}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              {onJumpToTable && (
                <button type="button" className="btn btn-sm" onClick={onJumpToTable}>
                  {t('定位到下方场次表 ↓')}
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onSelectCity(null)}
              >
                <X size={13} /> {t('清除城市筛选')}
              </button>
            </div>
          </div>

          {nearbyCities.length > 0 && (
            <div className="map-nearby-bar">
              <span className="map-nearby-label">{t('邻近城市切换：')}</span>
              {nearbyCities.map((nb) => (
                <button
                  key={nb.city}
                  type="button"
                  className="map-hot-chip"
                  onClick={() => handleCityClick(nb.city)}
                >
                  <span>{t(nb.city)}</span>
                  <span className="font-mono">
                    {nb.showsCount}
                    {t('场')}
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="map-drawer-grid">
            <div>
              <div className="map-drawer-label">{t(`曾登台场馆（${selectedNode.venues.length} 座）`)}</div>
              <div className="map-drawer-tags">
                {selectedNode.venues.map((v) => (
                  <span key={v} className="tag">
                    {t(v)}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="map-drawer-label">
                {t(
                  selectedNode.guests.length > 0
                    ? `同城公开嘉宾（${selectedNode.guests.length} 组）`
                    : '涉及巡演系列'
                )}
              </div>
              <div className="map-drawer-tags">
                {selectedNode.guests.length > 0
                  ? selectedNode.guests.slice(0, 12).map((g) => (
                      <span key={g} className="tag tag-gold">
                        {t(g)}
                      </span>
                    ))
                  : selectedNode.tourTitles.map((tt) => (
                      <span key={tt} className="tag">
                        {t(tt)}
                      </span>
                    ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="map-hot-cities">
          <span className="map-hot-label">{t('热门演出城市快选：')}</span>
          {topCities.map((c) => (
            <button
              key={c.city}
              type="button"
              className="map-hot-chip"
              onClick={() => handleCityClick(c.city)}
            >
              <span>{t(c.city)}</span>
              <span className="font-mono">{c.showsCount}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
