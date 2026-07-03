import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PhoneFrame } from './components/PhoneFrame';
import { TabBar } from './components/TabBar';
import { ReleasePage } from './pages/ReleasePage';
import { ResonancePage } from './pages/ResonancePage';
import { CityPage } from './pages/CityPage';
import { FootprintPage } from './pages/FootprintPage';
import { LetterPage } from './pages/LetterPage';
import { CompanionPage } from './pages/CompanionPage';
import { ResonanceProvider } from './context/ResonanceContext';
import { FootprintProvider } from './context/FootprintContext';
import { LetterProvider } from './context/LetterContext';
import { ThemeProvider } from './context/ThemeContext';
import type { TabId } from './types';

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

function App() {
  const [activeTab, setActiveTab] = useState<TabId>('release');

  const renderPage = () => {
    switch (activeTab) {
      case 'release':
        return <ReleasePage />;
      case 'resonance':
        return <ResonancePage />;
      case 'city':
        return <CityPage />;
      case 'footprint':
        return <FootprintPage />;
      case 'letter':
        return <LetterPage />;
      case 'companion':
        return <CompanionPage />;
      default:
        return <ReleasePage />;
    }
  };

  return (
    <ThemeProvider>
      <PhoneFrame>
        <LetterProvider>
          <FootprintProvider>
            <ResonanceProvider>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  variants={pageVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="flex-1 flex flex-col overflow-hidden"
                >
                  {renderPage()}
                </motion.div>
              </AnimatePresence>
              <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
            </ResonanceProvider>
          </FootprintProvider>
        </LetterProvider>
      </PhoneFrame>
    </ThemeProvider>
  );
}

export default App;
