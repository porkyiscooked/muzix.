import { createContext, useContext, useEffect, useReducer, useRef } from 'react';

export const featured = {
  name: 'Nasha Tera', artist: 'SAMVÉ', length: 287,
  image: '/images/nasha-tera.jpg', audio: '/nasha-tera.mp3',
  artistUrl: 'https://music.amazon.in/artists/B0HX5L8DJQ/samv%C3%A9',
  links: {
    Spotify: 'https://open.spotify.com/track/56tSnWIkyfYMlGioVIVCc6',
    'Apple Music': 'https://music.apple.com/us/song/nasha-tera/6850373188',
    'Amazon Music': 'https://music.amazon.in/albums/B0HX61HVFF?marketplaceId=A3K6Y4MI8GDYMT&musicTerritory=IN&ref=dm_sh_YUErc7UU8UVKPhjM7017MduYB&trackAsin=B0HX6BJWCT',
  },
};

export const tracks = [
  featured,
  { name: 'Coastal Line', artist: 'Nami Club', length: 192, image: '/images/cover-1.webp', lines: ['A summer train across the bay', 'Every window full of blue', 'Counting waves along the way', 'I saved the sea-side seat for you'] },
  { name: 'Red Eclipse', artist: 'Orbit Room', length: 246, image: '/images/cover-2.webp', lines: ['The pines stand still', 'A copper sky', 'One ribbon of light', 'And the moon rolls by'] },
  { name: 'Bloom Again', artist: 'Petal FM', length: 178, image: '/images/cover-3.webp', lines: ['Seeds in the cracks', 'Streets dressed in pink', 'The rain came early', 'The flowers followed'] },
];
export const time = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
export const Demo = createContext(null);
export const useDemo = () => useContext(Demo);
const initial = { order: [0, 1, 2, 3], elapsed: 0, playing: false, autoplay: true, saved: [], error: false };

function update(state, { type, value }) {
  const { order, saved, elapsed } = state;
  const current = order[0];
  switch (type) {
    case 'audio':
      if (current !== 0 || (state.elapsed === value.elapsed && state.playing === value.playing && state.error === value.error)) return state;
      return { ...state, ...value };
    case 'feature': return { ...state, order: [0, ...order.filter(Boolean)], elapsed: 0, playing: false };
    case 'toggle': return { ...state, playing: !state.playing };
    case 'auto': return { ...state, autoplay: !state.autoplay };
    case 'seek': return { ...state, elapsed: value };
    case 'save': return { ...state, saved: saved.includes(current) ? saved.filter(id => id !== current) : [...saved, current] };
    case 'first': return { ...state, order: [current, value, ...order.slice(1).filter(id => id !== value)] };
    case 'playlist': return { ...state, order: value, elapsed: 0, playing: false, error: false };
    case 'previous': return update(state, { type: 'playlist', value: [order.at(-1), ...order.slice(0, -1)] });
    case 'tick':
      if (elapsed < tracks[current].length - 1) return { ...state, elapsed: elapsed + 1 };
      if (!state.autoplay) return { ...state, elapsed: 0, playing: false };
      return update(state, { type: 'next' });
    case 'next': return update(state, { type: 'playlist', value: [...order.slice(1), current] });
    default: return state;
  }
}

export function useDemoState(visible) {
  const audioRef = useRef(null);
  const [state, dispatch] = useReducer(update, initial);
  const track = tracks[state.order[0]];
  useEffect(() => {
    const audio = audioRef.current;
    return () => audio.pause();
  }, []);
  useEffect(() => {
    if (!visible || !state.playing || track.audio) return;
    const id = setInterval(() => { if (!document.hidden) dispatch({ type: 'tick' }); }, 1000);
    return () => clearInterval(id);
  }, [visible, state.playing, track]);

  function sync(error = false) {
    const audio = audioRef.current;
    if (!audio) return;
    dispatch({ type: 'audio', value: { elapsed: Math.floor(audio.currentTime), playing: !audio.paused, error } });
  }
  function send(type, value) {
    const audio = audioRef.current;
    if (type === 'feature' || (track.audio && type === 'toggle')) {
      if (!track.audio) dispatch({ type: 'feature' });
      if (audio.paused) {
        audio.play().catch(error => { if (error.name !== 'AbortError') sync(true); });
      } else audio.pause();
      return;
    }
    if (track.audio && type === 'seek') {
      audio.currentTime = value;
      sync();
      return;
    }
    if (track.audio && ['next', 'previous', 'playlist'].includes(type)) {
      audio.pause();
      audio.currentTime = 0;
    }
    dispatch({ type, value });
  }
  const audioProps = {
    ref: audioRef, src: featured.audio, preload: 'none',
    onTimeUpdate: () => sync(), onPlay: () => sync(), onPause: () => sync(),
    onError: () => sync(true),
    onEnded: () => {
      if (state.autoplay) send('next');
      else send('seek', 0);
    },
  };
  return { ...state, track, send, audioProps };
}
