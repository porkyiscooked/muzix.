import { createContext, useContext, useEffect, useReducer } from 'react';
import { useReducedMotion } from 'motion/react';

export const tracks = [
  { name: 'Midnight Drive', artist: 'Aoi Signal', length: 214, image: '/images/cover-0.webp', lines: ['The city turns to indigo', 'One more turn before the bridge', 'Your voice comes through the radio', 'And morning finds us on the ridge'] },
  { name: 'Coastal Line', artist: 'Nami Club', length: 192, image: '/images/cover-1.webp', lines: ['A summer train across the bay', 'Every window full of blue', 'Counting waves along the way', 'I saved the sea-side seat for you'] },
  { name: 'Red Eclipse', artist: 'Orbit Room', length: 246, image: '/images/cover-2.webp', lines: ['The pines stand still', 'A copper sky', 'One ribbon of light', 'And the moon rolls by'] },
  { name: 'Bloom Again', artist: 'Petal FM', length: 178, image: '/images/cover-3.webp', lines: ['Seeds in the cracks', 'Streets dressed in pink', 'The rain came early', 'The flowers followed'] },
];
export const time = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
export const Demo = createContext(null);
export const useDemo = () => useContext(Demo);
const initial = { order: [0, 1, 2, 3], elapsed: 76, playing: true, autoplay: true, saved: [] };

function update(state, { type, value }) {
  const { order, saved, elapsed } = state;
  const current = order[0];
  switch (type) {
    case 'toggle': return { ...state, playing: !state.playing };
    case 'auto': return { ...state, autoplay: !state.autoplay };
    case 'seek': return { ...state, elapsed: value };
    case 'save': return { ...state, saved: saved.includes(current) ? saved.filter(id => id !== current) : [...saved, current] };
    case 'first': return { ...state, order: [current, value, ...order.slice(1).filter(id => id !== value)] };
    case 'playlist': return { ...state, order: value, elapsed: 0 };
    case 'previous': return { ...state, order: [order.at(-1), ...order.slice(0, -1)], elapsed: 0 };
    case 'tick':
      if (elapsed < tracks[current].length - 1) return { ...state, elapsed: elapsed + 1 };
      if (!state.autoplay) return { ...state, elapsed: 0, playing: false };
      return update(state, { type: 'next' });
    case 'next': return { ...state, order: [...order.slice(1), current], elapsed: 0 };
    default: return state;
  }
}

export function useDemoState(visible) {
  const reduced = useReducedMotion();
  const [state, dispatch] = useReducer(update, reduced, paused => ({ ...initial, playing: !paused }));
  useEffect(() => {
    if (!visible || !state.playing) return;
    const id = setInterval(() => { if (!document.hidden) dispatch({ type: 'tick' }); }, 1000);
    return () => clearInterval(id);
  }, [visible, state.playing]);
  return { ...state, track: tracks[state.order[0]], send: (type, value) => dispatch({ type, value }) };
}
