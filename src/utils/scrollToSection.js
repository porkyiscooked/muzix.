import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

let lenis;

export function enableSmoothScroll() {
  lenis = new Lenis({
    autoRaf: true,
    lerp: 0.1,
    syncTouch: false,
    // Leave input to the browser while the preloader locks the document.
    virtualScroll: () => document.body.style.overflow !== 'hidden',
  });

  return () => {
    lenis.destroy();
    lenis = undefined;
  };
}

export default function scrollToSection(target, behavior = 'smooth') {
  const node = target === '#home' ? document.documentElement : document.getElementById(target.replace(/^#/, ''));
  if (!node) return;
  // Layout offsets ignore the small entrance transforms on section surfaces.
  let top = 0;
  for (let element = node; element; element = element.offsetParent) {
    top += element.offsetTop;
  }
  const margin = parseFloat(getComputedStyle(node).scrollMarginTop) || 0;
  const destination = Math.max(0, top - margin);
  if (lenis) {
    // Lazy routes can change the page height before ResizeObserver runs.
    lenis.resize();
    lenis.scrollTo(destination, { immediate: behavior === 'instant' });
  } else {
    window.scrollTo({ top: destination, behavior: 'instant' });
  }
}
