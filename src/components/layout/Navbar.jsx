import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion, useMotionValueEvent, useScroll, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useLenis } from 'lenis/react';
import { INVITE_URL, SUPPORT_URL, WEBPLAYER_URL } from '../home/editorialData';
import { AnimatedLink, MagneticButton, StaggerContainer } from '../motion/Effects';
import scrollToSection from '../../utils/scrollToSection';

function Links({ close }) {
  const { pathname } = useLocation();
  return <>
    <Link className="ink-link" to="/" state={{ scrollTarget: '#features' }} onClick={event => {
      close?.();
      if (pathname !== '/' || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      scrollToSection('#features');
      document.getElementById('features')?.focus({ preventScroll: true });
    }}>Commands</Link>
    <NavLink className="ink-link" to="/premium" onClick={close}>Premium</NavLink>
    <NavLink className="ink-link" to="/docs" onClick={close}>Documentation</NavLink>
    <AnimatedLink href={SUPPORT_URL} target="_blank" rel="noreferrer" onClick={close}>Support</AnimatedLink>
  </>;
}

function MobileMenu({ close, opener }) {
  const dialog = useRef(null);
  const lenis = useLenis();
  const reduced = useReducedMotion();
  useEffect(() => {
    const node = dialog.current;
    const trigger = opener.current;
    const previous = document.body.style.overflow;
    lenis?.stop();
    document.body.style.overflow = 'hidden';
    node.showModal();
    return () => {
      node.close();
      document.body.style.overflow = previous;
      lenis?.start();
      trigger?.focus({ preventScroll: true });
    };
  }, [opener, lenis]);
  return <dialog aria-label="Navigation" id="mobile-navigation" ref={dialog} data-lenis-prevent="" onCancel={close}>
    <div className="menu-top"><strong>Muzix</strong><button aria-label="Close menu" onClick={close}><X /></button></div>
    <nav aria-label="Mobile">
      <StaggerContainer className="menu-links">
        {['Commands', 'Premium', 'Documentation', 'Support', 'Web player'].map((name, i) =>
          <motion.div key={name} variants={{ hidden: { y: 12, opacity: 0.5 }, visible: { y: 0, opacity: 1, transition: { duration: reduced ? 0 : 0.32 } } }}>
            {i < 3 ? <Link to={['/', '/premium', '/docs'][i]} state={i === 0 ? { scrollTarget: '#features' } : undefined} onClick={close}>{name}<ArrowUpRight /></Link>
              : <AnimatedLink href={i === 3 ? SUPPORT_URL : WEBPLAYER_URL} external onClick={close}>{name}</AnimatedLink>}
          </motion.div>)}
      </StaggerContainer>
      <MagneticButton href={INVITE_URL} target="_blank" rel="noreferrer" onClick={close}>Add to Discord <ArrowUpRight size={19} /></MagneticButton>
    </nav>
  </dialog>;
}

export default function Navbar() {
  const { pathname, key } = useLocation();
  const [openKey, setOpenKey] = useState(null);
  const open = openKey === key;
  const [compact, setCompact] = useState(false);
  const opener = useRef(null);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', value => {
    if ((value > 60) !== compact) setCompact(value > 60);
  });
  useEffect(() => {
    const desktop = matchMedia('(min-width: 1100px)');
    const dismiss = () => setOpenKey(null);
    desktop.addEventListener('change', dismiss);
    return () => desktop.removeEventListener('change', dismiss);
  }, []);
  return <header className={`masthead ${compact ? 'compact' : ''} ${pathname === '/premium' ? 'night' : ''}`}>
    <div className="wrap header-inner">
      <Link className="brand" to="/" aria-label="Muzix home" onClick={event => {
        if (pathname === '/' && !event.metaKey && !event.ctrlKey) { event.preventDefault(); scrollToSection('#home'); }
      }}><img src="/images/muzix_new-sm.webp" alt="" width="42" height="42" />Muzix</Link>
      <nav aria-label="Main" className="desktop-links"><Links /></nav>
      <div className="header-actions">
        <AnimatedLink external href={WEBPLAYER_URL}>Web player</AnimatedLink>
        <MagneticButton href={INVITE_URL} target="_blank" rel="noreferrer">Add to Discord <ArrowUpRight size={18} /></MagneticButton>
        <button ref={opener} className="menu-toggle" aria-haspopup="dialog" aria-expanded={open} aria-label="Open menu" onClick={() => setOpenKey(key)}><Menu /></button>
      </div>
    </div>
    {open && <MobileMenu close={() => setOpenKey(null)} opener={opener} />}
  </header>;
}
