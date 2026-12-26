// Adapted from Magic UI's bento-grid, animated-list and animated-beam (MIT).
import { Children, useEffect, useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export function BentoGrid({ children }) {
  return <div className="bento">{children}</div>;
}

export function BentoCard({ name, className, children, ...props }) {
  return <motion.article className={`panel ${className}`} {...props}><h3>{name}</h3>{children}</motion.article>;
}

// Queue order is controlled by the user. Keep every row reachable immediately.
export function AnimatedList({ children }) {
  const reduced = useReducedMotion();
  return <ol className="queue"><AnimatePresence initial={false} mode="popLayout">
    {Children.toArray(children).map(item => <motion.li key={item.key} layout="position"
      initial={reduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.22 }}>{item}</motion.li>)}
  </AnimatePresence></ol>;
}

export function AnimatedBeam({ containerRef, fromRef, toRef, delay = 0 }) {
  const id = useId();
  const reduced = useReducedMotion();
  const [path, setPath] = useState('');
  useEffect(() => {
    const container = containerRef.current;
    const observer = new ResizeObserver(() => {
      if (!container?.isConnected || !fromRef.current || !toRef.current) return;
      const rect = container.getBoundingClientRect();
      const point = ref => {
        const box = ref.current.getBoundingClientRect();
        return [box.x - rect.x + box.width / 2, box.y - rect.y + box.height / 2];
      };
      const [x, y] = point(fromRef);
      const [end, bottom] = point(toRef);
      setPath(`M ${x} ${y} Q ${(x + end) / 2} ${y - 12} ${end} ${bottom}`);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [containerRef, fromRef, toRef]);
  return <svg className="beam" aria-hidden="true" fill="none">
    <path d={path} stroke="#737378" />
    {!reduced && <><defs><motion.linearGradient id={id} initial={{ x1: '-40%', x2: '0%' }}
      whileInView={{ x1: '100%', x2: '140%' }} transition={{ duration: 0.82, delay }} viewport={{ once: true }}>
      <stop stopColor="#ff7295" stopOpacity="0" /><stop offset=".65" stopColor="#ff7295" /><stop offset="1" stopColor="#ff7295" stopOpacity="0" />
    </motion.linearGradient></defs><path d={path} strokeWidth="2" stroke={`url(#${id})`} /></>}
  </svg>;
}
