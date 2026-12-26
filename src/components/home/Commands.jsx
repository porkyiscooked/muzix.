import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Minus, Plus, Search } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { featureSpecimens } from './editorialData';

const details = {
  '/play': ['Playback', 'Play a track by name.', 'Song name', '/play Midnight Drive'],
  '/queue': ['Queue', 'View upcoming tracks.'],
  '/lyrics': ['Playback', 'Display available lyrics.'],
  '/autoplay': ['Queue', 'Keep music playing when the queue ends.'],
  '/filter': ['Sound', 'Shape playback with audio filters.'],
  '/playlist': ['Library', 'Manage saved playlists.'],
};
const commands = featureSpecimens.filter(item => details[item.command]).map(({ command }) => {
  const [group, summary, parameter, example] = details[command];
  return { command, group, summary, parameter, example };
});
const categories = ['All', ...new Set(commands.map(item => item.group))];

function Row({ item }) {
  const { command, summary, parameter, example } = item;
  const id = command.slice(1);
  const [open, toggle] = useState(false);
  const [status, setStatus] = useState('');
  const reduced = useReducedMotion();
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setStatus('Copied ' + command);
    } catch {
      setStatus('Copy unavailable. Select the command text instead.');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(''), 2400);
  }
  return <motion.li layout="position" transition={{ duration: 0.22 }}>
    <div className="command-top">
      <button aria-expanded={open} aria-controls={'info-' + id} onClick={() => toggle(!open)}>
        <code>{command}</code><span>{summary}</span>{open ? <Minus /> : <Plus />}</button>
      <button className="icon" aria-label={'Copy ' + command} title={'Copy ' + command} onClick={copy}>
        {status.startsWith('Copied') ? <Check /> : <Copy />}</button>
    </div>
    <span role="status">{status}</span>
    <div id={'info-' + id}><AnimatePresence initial={false}>
      {open && <motion.div className="command-detail" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: reduced ? 0 : 0.25 }}>
        <dl>
          <dt>Syntax</dt><dd><code>{command}{parameter && ' [song name]'}</code></dd>
          <dt>Parameters</dt><dd>{parameter || 'Check the options shown in Discord.'}</dd>
          <dt>Example</dt><dd><code>{example || command}</code>{!example && ' in the Discord command picker'}</dd>
          <dt>Bot permissions</dt><dd>View Channels, Send Messages, Connect and Speak (general setup).</dd>
          <dt>Restrictions</dt><dd>No command-specific premium or user permission requirements are listed in the guide.</dd>
        </dl>
      </motion.div>}
    </AnimatePresence></div>
  </motion.li>;
}

export default function Commands() {
  const [query, search] = useState('');
  const [category, select] = useState('All');
  const results = commands.filter(item => (category === 'All' || item.group === category) &&
    [item.command, item.summary, item.group].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <section id="features" tabIndex={-1} className="directory wrap grid-main space">
    <div className="command-intro">
      <h2>Meet the <em>commands.</em></h2>
      <label><Search size={19} /><input type="search" placeholder="Search commands" aria-label="Search commands" value={query} onChange={event => search(event.target.value)} /></label>
      <div className="choices" role="group" aria-label="Command category">{categories.map(group =>
        <button key={group} aria-pressed={category === group} onClick={() => select(group)}>{group}</button>)}</div>
    </div>
    <div className="results">
      <span className="sr-only" role="status">{results.length} commands</span>
      <ul>{results.map(item => <Row key={item.command} item={item} />)}</ul>
      {!results.length && <div className="empty">No matching commands. <button onClick={() => { select('All'); search(''); }}>Clear filters</button></div>}
      <p id="stats">You can also save favourites and manage playback with Discord server controls. <Link to="/docs" state={{ scrollTarget: '#guide' }}>Read the guide <ArrowUpRight size={16} /></Link></p>
    </div>
  </section>;
}
