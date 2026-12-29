import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { LocateFixed } from 'lucide-react';
import { cues } from './nashaTeraLyrics';

function center(list, index, instant) {
  const row = list.children[Math.max(index, 0)];
  const top = index < 0 ? row.offsetTop - 12 : row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
  const longSeek = Math.abs(top - list.scrollTop) > list.clientHeight;
  list.scrollTo({
    top,
    behavior: instant || index < 0 || longSeek ? 'instant' : 'smooth',
  });
}

export default memo(function SyncedLyrics({ audioRef }) {
  const list = useRef(null);
  const resumeTimer = useRef(null);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(-1);
  const [following, follow] = useState(true);

  function resume() {
    clearTimeout(resumeTimer.current);
    follow(true);
  }

  function browse() {
    clearTimeout(resumeTimer.current);
    follow(false);
    resumeTimer.current = setTimeout(() => {
      if (!audioRef.current?.paused) follow(true);
    }, 3000);
  }

  useEffect(() => {
    const audio = audioRef.current;
    let frame;
    let index = -1;
    function sync() {
      const time = audio.currentTime;
      // Most frames stay within the same cue. Only re-render at a boundary.
      if (time >= (cues[index]?.start ?? 0) && time < (cues[index + 1]?.start ?? Infinity)) return;
      index = cues.findLastIndex(cue => cue.start <= time);
      setActive(index);
    }
    function tick() {
      sync();
      if (!audio.paused && !audio.seeking && !audio.ended) frame = requestAnimationFrame(tick);
    }
    function resync() {
      cancelAnimationFrame(frame);
      tick();
    }
    const events = ['playing', 'pause', 'seeking', 'seeked', 'ended', 'loadedmetadata'];
    events.forEach(name => audio.addEventListener(name, resync));
    audio.addEventListener('play', resume);
    audio.addEventListener('seeking', resume);
    resync();
    return () => {
      clearTimeout(resumeTimer.current);
      cancelAnimationFrame(frame);
      audio.removeEventListener('play', resume);
      audio.removeEventListener('seeking', resume);
      events.forEach(name => audio.removeEventListener(name, resync));
    };
  }, [audioRef]);
  useLayoutEffect(() => {
    if (following) center(list.current, active, reduced);
  }, [active, following, reduced]);

  useEffect(() => {
    if (!following) return;
    const panel = list.current;
    let width = panel.clientWidth;
    const observer = new ResizeObserver(() => {
      if (width === panel.clientWidth) return;
      width = panel.clientWidth;
      const row = panel.querySelector('[aria-current]');
      center(panel, Array.prototype.indexOf.call(panel.children, row), true);
    });
    observer.observe(panel);
    return () => observer.disconnect();
  }, [following]);

  function navigate(event, index) {
    const target = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: cues.length - 1 }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(cues.length - 1, target));
    browse();
    list.current.children[next].focus({ preventScroll: true });
    center(list.current, next, true);
  }

  return <>
    {!following && <button className="icon follow-line" aria-label="Follow current lyric" title="Follow current lyric"
      onClick={resume}><LocateFixed /></button>}
    <div className="lyric-scroll" ref={list} role="group" aria-label="Nasha Tera lyrics" lang="hi-Latn"
      onWheel={browse} onTouchMove={browse}>
      {cues.map(({ start, text, heading }, i) => <button key={start}
        aria-current={i === active ? 'time' : undefined} tabIndex={i === Math.max(active, 0) ? 0 : -1}
        onKeyDown={event => navigate(event, i)}
        onClick={() => {
          const audio = audioRef.current;
          audio.currentTime = start;
          // Before the first play, preload="none" can defer the seeking event.
          if (!audio.readyState) setActive(i);
          resume();
        }}>
        {heading && <span className="meta" lang="en">{heading}</span>}
        {text}
      </button>)}
    </div>
  </>;
});
