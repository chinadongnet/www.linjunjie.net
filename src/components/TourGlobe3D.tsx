import { Globe2, Pause, Play } from 'lucide-react';
import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { GLOBE_LAND_RINGS } from '../data/globeGeo';
import type { CityMapNode, TourRouteArc } from '../data/tourGeo';
import { playSoundFx } from '../utils/soundFx';

interface TourGlobe3DProps {
  cities: CityMapNode[];
  arcs: TourRouteArc[];
  selectedCity?: string | null;
  onSelectCity: (city: string) => void;
  compact?: boolean;
  t: (text: string) => string;
}

interface GlobePreset {
  id: string;
  label: string;
  yaw: number;
  pitch: number;
}

const GLOBE_PRESETS: GlobePreset[] = [
  { id: 'asia', label: '亚洲核心', yaw: 114, pitch: 22 },
  { id: 'oceania', label: '东南亚 / 澳新', yaw: 132, pitch: -16 },
  { id: 'na', label: '北美洲', yaw: -98, pitch: 38 },
  { id: 'eu', label: '欧洲', yaw: 4, pitch: 48 }
];

const DEG = Math.PI / 180;

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function latLonToVec3(lonDeg: number, latDeg: number): Vec3 {
  const lam = lonDeg * DEG;
  const phi = latDeg * DEG;
  const cosPhi = Math.cos(phi);
  return {
    x: cosPhi * Math.sin(lam),
    y: Math.sin(phi),
    z: cosPhi * Math.cos(lam)
  };
}

function rotatePoint(v: Vec3, yawRad: number, pitchRad: number): Vec3 {
  const cy = Math.cos(-yawRad);
  const sy = Math.sin(-yawRad);
  const x1 = v.x * cy + v.z * sy;
  const z1 = -v.x * sy + v.z * cy;
  const cp = Math.cos(pitchRad);
  const sp = Math.sin(pitchRad);
  return {
    x: x1,
    y: v.y * cp - z1 * sp,
    z: v.y * sp + z1 * cp
  };
}

interface ThemePalette {
  bg: string;
  bgElevated: string;
  bgSubtle: string;
  border: string;
  borderStrong: string;
  ink: string;
  inkSecondary: string;
  inkMuted: string;
  accent: string;
  gold: string;
  isNight: boolean;
}

function readThemePalette(): ThemePalette {
  const s = getComputedStyle(document.documentElement);
  const get = (v: string, fb: string) => s.getPropertyValue(v).trim() || fb;
  const theme = document.documentElement.getAttribute('data-theme');
  return {
    bg: get('--bg', '#f8f4ec'),
    bgElevated: get('--bg-elevated', '#fffdf8'),
    bgSubtle: get('--bg-subtle', '#efe9dc'),
    border: get('--border', '#dfd6c5'),
    borderStrong: get('--border-strong', '#c8bca6'),
    ink: get('--ink', '#1a1815'),
    inkSecondary: get('--ink-secondary', '#4a453e'),
    inkMuted: get('--ink-muted', '#726b60'),
    accent: get('--accent', '#9f3e2b'),
    gold: get('--gold', '#8c621d'),
    isNight: theme === 'night'
  };
}

// 预计算陆地 3D 单位向量环，避免渲染循环重复三角函数计算
const LAND_RING_VECS: Vec3[][] = GLOBE_LAND_RINGS.map((flat) => {
  const pts: Vec3[] = [];
  for (let i = 0; i < flat.length; i += 2) {
    pts.push(latLonToVec3(flat[i] / 10, flat[i + 1] / 10));
  }
  return pts;
});

function buildGreatCirclePoints(a: Vec3, b: Vec3, steps = 26): Vec3[] {
  const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z));
  const omega = Math.acos(dot);
  if (omega < 0.002) return [a, b];
  const sinO = Math.sin(omega);
  const liftMax = Math.min(0.24, omega * 0.13);
  const pts: Vec3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const s0 = Math.sin((1 - t) * omega) / sinO;
    const s1 = Math.sin(t * omega) / sinO;
    const alt = 1 + liftMax * Math.sin(Math.PI * t);
    pts.push({
      x: (a.x * s0 + b.x * s1) * alt,
      y: (a.y * s0 + b.y * s1) * alt,
      z: (a.z * s0 + b.z * s1) * alt
    });
  }
  return pts;
}

export function TourGlobe3D({
  cities,
  arcs,
  selectedCity = null,
  onSelectCity,
  compact = false,
  t
}: TourGlobe3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [autoSpin, setAutoSpin] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  });
  const [hoveredInfo, setHoveredInfo] = useState<{
    node: CityMapNode;
    x: number;
    y: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const rotRef = useRef({
    yaw: 114,
    pitch: 20,
    vx: 0,
    vy: 0,
    targetYaw: null as number | null,
    targetPitch: null as number | null
  });
  const autoSpinRef = useRef(autoSpin);
  autoSpinRef.current = autoSpin;
  const hoveredCityRef = useRef<string | null>(null);
  const paletteRef = useRef<ThemePalette>(
    typeof document !== 'undefined' ? readThemePalette() : ({} as ThemePalette)
  );
  const screenNodesRef = useRef<{ node: CityMapNode; sx: number; sy: number; r: number }[]>([]);

  const dragRef = useRef<{
    pointerId: number;
    lastX: number;
    lastY: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);

  const cityVecs = useMemo(
    () =>
      cities.map((c) => ({
        node: c,
        vec: latLonToVec3(c.lon, c.lat)
      })),
    [cities]
  );

  const precomputedArcs = useMemo(() => {
    const byName = new Map(cityVecs.map((cv) => [cv.node.city, cv.vec]));
    const out: { from: string; to: string; pts: Vec3[] }[] = [];
    for (const a of arcs) {
      const v1 = byName.get(a.fromCity);
      const v2 = byName.get(a.toCity);
      if (!v1 || !v2) continue;
      out.push({ from: a.fromCity, to: a.toCity, pts: buildGreatCirclePoints(v1, v2, 26) });
    }
    return out;
  }, [arcs, cityVecs]);

  // 选中城市变化时平滑旋转地球至该城正面
  useEffect(() => {
    if (!selectedCity) return;
    const found = cities.find((c) => c.city === selectedCity);
    if (!found) return;
    rotRef.current.targetYaw = found.lon;
    rotRef.current.targetPitch = Math.max(-55, Math.min(58, found.lat));
  }, [selectedCity, cities]);

  // 监听主题切换，实时同步 Canvas 配色
  useEffect(() => {
    paletteRef.current = readThemePalette();
    const obs = new MutationObserver(() => {
      paletteRef.current = readThemePalette();
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  const focusRegion = useCallback((preset: GlobePreset) => {
    rotRef.current.targetYaw = preset.yaw;
    rotRef.current.targetPitch = preset.pitch;
    rotRef.current.vx = 0;
    rotRef.current.vy = 0;
    playSoundFx('nav');
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(280, Math.round(rect.width));
      height = compact ? Math.min(410, Math.max(300, Math.round(width * 0.44))) : Math.min(480, Math.max(340, Math.round(width * 0.48)));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const draw = (nowMs: number) => {
      const rot = rotRef.current;

      // 平滑相机转向目标点 / 惯性阻尼 / 自动慢速自转
      if (rot.targetYaw !== null && rot.targetPitch !== null) {
        let dyaw = rot.targetYaw - rot.yaw;
        while (dyaw > 180) dyaw -= 360;
        while (dyaw < -180) dyaw += 360;
        const dpitch = rot.targetPitch - rot.pitch;
        rot.yaw += dyaw * 0.1;
        rot.pitch += dpitch * 0.1;
        if (Math.abs(dyaw) < 0.25 && Math.abs(dpitch) < 0.25) {
          rot.yaw = rot.targetYaw;
          rot.pitch = rot.targetPitch;
          rot.targetYaw = null;
          rot.targetPitch = null;
        }
      } else if (!dragRef.current) {
        if (Math.abs(rot.vx) > 0.01 || Math.abs(rot.vy) > 0.01) {
          rot.yaw += rot.vx;
          rot.pitch = Math.max(-62, Math.min(62, rot.pitch + rot.vy));
          rot.vx *= 0.92;
          rot.vy *= 0.92;
        } else if (autoSpinRef.current && !hoveredCityRef.current && !selectedCity) {
          rot.yaw = (rot.yaw + 0.11) % 360;
        }
      }

      if (rot.yaw > 180) rot.yaw -= 360;
      if (rot.yaw < -180) rot.yaw += 360;

      const pal = paletteRef.current;
      const cx = width / 2;
      const cy = height / 2;
      const R = Math.min(width, height) * 0.43;
      const yawRad = rot.yaw * DEG;
      const pitchRad = rot.pitch * DEG;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // 1. 柔和外大气光晕
      const halo = ctx.createRadialGradient(cx, cy, R * 0.88, cx, cy, R * 1.18);
      halo.addColorStop(0, pal.isNight ? 'rgba(216, 155, 82, 0.16)' : 'rgba(159, 62, 43, 0.09)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // 2. 海洋球体立体光照
      const oceanGrad = ctx.createRadialGradient(
        cx - R * 0.28,
        cy - R * 0.28,
        R * 0.08,
        cx,
        cy,
        R
      );
      oceanGrad.addColorStop(0, pal.bgElevated);
      oceanGrad.addColorStop(0.75, pal.bg);
      oceanGrad.addColorStop(1, pal.bgSubtle);

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = oceanGrad;
      ctx.fill();
      ctx.clip();

      // 3. 球面经纬网线
      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 0.65;
      ctx.globalAlpha = pal.isNight ? 0.45 : 0.65;
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        let penDown = false;
        for (let lon = -180; lon <= 180; lon += 6) {
          const p = rotatePoint(latLonToVec3(lon, lat), yawRad, pitchRad);
          if (p.z > 0) {
            const sx = cx + p.x * R;
            const sy = cy - p.y * R;
            if (!penDown) {
              ctx.moveTo(sx, sy);
              penDown = true;
            } else {
              ctx.lineTo(sx, sy);
            }
          } else {
            penDown = false;
          }
        }
        ctx.stroke();
      }
      for (let lon = -180; lon < 180; lon += 30) {
        ctx.beginPath();
        let penDown = false;
        for (let lat = -84; lat <= 84; lat += 6) {
          const p = rotatePoint(latLonToVec3(lon, lat), yawRad, pitchRad);
          if (p.z > 0) {
            const sx = cx + p.x * R;
            const sy = cy - p.y * R;
            if (!penDown) {
              ctx.moveTo(sx, sy);
              penDown = true;
            } else {
              ctx.lineTo(sx, sy);
            }
          } else {
            penDown = false;
          }
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // 4. 球面陆地轮廓（含平滑球面边缘裁切，杜绝背面穿透伪影）
      ctx.fillStyle = pal.isNight ? '#282d3a' : pal.bgSubtle;
      ctx.strokeStyle = pal.borderStrong;
      ctx.lineWidth = 0.85;
      ctx.lineJoin = 'round';

      for (const ring of LAND_RING_VECS) {
        let anyFront = false;
        const rotated: Vec3[] = new Array(ring.length);
        for (let i = 0; i < ring.length; i++) {
          const rp = rotatePoint(ring[i], yawRad, pitchRad);
          rotated[i] = rp;
          if (rp.z > 0.01) anyFront = true;
        }
        if (!anyFront) continue;

        ctx.beginPath();
        let started = false;
        for (let i = 0; i < rotated.length; i++) {
          const p = rotated[i];
          let px = p.x;
          let py = p.y;
          if (p.z < 0) {
            const len = Math.hypot(px, py) || 1;
            px /= len;
            py /= len;
          }
          const sx = cx + px * R;
          const sy = cy - py * R;
          if (!started) {
            ctx.moveTo(sx, sy);
            started = true;
          } else {
            ctx.lineTo(sx, sy);
          }
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore(); // 解除球体裁剪，允许立体高空航线优雅跃出球体边缘

      // 球体外轮廓描边
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = pal.borderStrong;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // 5. 立体高空大圆航线 + 动态流光脉冲粒子
      const pulsePhase = (nowMs * 0.00028) % 1;
      const focusName = hoveredCityRef.current ?? selectedCity;

      precomputedArcs.forEach((arc, idx) => {
        const isRelated = focusName !== null && (arc.from === focusName || arc.to === focusName);
        const alpha = focusName ? (isRelated ? 0.92 : 0.14) : 0.52;
        const color = isRelated ? pal.accent : pal.gold;

        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = isRelated ? 1.85 : 1.15;
        ctx.globalAlpha = alpha;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();

        let penDown = false;
        const projected: { sx: number; sy: number; z: number }[] = [];
        for (const pt of arc.pts) {
          const rp = rotatePoint(pt, yawRad, pitchRad);
          const sx = cx + rp.x * R;
          const sy = cy - rp.y * R;
          projected.push({ sx, sy, z: rp.z });
          if (rp.z > -0.14) {
            if (!penDown) {
              ctx.moveTo(sx, sy);
              penDown = true;
            } else {
              ctx.lineTo(sx, sy);
            }
          } else {
            penDown = false;
          }
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // 动态脉冲流光粒子沿航线飞行
        const tIdx = Math.floor(((pulsePhase + idx * 0.17) % 1) * (projected.length - 1));
        const comet = projected[tIdx];
        if (comet && comet.z > -0.08 && alpha > 0.25) {
          ctx.globalAlpha = Math.min(1, alpha + 0.35);
          ctx.fillStyle = pal.accent;
          ctx.beginPath();
          ctx.arc(comet.sx, comet.sy, isRelated ? 2.8 : 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // 6. 正半球巡演城市光点（按 z 深度与场次绘制）
      const screenNodes: { node: CityMapNode; sx: number; sy: number; r: number; z: number }[] = [];
      for (const cv of cityVecs) {
        const rp = rotatePoint(cv.vec, yawRad, pitchRad);
        if (rp.z <= 0.04) continue;
        const sx = cx + rp.x * R;
        const sy = cy - rp.y * R;
        const isActive = cv.node.city === selectedCity || cv.node.city === hoveredCityRef.current;
        const baseR = Math.min(7.5, 2.5 + Math.sqrt(cv.node.showsCount) * 1.08);
        screenNodes.push({
          node: cv.node,
          sx,
          sy,
          r: isActive ? baseR * 1.32 : baseR,
          z: rp.z
        });
      }
      screenNodes.sort((a, b) => a.node.showsCount - b.node.showsCount);

      const pulseBeat = (nowMs * 0.0012) % 1;
      for (const sn of screenNodes) {
        const isSelected = sn.node.city === selectedCity;
        const isHovered = sn.node.city === hoveredCityRef.current;
        const isMajor = sn.node.showsCount >= 6 || sn.node.isStart || sn.node.isEnd;
        const color = isSelected || isHovered || isMajor ? pal.accent : pal.gold;
        const edgeFade = Math.min(1, (sn.z - 0.04) * 4.5);

        ctx.save();
        ctx.globalAlpha = selectedCity && !isSelected && !isHovered ? edgeFade * 0.42 : edgeFade;

        // 枢纽与选中城市脉冲光环
        if (isSelected || isHovered || sn.node.showsCount >= 10) {
          ctx.beginPath();
          ctx.arc(sn.sx, sn.sy, sn.r * (1.1 + pulseBeat * 1.6), 0, Math.PI * 2);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.2;
          ctx.globalAlpha *= 1 - pulseBeat;
          ctx.stroke();
          ctx.globalAlpha = selectedCity && !isSelected && !isHovered ? edgeFade * 0.42 : edgeFade;
        }

        ctx.beginPath();
        ctx.arc(sn.sx, sn.sy, sn.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = pal.bgElevated;
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.restore();
      }

      // 7. 防重叠城市标签
      const placedLabels: { x1: number; y1: number; x2: number; y2: number }[] = [];
      const labelOrder = [...screenNodes].sort((a, b) => {
        if (a.node.city === hoveredCityRef.current) return -1;
        if (b.node.city === hoveredCityRef.current) return 1;
        if (a.node.city === selectedCity) return -1;
        if (b.node.city === selectedCity) return 1;
        return b.node.showsCount - a.node.showsCount;
      });

      ctx.font = '600 11px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textBaseline = 'middle';
      for (const sn of labelOrder) {
        const forced = sn.node.city === selectedCity || sn.node.city === hoveredCityRef.current;
        if (!forced && sn.z < 0.28) continue;
        if (!forced && !sn.node.majorHub && sn.node.showsCount < 5 && screenNodes.length > 18) continue;

        const label = t(sn.node.city);
        const tw = ctx.measureText(label).width + 8;
        const lx = sn.sx + sn.r + 5;
        const ly = sn.sy;
        const box = { x1: lx - 2, y1: ly - 7, x2: lx + tw, y2: ly + 7 };
        const collides =
          !forced &&
          placedLabels.some((b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2));
        if (collides) continue;
        placedLabels.push(box);

        ctx.save();
        ctx.lineWidth = 3;
        ctx.strokeStyle = pal.bgElevated;
        ctx.lineJoin = 'round';
        ctx.strokeText(label, lx, ly);
        ctx.fillStyle = forced ? pal.ink : pal.inkSecondary;
        ctx.fillText(label, lx, ly);
        ctx.restore();
      }

      screenNodesRef.current = screenNodes;
      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [cityVecs, precomputedArcs, selectedCity, compact, t]);

  const hitTest = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    let best: { node: CityMapNode; x: number; y: number } | null = null;
    let bestD = 16;
    for (const sn of screenNodesRef.current) {
      const d = Math.hypot(sn.sx - x, sn.sy - y);
      if (d < bestD) {
        bestD = d;
        best = { node: sn.node, x: sn.sx, y: sn.sy };
      }
    }
    return best;
  }, []);

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    rotRef.current.targetYaw = null;
    rotRef.current.targetPitch = null;
    rotRef.current.vx = 0;
    rotRef.current.vy = 0;
    dragRef.current = {
      pointerId: e.pointerId,
      lastX: e.clientX,
      lastY: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      moved: false
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (drag) {
      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 4) {
        drag.moved = true;
        setIsDragging(true);
        setHoveredInfo(null);
        hoveredCityRef.current = null;
      }
      if (drag.moved) {
        rotRef.current.yaw -= dx * 0.38;
        rotRef.current.pitch = Math.max(-62, Math.min(62, rotRef.current.pitch + dy * 0.34));
        rotRef.current.vx = -dx * 0.25;
        rotRef.current.vy = dy * 0.2;
      }
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      return;
    }

    const hit = hitTest(e.clientX, e.clientY);
    hoveredCityRef.current = hit?.node.city ?? null;
    setHoveredInfo(hit);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
    if (drag?.moved) {
      setIsDragging(false);
      return;
    }
    const hit = hitTest(e.clientX, e.clientY);
    if (hit) {
      playSoundFx('nav');
      onSelectCity(hit.node.city);
    }
  };

  return (
    <div ref={wrapRef} className={`globe3d-wrap${isDragging ? ' is-dragging' : ''}`}>
      <canvas
        ref={canvasRef}
        className="globe3d-canvas"
        aria-label={t('可拖拽旋转的 3D 巡演地球仪')}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          hoveredCityRef.current = null;
          setHoveredInfo(null);
        }}
      />

      <div className="globe3d-hud-top">
        <span className="globe3d-badge font-mono">
          <Globe2 size={12} /> {t('3D 正射地球仪 · 拖拽自由旋转')}
        </span>
        <button
          type="button"
          className="globe3d-mini-btn"
          onClick={() => setAutoSpin((v) => !v)}
          title={t(autoSpin ? '暂停地球自转' : '开启地球自转')}
        >
          {autoSpin ? <Pause size={12} /> : <Play size={12} />}
          <span>{t(autoSpin ? '自转中' : '已暂停')}</span>
        </button>
      </div>

      <div className="globe3d-hud-bottom">
        {GLOBE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="globe3d-mini-btn"
            onClick={() => focusRegion(preset)}
          >
            {t(preset.label)}
          </button>
        ))}
      </div>

      {hoveredInfo && (
        <div
          className="map-tooltip"
          style={{
            left: `${Math.max(90, Math.min((wrapRef.current?.clientWidth ?? 400) - 90, hoveredInfo.x))}px`,
            top: `${Math.max(55, hoveredInfo.y)}px`
          }}
        >
          <div className="map-tooltip-head">
            <strong>{t(hoveredInfo.node.city)}</strong>
            <span className="map-tooltip-region">{t(hoveredInfo.node.region)}</span>
            <span className="tag tag-accent font-mono">
              {hoveredInfo.node.showsCount} {t('场')}
            </span>
          </div>
          <div className="map-tooltip-meta font-mono">
            {hoveredInfo.node.firstDate === hoveredInfo.node.lastDate
              ? hoveredInfo.node.firstDate
              : `${hoveredInfo.node.firstDate.slice(0, 4)} — ${hoveredInfo.node.lastDate.slice(0, 4)}`}
          </div>
          <div className="map-tooltip-hint">{t('点击查看该城市演出场次 →')}</div>
        </div>
      )}
    </div>
  );
}
