import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowUpRight, Check, Plus } from 'lucide-react';
import { SUPPORT_URL } from '../components/home/editorialData';
import { MagneticButton, PageTransition, StaggerContainer, TextReveal } from '../components/motion/Effects';
import scrollToSection from '../utils/scrollToSection';

const plans = { Weekly: 15, Monthly: 49, Yearly: 399, Lifetime: 999 };
const faq = [
  ['How do I activate both bots?', 'Join Hollow Hearts, tag a developer in the server chat and share your selected duration and Discord server. The developer will guide you through payment and activation.'],
  ['How long does access last?', 'Choose weekly, monthly, yearly or lifetime access. Each option covers both auxiliary bots for one Discord server.'],
  ['How do renewals work?', 'Ask a developer in Hollow Hearts to confirm the expiry date and renewal process for your plan.'],
  ['Where can I get help?', <>Visit <a href={SUPPORT_URL} target="_blank" rel="noreferrer">Hollow Hearts</a> for help with your purchase or activation.</>],
];

export default function Premium() {
  const [plan, choose] = useState('Monthly');
  const reduced = useReducedMotion();
  return <PageTransition><div className="premium night">
    <section className="wrap grid-main premium-hero">
      <div><p className="meta kicker"><span />Muzix premium</p>
        <StaggerContainer><h1><TextReveal>More music.</TextReveal><TextReveal><em>More rooms.</em></TextReveal></h1></StaggerContainer>
        <p>Add Muzix 2 and Muzix 3 to one Discord server. With two additional music bots, you can host listening sessions in more voice channels.</p>
        <button className="text-action" onClick={() => { document.getElementById('how-to-buy').focus({ preventScroll: true }); scrollToSection('#how-to-buy'); }}>How to buy <ArrowDown size={18} /></button>
      </div>
      <div className="duo">
        <img src="/images/muzix-2-green-sm.webp" width="480" height="720" alt="Muzix 2 with green headphones and a record" />
        <img src="/images/muzix-3-blue-sm.webp" width="480" height="720" alt="Muzix 3 with blue headphones and a microphone" />
      </div>
    </section>
    <section className="wrap" id="package-auxiliary">
      <div className="pricing" id="how-to-buy" tabIndex={-1}>
        <div><span className="meta">One server / Both auxiliary bots</span><h2>Muzix 2 + Muzix 3</h2>
          <div className="choices" role="group" aria-label="Duration">{Object.keys(plans).map(name =>
            <button key={name} aria-pressed={name === plan} onClick={() => choose(name)}>{name}</button>)}</div>
          <div aria-live="polite" aria-atomic="true" className="price">
            <motion.strong key={plan} initial={reduced ? false : { opacity: 0.65, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.21 }}>&#8377;{plans[plan]}</motion.strong>
            <span>{plan} total / INR</span>
          </div>
          <p>Save &#8377;{plans.Monthly * 12 - plans.Yearly} with yearly access compared with 12 monthly purchases.</p>
        </div>
        <div><h3>Included in every plan</h3>
          <p><Check />Premium for both Muzix 2 and Muzix 3</p>
          <p><Check />Activation for one Discord server</p>
          <h3>How to buy</h3>
          <p>Join Hollow Hearts and tag a developer in chat. Tell them your server and selected duration, then follow their payment and activation instructions.</p>
          <MagneticButton href={SUPPORT_URL} target="_blank" rel="noreferrer">Purchase through Discord <ArrowUpRight size={18} /></MagneticButton>
        </div>
      </div>
    </section>
    <section className="wrap space faq"><h2>Questions?</h2>
      {faq.map(([question, answer]) => <details key={question}><summary>{question}<Plus /></summary><p>{answer}</p></details>)}
      <Link className="ink-link" to="/docs" state={{ scrollTarget: '#terms' }}>Terms of Service <ArrowUpRight size={17} /></Link>
    </section>
  </div></PageTransition>;
}
