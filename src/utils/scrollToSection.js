let controller;

export function bindScroll(instance) {
  controller = instance;
  return () => { if (controller === instance) controller = undefined; };
}

export default function scrollToSection(target, behavior = 'smooth') {
  const top = typeof target === 'number' || target === '#home';
  const node = top ? null : document.getElementById(target.replace(/^#/, ''));
  if (!node && !top) return;
  const destination = node || (typeof target === 'number' ? target : 0);
  if (controller) {
    controller.resize();
    controller.scrollTo(destination, { immediate: behavior === 'instant', force: true });
  } else if (node) {
    node.scrollIntoView({ behavior: 'instant', block: 'start' });
  } else {
    window.scrollTo({ top: destination, behavior: 'instant' });
  }
}
