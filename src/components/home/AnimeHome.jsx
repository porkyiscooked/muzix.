import { memo, useRef } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { INVITE_URL } from './editorialData';
import { MagneticButton, ParallaxImage, StaggerContainer, TextReveal } from '../motion/Effects';
import { Demo, useDemoState } from './demo';
import { Player } from './Player';
import Story from './ListeningStory';
import FeatureLab from './FeatureLab';
import Commands from './Commands';
import scrollToSection from '../../utils/scrollToSection';

const ListeningStory = memo(Story);

function Hero({ heroRef, spinning }) {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, -150]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const wordY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  return <section id="home" ref={heroRef} className="campaign">
    <div className="hero wrap grid-main">
    <div className="hero-copy">
      <div className="meta kicker"><span aria-hidden="true" />Discord music bot</div>
      <StaggerContainer><h1><TextReveal>Your server.</TextReveal><TextReveal className="crimson"><em>Your soundtrack.</em></TextReveal></h1></StaggerContainer>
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
      <motion.div className="hero-word" aria-hidden="true" style={reduced ? undefined : { y: wordY }}>MUZIX</motion.div>
      <div className="album-scene">
        <picture>
          <source media="(max-width: 767px)" srcSet="/images/muzix-hero-wave-sm.webp" />
          <ParallaxImage src="/images/muzix-hero-wave.webp" srcSet="/images/muzix-hero-wave-sm.webp 580w, /images/muzix-hero-wave.webp 900w" sizes="39vw" width="900" height="1350" alt="Muzix waving with one hand on her headphones" fetchPriority="high" />
        </picture>
      </div>
      <motion.div className="pressing" aria-hidden="true" style={reduced ? undefined : { y, rotate }}>
        <img className={spinning ? 'spinning' : ''} src="/images/muzix_new-sm.webp" width="120" height="120" alt="" />
      </motion.div>
      <motion.div className="embed" initial={reduced ? false : { y: 24, opacity: 0.65 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>
        <Player compact />
      </motion.div>
    </div>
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
      <audio {...demo.audioProps} />
      <Hero heroRef={hero} spinning={heroVisible && demo.playing && !!demo.track.audio} />
      <ListeningStory />
      <FeatureLab labRef={lab} />
    </Demo.Provider>
    <Commands />
  </>;
}
