import { Suspense, useEffect } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './Navbar';
import Footer from './Footer';
import FullPageSpinner from '../ui/FullPageSpinner';
import ErrorBoundary from '../ui/ErrorBoundary';
import { pageTransition } from '../../lib/motion';

// App shell: sticky navbar, animated route outlet, footer. The outlet element
// is captured per pathname so the exiting page keeps its own content while
// AnimatePresence plays the leave animation.
export default function RootLayout() {
  const location = useLocation();
  const outlet = useOutlet();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={location.pathname} {...pageTransition}>
            {/* Lazy page chunks suspend here — navbar/footer stay mounted.
                The boundary keeps a page crash from blanking the whole app. */}
            <ErrorBoundary key={location.pathname}>
              <Suspense fallback={<FullPageSpinner />}>{outlet}</Suspense>
            </ErrorBoundary>
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}