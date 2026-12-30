import { flushSync } from 'react-dom';

type DocumentWithVT = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

/**
 * 原生 View Transitions API 封装：
 * - 支持主题切换时的圆形波纹扩散揭幕（clip-path circle from click origin）
 * - 支持路由切换与首页地图→巡演页地图共享元素无缝过渡
 * - 在不支持或开启「减弱动态效果」的环境中零开销降级直出
 */
export function runViewTransition(
  update: () => void,
  options: { kind?: 'theme' | 'route'; origin?: { x: number; y: number } } = {}
): void {
  const doc = document as DocumentWithVT;
  if (!doc.startViewTransition || prefersReducedMotion()) {
    update();
    return;
  }

  const root = document.documentElement;
  const kind = options.kind ?? 'route';
  root.setAttribute('data-vt', kind);

  if (kind === 'theme' && options.origin) {
    const { x, y } = options.origin;
    const maxR = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    root.style.setProperty('--vt-x', `${Math.round(x)}px`);
    root.style.setProperty('--vt-y', `${Math.round(y)}px`);
    root.style.setProperty('--vt-r', `${Math.ceil(maxR)}px`);
  }

  const transition = doc.startViewTransition(() => {
    flushSync(() => {
      update();
    });
  });

  transition.finished.finally(() => {
    root.removeAttribute('data-vt');
  });
}
