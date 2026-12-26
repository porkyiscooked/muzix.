import { useEffect, useLayoutEffect, useRef } from 'react';
import { ReactLenis, useLenis } from 'lenis/react';
import { useReducedMotion } from 'motion/react';
import { useLocation, useNavigationType } from 'react-router-dom';
import 'lenis/dist/lenis.css';
import scrollToSection, { bindScroll } from '../../utils/scrollToSection';

const options = {
  lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95,
  syncTouch: false, touchMultiplier: 1, anchors: true,
  infinite: false, autoRaf: true, allowNestedScroll: true,
};

function ScrollBridge() {
  const lenis = useLenis();
  useLayoutEffect(() => bindScroll(lenis), [lenis]);
  return null;
}

export default function SmoothScrollProvider({ children }) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    return () => { history.scrollRestoration = previous; };
  }, []);
  return <>
    {!reduced && <ReactLenis root options={options}><ScrollBridge /></ReactLenis>}
    {children}
  </>;
}

// Inside Suspense so targets exist before restoring a lazy route.
export function RoutePosition() {
  const { key, pathname, state, hash, search } = useLocation();
  const navigation = useNavigationType();
  const positions = useRef(new Map());
  useLayoutEffect(() => {
    const saved = positions.current;
    const target = state?.scrollTarget || hash;
    const restore = navigation === 'POP' && saved.has(key);
    const destination = restore ? saved.get(key) : target || 0;
    if (hash) history.replaceState(history.state, '', pathname + search);
    scrollToSection(destination, 'instant');
    // Recalculate after fonts/layout settle, including route changes from a modal.
    const frame = requestAnimationFrame(() => scrollToSection(destination, 'instant'));
    return () => {
      cancelAnimationFrame(frame);
      saved.set(key, window.scrollY);
    };
  }, [key, pathname, state, hash, search, navigation]);
  return null;
}
