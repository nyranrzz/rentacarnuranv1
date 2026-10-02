import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { WhatsAppButton } from './WhatsAppButton';
import { RouteProgress } from '../utils/RouteProgress';

export function Layout() {
  const location = useLocation();

  return (
    <div className="flex flex-col min-h-screen">
      <RouteProgress />
      <Navbar />
      <main className="flex-1">
        {/*
          Pages cross over instead of snapping: the outgoing view fades up and
          the incoming one settles down into place. `mode="wait"` keeps them
          from overlapping (which would reflow the whole document), and short
          timings keep navigation feeling instant rather than staged.
        */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
