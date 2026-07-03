import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Smartphone } from 'lucide-react';
import { ParticleBg } from './ParticleBg';

type PhoneModel = 'iphone13' | 'iphone14pro';

interface PhoneSpec {
  width: number;
  height: number;
  topInset: number;
  bottomInset: number;
  notchWidth: number;
  notchHeight: number;
  isDynamicIsland: boolean;
}

const PHONE_SPECS: Record<PhoneModel, PhoneSpec> = {
  iphone13: {
    width: 390,
    height: 844,
    topInset: 44,
    bottomInset: 34,
    notchWidth: 160,
    notchHeight: 32,
    isDynamicIsland: false,
  },
  iphone14pro: {
    width: 393,
    height: 852,
    topInset: 59,
    bottomInset: 34,
    notchWidth: 126,
    notchHeight: 37,
    isDynamicIsland: true,
  },
};

interface PhoneFrameProps {
  children: React.ReactNode;
}

export function PhoneFrame({ children }: PhoneFrameProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [phoneModel, setPhoneModel] = useState<PhoneModel>('iphone14pro');

  useEffect(() => {
    const check = () => {
      setIsMobile(window.innerWidth < 768);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const togglePhoneModel = useCallback(() => {
    setPhoneModel((prev) => (prev === 'iphone13' ? 'iphone14pro' : 'iphone13'));
  }, []);

  if (isMobile) {
    return (
      <div className="relative w-full h-full bg-void overflow-hidden">
        <ParticleBg />
        <div 
          className="relative z-10 w-full h-full flex flex-col"
          style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
        >
          {children}
        </div>
      </div>
    );
  }

  const spec = PHONE_SPECS[phoneModel];

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-void p-6 overflow-hidden">
      <div className="mb-4 flex items-center gap-3">
        <span className="text-ink-muted text-sm">
          {phoneModel === 'iphone14pro' ? 'iPhone 14 Pro (灵动岛)' : 'iPhone 13 (刘海屏)'}
        </span>
        <button
          onClick={togglePhoneModel}
          className="px-3 py-1.5 rounded-lg bg-surface hover:bg-elevate text-ink-soft hover:text-ink text-sm flex items-center gap-2 transition-colors border border-border"
          title="切换机型"
        >
          <Smartphone size={16} />
          切换机型
        </button>
      </div>

      <div className="relative">
        <motion.div
          key={phoneModel}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="relative bg-deep rounded-[55px] border-[10px] border-border shadow-2xl overflow-hidden"
          style={{
            width: `${spec.width}px`,
            height: `${spec.height}px`,
            boxShadow: '0 50px 100px -20px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05)',
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={phoneModel}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className={[
                'absolute top-0 left-1/2 -translate-x-1/2 bg-black z-50',
                spec.isDynamicIsland
                  ? 'rounded-[20px] top-[11px]'
                  : 'rounded-b-[20px]',
              ].join(' ')}
              style={{
                width: `${spec.notchWidth}px`,
                height: `${spec.notchHeight}px`,
              }}
            />
          </AnimatePresence>

          <div className="absolute inset-0 z-0">
            <ParticleBg />
          </div>

          <div
            className="relative z-10 w-full h-full flex flex-col"
            style={{
              paddingTop: `${spec.topInset}px`,
              paddingBottom: `${spec.bottomInset}px`,
            }}
          >
            {children}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
