import { useState } from 'react';
import { Heart, ListMusic, SkipBack, SkipForward, Pause, Play, Hash, ArrowUpToLine } from 'lucide-react';
import { AnimatedList } from '../ui/Magic';
import { useDemo, time, tracks } from './demo';

export function Waveform({ ratio = 0.4 }) {
  return <div aria-hidden="true" className="waveform">{Array.from({ length: 64 }, (_, i) =>
    <i key={i} style={{ height: (18 + 75 * Math.abs(Math.sin(i * 2.5) * Math.cos(i * 0.17))) + '%', opacity: i / 64 < ratio ? 1 : 0.36 }} />)}</div>;
}

export function Queue() {
  const { order, send } = useDemo();
  return <AnimatedList>{order.slice(1).map((id, i) => <div key={id} className="queue-row">
    <img width="48" height="48" src={tracks[id].image} alt="" loading="lazy" />
    <div><strong>{tracks[id].name}</strong><small>{tracks[id].artist}</small></div>
    <time>{time(tracks[id].length)}</time>
    <button className="icon" disabled={!i} title={i ? 'Play next' : 'Next in queue'}
      aria-label={i ? 'Move ' + tracks[id].name + ' to the front' : 'Next in queue'} onClick={() => send('first', id)}><ArrowUpToLine size={18} /></button>
  </div>)}</AnimatedList>;
}

function Control({ label, children, ...props }) {
  return <button className="icon" aria-label={label} title={label} {...props}>{children}</button>;
}

export function Player({ compact = false }) {
  const { track, elapsed, playing, order, saved, send } = useDemo();
  const [queue, setQueue] = useState(false);
  const favourite = saved.includes(order[0]);
  return <div className={compact ? 'chat-player' : 'deck'}>
    {compact && <>
      <div className="channel"><Hash size={17} />music <span className="meta">Silent demo</span></div>
      <div className="chat-log"><span className="user">You</span><code>/play</code> <span>Midnight Drive</span></div>
      <div className="bot-response"><img width="24" height="24" src="/images/muzix_new-sm.webp" alt="" />Muzix <small>APP</small></div>
    </>}
    <div className="track">
      <img src={track.image} alt="" width="540" height="540" loading={compact ? 'eager' : 'lazy'} />
      <div className="track-info">
        {!compact && <span className="meta">Now playing</span>}
        <strong>{track.name}</strong><small>{track.artist}</small>
        {!compact && <Waveform ratio={elapsed / track.length} />}
      </div>
      {compact && <div className="controls">
        <Control label={playing ? 'Pause demo' : 'Play demo'} onClick={() => send('toggle')}>{playing ? <Pause /> : <Play />}</Control>
        <Control label="Skip track" onClick={() => send('next')}><SkipForward /></Control>
        <Control label="Queue" aria-expanded={queue} onClick={() => setQueue(!queue)}><ListMusic /></Control>
      </div>}
    </div>
    <div className="seek"><time>{time(elapsed)}</time>
      <input type="range" aria-label="Playback progress" min="0" max={track.length} value={elapsed}
        aria-valuetext={time(elapsed) + ' of ' + time(track.length)} style={{ '--progress': elapsed / track.length * 100 + '%' }}
        onChange={event => send('seek', Number(event.target.value))} />
      <time>{time(track.length)}</time></div>
    {compact && queue && <Queue />}
    {!compact && <div className="controls">
      <Control label="Previous track" onClick={() => send('previous')}><SkipBack /></Control>
      <Control label={playing ? 'Pause demo' : 'Play demo'} onClick={() => send('toggle')}>{playing ? <Pause /> : <Play />}</Control>
      <Control label="Next track" onClick={() => send('next')}><SkipForward /></Control>
      <Control label="Favourite track" aria-pressed={favourite} onClick={() => send('save')}><Heart fill={favourite ? 'currentColor' : 'none'} /></Control>
    </div>}
  </div>;
}
