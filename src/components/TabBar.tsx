import { motion } from 'framer-motion';
import {
  Waves,
  Radio,
  MapPin,
  Footprints,
  Mail,
  Heart,
} from 'lucide-react';
import type { TabId } from '../types';

interface TabBarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const tabs: Array<{ id: TabId; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }> = [
  { id: 'release', label: '放流', icon: Waves },
  { id: 'resonance', label: '共鸣', icon: Radio },
  { id: 'city', label: '城市', icon: MapPin },
  { id: 'footprint', label: '足迹', icon: Footprints },
  { id: 'letter', label: '信件', icon: Mail },
  { id: 'companion', label: '拾心', icon: Heart },
];

export function TabBar({ activeTab, onTabChange }: TabBarProps) {
  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3, duration: 0.4 }}
      className="flex-shrink-0 bg-deep/90 backdrop-blur-lg border-t border-border"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="flex items-center justify-around py-2 px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className="relative flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all duration-300 flex-1"
            >
              <motion.div
                animate={{
                  scale: isActive ? 1.1 : 1,
                  y: isActive ? -2 : 0,
                }}
                transition={{ type: 'spring', stiffness: 400, damping: 15 }}
              >
                <Icon
                  size={22}
                  className={`transition-colors duration-300 ${
                    isActive ? 'text-amber' : 'text-ink-muted'
                  }`}
                />
              </motion.div>
              <span
                className={`text-[10px] font-medium transition-colors duration-300 ${
                  isActive ? 'text-amber' : 'text-ink-muted'
                }`}
              >
                {tab.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="tab-active-dot"
                  className="absolute -top-0.5 w-1 h-1 rounded-full bg-amber"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
