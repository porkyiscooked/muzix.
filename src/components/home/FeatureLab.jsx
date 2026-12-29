import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ListRestart, Pause, Play } from 'lucide-react';
import { BentoGrid, BentoCard } from '../ui/Magic';
import { tracks, useDemo } from './demo';
import { Player, Queue } from './Player';
import SyncedLyrics from './SyncedLyrics';

const presets = { 'Bass boost': [10, 8, 3, 0, -2], Nightcore: [-2, 0, 3, 7, 9], Vaporwave: [4, 3, 0, -3, -8] };
const bands = ['60 Hz', '250 Hz', '1 kHz', '4 kHz', '16 kHz'];
const lists = { 'Night shift': [0, 2, 1, 3], 'Summer rail': [1, 3, 0, 2], 'In bloom': [3, 2, 0, 1] };

function Filters() {
  const [values, change] = useState(presets['Bass boost']);
  return <BentoCard name="Audio filters" className="filters">
    <div className="eq">{values.map((value, i) => <label key={bands[i]}>
      <span>{value > 0 ? '+' : ''}{value}</span>
      <input type="range" aria-label={bands[i]} aria-valuetext={value + ' decibels'} min="-12" max="12" value={value}
        onChange={event => change(values.with(i, Number(event.target.value)))} />
      {bands[i]}</label>)}</div>
    <div className="choices">{Object.entries(presets).map(([label, levels]) =>
      <button key={label} aria-pressed={values === levels} onClick={() => change(levels)}>{label}</button>)}</div>
  </BentoCard>;
}

function Playlists() {
  const [list, choose] = useState('Night shift');
  const { send } = useDemo();
  return <BentoCard name="Playlists" className="playlists">
    <div className="sleeves">{lists[list].slice(0, 3).map((id, i) =>
      <motion.img layout="position" key={id} src={tracks[id].image} loading="lazy" alt={tracks[id].name}
        width="540" height="540" style={{ zIndex: 3 - i }} transition={{ duration: 0.32 }} />)}</div>
    <div className="choices">{Object.keys(lists).map(label =>
      <button key={label} aria-pressed={label === list} onClick={() => { choose(label); send('playlist', lists[label]); }}>{label}</button>)}</div>
  </BentoCard>;
}

export default function FeatureLab({ labRef }) {
  const { elapsed, track, autoplay, playing, order, send, audioProps } = useDemo();
  const next = tracks[order[1]];
  const activeLine = track.lines ? Math.floor(elapsed / 4) % track.lines.length : 0;
  return <section ref={labRef} id="sound-guide" className="wrap space lab">
    <div className="section-title">
      <h2>Everything you need.<br /><em>One voice channel.</em></h2>
      <span className="meta">Interactive demos</span>
    </div>
    <BentoGrid>
      <BentoCard name="Music playback" className="playback night"><Player /></BentoCard>
      <BentoCard name="Smart queue" className="up-next" id="overlap">
        <p>Move a track to the front or skip to the next song.</p>
        <Queue />
        <button className="text-action" onClick={() => send('next')}>Skip to next <ListRestart size={20} /></button>
      </BentoCard>
      <Filters /><Playlists />
      <BentoCard name="Lyrics" className="lyrics">
        {track.audio ? <SyncedLyrics audioRef={audioProps.ref} /> :
          <div className="verses">{track.lines.map((line, i) => <p key={line} className={i === activeLine ? 'current' : ''}>{line}</p>)}</div>}
        <button className="song-action" aria-label={(playing ? 'Pause ' : 'Play ') + track.name} onClick={() => send('toggle')}>
          <img src={track.image} alt="" width="48" height="48" loading="lazy" />
          <span><strong>{track.name}</strong><small>{track.artist}{!track.audio && ' / Demo'}</small></span>
          <span className="song-icon">{playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}</span>
        </button>
      </BentoCard>
      <BentoCard name="Autoplay" className="autoplay night">
        <img className="autoplay-cover" src={track.image} width="540" height="540" alt="" loading="lazy" />
        <button role="switch" aria-checked={autoplay} aria-label="Autoplay" onClick={() => send('auto')}><span /></button>
        <button className="song-action" aria-label={'Skip to ' + next.name + ' by ' + next.artist} onClick={() => send('next')}>
          <img src={next.image} width="48" height="48" alt="" loading="lazy" />
          <span><strong>{next.name}</strong><small>{next.artist}</small></span>
          <span className="meta">{autoplay ? 'Up next' : 'Autoplay off'}</span>
          <span className="song-icon"><ArrowRight size={23} /></span>
        </button>
      </BentoCard>
    </BentoGrid>
  </section>;
}
