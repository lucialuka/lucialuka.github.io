import '../styles.css';
import { initSite } from './site.js';

initSite();

const canvas = document.getElementById('scene-canvas');
if (canvas instanceof HTMLCanvasElement) {
  const boot = () => {
    import('./scene.js')
      .then((mod) => mod.mountScene(canvas))
      .catch(() => {
        document.documentElement.classList.add('scene-fallback');
      });
  };
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(boot, { timeout: 800 });
  } else {
    window.setTimeout(boot, 80);
  }
}
