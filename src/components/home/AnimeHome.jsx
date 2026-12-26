import { memo, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowUpRight, Music2, Music } from 'lucide-react';
import { INVITE_URL } from './editorialData';
import { MagneticButton, ParallaxImage, StaggerContainer, TextReveal } from '../motion/Effects';
import { Demo, useDemoState } from './demo';
import { Player } from './Player';
import Story from './ListeningStory';
import FeatureLab from './FeatureLab';
import Commands from './Commands';
import scrollToSection from '../../utils/scrollToSection';

const ListeningStory = memo(Story);

function Hero({ heroRef }) {
  const reduced = useReducedMotion();
  return <section id="home" ref={heroRef} className="hero wrap grid-main">
    <div className="hero-copy">
      <div className="meta kicker"><span aria-hidden="true" />Discord music bot</div>
      <StaggerContainer><h1><TextReveal>Your server.</TextReveal><TextReveal className="crimson">Your <em>soundtrack.</em></TextReveal></h1></StaggerContainer>
      <p>Play music with friends in Discord. Manage your queue, discover lyrics and customize your sound without leaving your voice channel.</p>
      <div className="actions">
        <MagneticButton href={INVITE_URL} target="_blank" rel="noreferrer">Add to Discord <ArrowUpRight size={20} /></MagneticButton>
        <MagneticButton className="outline-action" onClick={() => {
          document.getElementById('features')?.focus({ preventScroll: true });
          scrollToSection('#features');
        }}>Explore commands <ArrowDown size={18} /></MagneticButton>
      </div>
    </div>
    <div className="hero-art">
      <div className="album-scene">
        <div className="pressing" aria-hidden="true" />
        <Music aria-hidden="true" className="note one" /><Music2 aria-hidden="true" className="note two" />
        <picture>
          <source media="(max-width: 767px)" srcSet="/images/muzix-hero-wave-sm.webp" />
          <ParallaxImage src="/images/muzix-hero-wave.webp" srcSet="/images/muzix-hero-wave-sm.webp 580w, /images/muzix-hero-wave.webp 900w" sizes="39vw" width="900" height="1350" alt="Muzix waving with one hand on her headphones" fetchPriority="high" />
        </picture>
      </div>
      <motion.div className="embed" initial={reduced ? false : { y: 24, opacity: 0.65 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>
        <Player compact />
      </motion.div>
    </div>
  </section>;
}

export default function AnimeHome() {
  const hero = useRef(null);
  const lab = useRef(null);
  const heroVisible = useInView(hero);
  const labVisible = useInView(lab);
  const demo = useDemoState(heroVisible || labVisible);
  return <>
    <Demo.Provider value={demo}>
      <Hero heroRef={hero} />
      <ListeningStory />
      <FeatureLab labRef={lab} />
    </Demo.Provider>
    <Commands />
  </>;
}
