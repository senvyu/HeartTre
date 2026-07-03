import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sun, Moon } from 'lucide-react';
import { companionWelcome, getAIReply } from '../mock/companion';
import { useTheme } from '../context/ThemeContext';
import type { CompanionMessage } from '../types';
import type { ConversationContext } from '../mock/companion';

export function CompanionPage() {
  const [messages, setMessages] = useState<CompanionMessage[]>([companionWelcome]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const [conversationContext, setConversationContext] = useState<ConversationContext>({
    lastEmotion: null,
    lastTopic: null,
    messageCount: 0,
    lastKeywords: [],
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!input.trim() || isTyping) return;

    const userMessage: CompanionMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    const delay = 800 + Math.random() * 1200;
    setTimeout(() => {
      const { reply, updatedContext } = getAIReply(userMessage.content, conversationContext);
      const aiMessage: CompanionMessage = {
        id: `ai-${Date.now()}`,
        role: 'ai',
        content: reply,
        timestamp: new Date(),
      };
      setConversationContext(updatedContext);
      setIsTyping(false);
      setMessages((prev) => [...prev, aiMessage]);
    }, delay);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-5 py-4 flex-shrink-0 border-b border-border/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-amber/40 to-gold/40 flex items-center justify-center">
              <span className="text-xl">✨</span>
            </div>
            <motion.div
              animate={{
                scale: [1, 1.3, 1],
                opacity: [0.5, 0, 0.5],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute inset-0 rounded-full bg-amber/30"
            />
          </div>
          <div>
            <h1 className="font-serif-sc text-lg font-medium tracking-wide text-ink">
              拾心者
            </h1>
            <p className="text-ink-muted text-xs">你的AI心灵伴侣</p>
          </div>
        </div>
        <button 
          onClick={toggleTheme}
          className="w-10 h-10 flex items-center justify-center rounded-full text-ink-soft hover:text-ink transition-colors flex-shrink-0"
          title={theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={theme}
              initial={{ opacity: 0, rotate: -90, scale: 0.8 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 90, scale: 0.8 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </motion.div>
          </AnimatePresence>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
        </AnimatePresence>

        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex gap-2"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber/30 to-gold/30 flex items-center justify-center flex-shrink-0">
              <span className="text-sm">✨</span>
            </div>
            <div className="bg-surface border border-border rounded-2xl rounded-tl-md px-4 py-3">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    animate={{
                      y: [0, -4, 0],
                      opacity: [0.4, 1, 0.4],
                    }}
                    transition={{
                      duration: 0.8,
                      delay: i * 0.15,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="w-1.5 h-1.5 rounded-full bg-ink-muted"
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="flex-shrink-0 px-4 py-3 border-t border-border/50 bg-deep/80 backdrop-blur-sm">
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="和拾心者说说话..."
              rows={1}
              className="w-full bg-elevate/80 border border-border rounded-2xl px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:border-amber/40 transition-colors resize-none max-h-24"
              style={{ minHeight: '40px' }}
            />
          </div>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
              input.trim() && !isTyping
                ? 'bg-gradient-to-br from-amber to-gold text-deep shadow-glow-gold'
                : 'bg-elevate text-ink-muted cursor-not-allowed'
            }`}
          >
            <Send size={18} />
          </motion.button>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: CompanionMessage }) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex gap-2 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber/30 to-gold/30 flex items-center justify-center flex-shrink-0">
          <span className="text-sm">✨</span>
        </div>
      )}
      <div
        className={`max-w-[75%] px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? 'bg-gradient-to-br from-amber/80 to-gold/80 text-deep rounded-2xl rounded-tr-md'
            : 'bg-surface border border-border text-ink-soft rounded-2xl rounded-tl-md'
        }`}
      >
        {message.content}
      </div>
    </motion.div>
  );
}
