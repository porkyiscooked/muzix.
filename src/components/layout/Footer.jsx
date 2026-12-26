import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { INVITE_URL, WEBPLAYER_URL, SUPPORT_URL } from '../home/editorialData';
import { AnimatedLink, MagneticButton, MaskedImageReveal } from '../motion/Effects';
import scrollToSection from '../../utils/scrollToSection';

export default function Footer() {
  return <footer className="site-footer night" id="timeline">
    <div className="wrap">
      <div className="closing grid-main">
        <div>
          <h2>Bring music<br />to <em>your server.</em></h2>
          <div className="actions">
            <MagneticButton href={INVITE_URL} target="_blank" rel="noreferrer">Add to Discord <ArrowUpRight size={20} /></MagneticButton>
            <AnimatedLink external href={WEBPLAYER_URL}>Open Web Player</AnimatedLink>
          </div>
        </div>
        <img src="/images/muzix-logo-hug-sm.webp" width="560" height="560" alt="Muzix hugging the crimson logo beside a blue record" loading="lazy" />
      </div>
      <div className="foot-grid">
        <nav aria-label="Product"><h3>Product</h3>
          <Link to="/" state={{ scrollTarget: '#features' }}>Commands</Link>
          <Link to="/premium">Premium</Link><Link to="/docs">Documentation</Link>
          <AnimatedLink external href={WEBPLAYER_URL}>Web Player</AnimatedLink>
        </nav>
        <nav aria-label="Community"><h3>Community</h3>
          <AnimatedLink external href={SUPPORT_URL}>Support Server</AnimatedLink>
          <AnimatedLink external href="https://top.gg/bot/1328272164423729233/vote">Vote on Top.gg</AnimatedLink>
        </nav>
        <nav aria-label="Legal"><h3>Legal</h3>
          <Link to="/docs" state={{ scrollTarget: '#terms' }}>Terms of Service</Link>
          <Link to="/docs" state={{ scrollTarget: '#privacy' }}>Privacy Policy</Link>
        </nav>
        <div className="credit" id="creator"><button onClick={() => {
          scrollToSection('#home');
          document.querySelector('.brand')?.focus({ preventScroll: true });
        }}>Back to top <ArrowUp size={18} /></button><p>Developed by<br /><strong>Subhajit Sardar</strong></p></div>
      </div>
      <MaskedImageReveal className="mast-type"><svg aria-hidden="true" viewBox="0 0 1000 218">
        <text x="10" y="207" textLength="980" lengthAdjust="spacingAndGlyphs" fontSize="280" fontWeight="850" fill="currentColor">MUZIX</text>
      </svg></MaskedImageReveal>
    </div>
  </footer>;
}
