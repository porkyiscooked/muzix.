import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

const ease = [0.22, 1, 0.36, 1];
const cut = [0.76, 0, 0.24, 1];
const enter = { hidden: { opacity: 0.65, y: 14 }, visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease } } };

export function Reveal({ children, ...props }) {
  const reduced = useReducedMotion();
  return <motion.div {...props} variants={enter} initial={reduced ? false : 'hidden'} whileInView="visible" viewport={{ once: true }}>{children}</motion.div>;
}

export function StaggerContainer({ children, ...props }) {
  const reduced = useReducedMotion();
  return <motion.div {...props} initial={reduced ? false : 'hidden'} animate="visible"
    variants={{ visible: { transition: { staggerChildren: 0.065 } } }}>{children}</motion.div>;
}

export function TextReveal({ children, className }) {
  const reduced = useReducedMotion();
  return <span className={`line-mask ${className || ''}`}><motion.span
    variants={{ hidden: { y: '94%' }, visible: { y: 0, transition: { duration: reduced ? 0 : 0.86, ease } } }}
  >{children}</motion.span></span>;
}

export function ParallaxImage({ distance = 28, ...props }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, distance]);
  return <motion.img ref={ref} alt="" {...props} style={reduced ? undefined : { y }} />;
}

export function MagneticButton({ children, href, className = '', ...props }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const Tag = href ? motion.a : motion.button;
  function move(event) {
    if (reduced || event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - box.left - box.width / 2) * 0.035);
    y.set((event.clientY - box.top - box.height / 2) * 0.06);
  }
  return <Tag className={`action ${className}`} href={href} {...props}
    onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }}>
    <motion.span style={{ x, y }}>{children}</motion.span>
  </Tag>;
}

export function AnimatedLink({ children, external = false, className = '', ...props }) {
  return <a className={`ink-link ${className}`} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...props}>
    {children}{external && <ArrowUpRight size={17} aria-hidden="true" />}
  </a>;
}

export function PageTransition({ children }) {
  const reduced = useReducedMotion();
  return <motion.div initial={reduced ? false : { opacity: 0.84 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, ease: cut }}>{children}</motion.div>;
}

export function MaskedImageReveal({ children, className = '' }) {
  const reduced = useReducedMotion();
  return <div className={`image-mask ${className}`}><motion.div
    initial={reduced ? false : { y: '15%' }} whileInView={{ y: 0 }} viewport={{ once: true }}
    transition={{ duration: 0.75, ease }}>{children}</motion.div></div>;
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const reduced = useReducedMotion();
  return reduced ? null : <motion.div aria-hidden="true" className="reading-progress" style={{ scaleX: scrollYProgress }} />;
}
