// Shared Framer Motion variants — one motion language across the whole app.
// Usage: <motion.div variants={fadeInUp} initial="hidden" animate="visible" />

export const EASE = [0.22, 1, 0.36, 1];

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4, ease: EASE } },
};

export const fadeInUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.35, ease: EASE } },
};

// Parent orchestrates children that use staggerItem (or fadeInUp).
export const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

export const staggerItem = fadeInUp;

// Route-level enter/exit — consumed by RootLayout's AnimatePresence.
export const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.25, ease: EASE },
};

// Collapsible panels (mobile menu, accordions).
export const collapse = {
  hidden: { height: 0, opacity: 0 },
  visible: { height: 'auto', opacity: 1, transition: { duration: 0.25, ease: EASE } },
  exit: { height: 0, opacity: 0, transition: { duration: 0.2, ease: EASE } },
};