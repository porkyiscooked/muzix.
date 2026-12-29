import { useEffect, useRef, useSyncExternalStore } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { AudioLines, Pause, Play, UserRound, Volume2 } from 'lucide-react';
import { AnimatedBeam } from '../ui/Magic';
import { featured, useDemo } from './demo';
import { Waveform } from './Player';

const desktop = matchMedia('(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)');
function subscribe(callback) {
  desktop.addEventListener('change', callback);
  return () => desktop.removeEventListener('change', callback);
}

function Diagram() {
  const box = useRef(null);
  const user = useRef(null);
  const bot = useRef(null);
  const room = useRef(null);
  return <div ref={box} className="diagram" aria-label="From a listener through Muzix to a voice channel">
    <span ref={user}><UserRound /></span><span ref={bot}><img width="32" height="32" src="/images/muzix_new-sm.webp" alt="Muzix" /></span><span ref={room}><Volume2 /></span>
    <AnimatedBeam containerRef={box} fromRef={user} toRef={bot} />
    <AnimatedBeam containerRef={box} fromRef={bot} toRef={room} delay={0.65} />
  </div>;
}

const captions = ['One command.', 'A track begins.', 'The room joins in.'];

function Turntable({ progress }) {
  const { audioProps: { ref: audioRef }, send, playing, track } = useDemo();
  const active = track === featured && playing;
  const host = useRef(null);
  const near = useInView(host, { margin: '240px', once: true });
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: host, offset: ['start end', 'end start'] });
  useEffect(() => {
    const element = host.current;
    if (!near || !window.WebGL2RenderingContext) return;
    let disposed = false;
    let dispose;
    import('./turntable').then(({ mountTurntable }) => {
      if (!disposed && audioRef.current) dispose = mountTurntable(element, reduced ? null : progress || scrollYProgress, audioRef.current);
    }).catch(() => { /* The album sleeve is the non-WebGL version. */ });
    return () => {
      disposed = true;
      dispose?.();
    };
  }, [near, progress, reduced, scrollYProgress, audioRef]);
  return <div ref={host} className="turntable">
    <div className="record"><img loading="lazy" src={featured.image} alt="" width="540" height="540" /></div>
    <button className="text-action" onClick={() => send('feature')}>
      {active ? <Pause size={18} /> : <Play size={18} />}
      {active ? 'Pause' : 'Play'} {featured.name} / {featured.artist}
    </button>
  </div>;
}

function StorySong({ pinned, step }) {
  const { track, elapsed, playing } = useDemo();
  const ratio = track === featured ? elapsed / featured.length : 0;
  return <>
    <div className="bot-response"><img src="/images/muzix_new-sm.webp" width="24" height="24" alt="" /> Muzix <small>{track === featured && playing ? 'NOW PLAYING' : 'FEATURED'}</small></div>
    <div className="song-line">{pinned && <img loading="lazy" src={featured.image} alt="" width="46" height="46" />}{featured.name} / {featured.artist}</div>
    {step === 1 ? <div className="story-bar" style={{ '--played': ratio }} /> : <Waveform ratio={ratio} />}
  </>;
}

function Frame({ step, pinned = false }) {
  return <div className="story-frame">
    <div><span className="meta">0{step + 1} / Listening demo</span>
      <h2>{captions[step]}</h2>
      {step === 0 && <Diagram />}</div>
    <div className="story-sample">
      {step === 0 ? <div className="request"><AudioLines /><code>/play</code> {featured.name}</div> :
        <>
          {!pinned && (step === 1 ? <Turntable /> : <div className="record"><img loading="lazy" src={featured.image} alt={featured.name + ' album cover'} width="540" height="540" /></div>)}
          <StorySong step={step} pinned={pinned} />
          {step === 2 && <>
            <div className="listeners"><div>{['A','K','M'].map(initial => <span key={initial}>{initial}</span>)}</div>Listening together</div>
            <p className="next-line">Queue / Coastal Line, Red Eclipse</p>
          </>}
        </>}
    </div>
  </div>;
}

function Stage({ progress, step }) {
  const start = step / 3;
  const range = [start - .07, start + .07];
  const clipPath = useTransform(progress, range, ['inset(100% 0 0 0)', 'inset(0% 0 0 0)']);
  const y = useTransform(progress, range, [48, 0]);
  return <motion.div className="stage" style={step ? { clipPath } : undefined}>
    <motion.div style={step ? { y } : undefined}><Frame step={step} pinned /></motion.div>
  </motion.div>;
}

function StickyStory() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  // Keep the mask, typing and progress bar on the same scroll timeline.
  const progress = useTransform(() => scrollYProgress.get());
  const typing = useTransform(progress, [0, 0.17], ['inset(0 78% 0 0)', 'inset(0 0% 0 0)']);
  return <div ref={ref} className="story-distance">
    <motion.div className="story-pin wrap" style={{ '--typing': typing }}>
      {captions.map((label, i) => <Stage key={label} step={i} progress={progress} />)}
      <Turntable progress={progress} />
    </motion.div>
  </div>;
}

export default function ListeningStory() {
  const sticky = useSyncExternalStore(subscribe, () => desktop.matches);
  return <section id="about" className="listening night" aria-label="From a command to a shared listening experience">
    {sticky ? <StickyStory /> : <div className="wrap">{captions.map((label, i) => <Frame key={label} step={i} />)}</div>}
  </section>;
}
