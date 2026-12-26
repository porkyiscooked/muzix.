import { useRef, useSyncExternalStore } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { AudioLines, Pause, SkipForward, UserRound, Volume2 } from 'lucide-react';
import { AnimatedBeam } from '../ui/Magic';
import { tracks } from './demo';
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

function Frame({ step }) {
  return <div className="story-frame">
    <div><span className="meta">0{step + 1} / Listening demo</span>
      <h2>{captions[step]}</h2>
      {step === 0 && <Diagram />}</div>
    <div className="story-sample">
      {step === 0 ? <div className="request"><AudioLines /><code>/play</code> Midnight Drive</div> :
        <>
          <div className="record"><img loading="lazy" src={tracks[0].image} alt="Midnight Drive album cover" width="540" height="540" /></div>
          <div className="bot-response"><img src="/images/muzix_new-sm.webp" width="24" height="24" alt="" /> Muzix <small>NOW PLAYING</small></div>
          <div className="song-line">Midnight Drive <Pause size={18} /><SkipForward size={18} /></div>
          {step === 1 ? <div className="story-bar" /> : <>
            <Waveform />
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
    <motion.div style={step ? { y } : undefined}><Frame step={step} /></motion.div>
  </motion.div>;
}

function StickyStory() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  // Keep the mask, typing and progress bar on the same scroll timeline.
  const progress = useTransform(() => scrollYProgress.get());
  const typing = useTransform(progress, [0, 0.17], ['inset(0 78% 0 0)', 'inset(0 0% 0 0)']);
  const fill = useTransform(progress, [0.34, 0.66], [0, 0.8]);
  return <div ref={ref} className="story-distance">
    <motion.div className="story-pin wrap" style={{ '--typing': typing, '--played': fill }}>
      {captions.map((label, i) => <Stage key={label} step={i} progress={progress} />)}
    </motion.div>
  </div>;
}

export default function ListeningStory() {
  const sticky = useSyncExternalStore(subscribe, () => desktop.matches);
  return <section id="about" className="listening night" aria-label="From a command to a shared listening experience">
    {sticky ? <StickyStory /> : <div className="wrap">{captions.map((label, i) => <Frame key={label} step={i} />)}</div>}
  </section>;
}
