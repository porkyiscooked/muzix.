import { MotionConfig } from 'motion/react';
import Navbar from './Navbar';
import Footer from './Footer';
import SmoothScrollProvider from './SmoothScrollProvider';
import { ScrollProgress } from '../motion/Effects';
import scrollToSection from '../../utils/scrollToSection';

export default function Layout({ children }) {
  return <MotionConfig reducedMotion="user">
    <SmoothScrollProvider>
      <a className="skip-link" href="#main" onClick={event => {
        event.preventDefault();
        document.getElementById('main').focus({ preventScroll: true });
        scrollToSection(0, 'instant');
      }}>Skip to content</a>
      <Navbar />
      <ScrollProgress />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
    </SmoothScrollProvider>
  </MotionConfig>;
}
