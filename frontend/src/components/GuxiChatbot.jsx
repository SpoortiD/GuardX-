import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Send, X, Minus, ShieldCheck, ExternalLink, RotateCcw } from 'lucide-react';
import GuxiMascot from './GuxiMascot';
import { matchGuxiFaq, QUICK_REPLIES } from '../utils/guxiKnowledge';
import './GuxiChatbot.css';

const INITIAL_WELCOME = "Hey there! 👋 I'm Guxi, your little GuardX security buddy. How can I help you today?";

export default function GuxiChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [showWelcomeBubble, setShowWelcomeBubble] = useState(false);
  const [hasDismissedBubble, setHasDismissedBubble] = useState(false);
  const [isHoveringLauncher, setIsHoveringLauncher] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      sender: 'bot',
      text: INITIAL_WELCOME,
      timestamp: 'Just now',
      suggestions: QUICK_REPLIES,
    },
  ]);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimerRef = useRef(null);

  // Show welcome bubble shortly after homepage mounts
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!hasDismissedBubble && !isOpen) {
        setShowWelcomeBubble(true);
      }
    }, 700);

    return () => clearTimeout(timer);
  }, [hasDismissedBubble, isOpen]);

  // Auto-scroll on new message or typing state change
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setShowWelcomeBubble(false);
      setTimeout(() => inputRef.current?.focus(), 250);
    }
  }, [isOpen]);

  // Clean up typing timer on unmount
  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    };
  }, []);

  const handleOpenChat = () => {
    setIsOpen(true);
    setShowWelcomeBubble(false);
  };

  const handleCloseChat = () => {
    setIsOpen(false);
  };

  const handleDismissBubble = (e) => {
    e.stopPropagation();
    setShowWelcomeBubble(false);
    setHasDismissedBubble(true);
  };

  const handleSendMessage = (textToSend) => {
    const query = typeof textToSend === 'string' ? textToSend.trim() : inputValue.trim();
    if (!query || isTyping) return;

    const userMsgId = 'user-' + Date.now();
    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Append user message
    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        sender: 'user',
        text: query,
        timestamp: timeString,
      },
    ]);

    setInputValue('');
    setIsTyping(true);

    // Realistic typing delay for natural assistant feel
    const delay = Math.min(850, Math.max(450, query.length * 18));

    typingTimerRef.current = setTimeout(() => {
      // Local client-side FAQ rule matching
      const result = matchGuxiFaq(query);
      const botMsgId = 'bot-' + Date.now();

      setMessages((prev) => [
        ...prev,
        {
          id: botMsgId,
          sender: 'bot',
          text: result.response,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          links: result.links || [],
          suggestions: result.suggestions || [],
        },
      ]);

      setIsTyping(false);
    }, delay);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: 'welcome-reset-' + Date.now(),
        sender: 'bot',
        text: INITIAL_WELCOME,
        timestamp: 'Just now',
        suggestions: QUICK_REPLIES,
      },
    ]);
  };

  return (
    <aside aria-label="Guxi Security Chatbot" className="font-sans">
      {/* ------------------------------------------------------------- */}
      {/* 1. FLOATING ROBOT & WELCOME BUBBLE (Closed State)             */}
      {/* ------------------------------------------------------------- */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end pointer-events-auto select-none">
          {/* Dark Charcoal Welcome Speech Bubble */}
          {showWelcomeBubble && (
            <div
              onClick={handleOpenChat}
              role="status"
              className="guxi-bubble-enter guxi-bubble-glow relative mb-3 w-[330px] max-w-[calc(100vw-36px)] cursor-pointer rounded-2xl border border-[#176778] bg-[#191F23] p-4 text-xs backdrop-blur-md transition-all hover:scale-[1.02] hover:border-[#15BCDF]"
            >
              {/* Dismiss X button */}
              <button
                type="button"
                onClick={handleDismissBubble}
                className="absolute top-3 right-3 text-slate-400 hover:text-white p-1 rounded-full hover:bg-white/5 transition-colors"
                aria-label="Dismiss message"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              <div className="flex items-start gap-3 pr-4">
                <div className="flex-shrink-0 grid h-7 w-7 place-items-center rounded-lg bg-[#15BCDF]/15 border border-[#15BCDF]/30 text-sm">
                  🤖
                </div>
                <div>
                  <p className="font-bold text-[10px] uppercase tracking-widest text-[#15BCDF]">
                    GUXI • SECURITY BUDDY
                  </p>
                  <p className="mt-1 text-xs font-medium leading-relaxed text-slate-200">
                    {INITIAL_WELCOME}
                  </p>
                </div>
              </div>

              {/* Cyan Click to Chat Link */}
              <div className="mt-3 flex items-center justify-between border-t border-[#176778]/50 pt-2 text-[11px] font-bold text-[#15BCDF] hover:text-[#3FD0EF] transition-colors">
                <span>Click to chat with Guxi</span>
                <span>💬</span>
              </div>

              {/* Speech bubble pointer triangular tail */}
              <div
                className="absolute -bottom-2 right-8 h-4 w-4 rotate-45 border-r border-b border-[#176778] bg-[#191F23]"
                aria-hidden="true"
              />
            </div>
          )}

          {/* Floating Robot Mascot Button with Glowing Halo */}
          <div className="flex flex-col items-center group cursor-pointer">
            <button
              type="button"
              id="guxi-launcher-button"
              onClick={handleOpenChat}
              onMouseEnter={() => setIsHoveringLauncher(true)}
              onMouseLeave={() => setIsHoveringLauncher(false)}
              aria-label="Open Guxi Security Chatbot"
              className="guxi-halo guxi-floating relative flex items-center justify-center rounded-full bg-[#191F23] border border-[#176778] p-1.5 transition-all duration-300 active:scale-95 focus:outline-none"
            >
              <GuxiMascot size={64} isHovered={isHoveringLauncher} waving={true} showAura={false} />

              {/* Green Online Live Indicator */}
              <span
                className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center"
                title="Guxi is Online"
              >
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-[#191F23]" />
              </span>
            </button>

            {/* Cyan "ASK GUXI" Label directly underneath */}
            <span
              onClick={handleOpenChat}
              className="mt-1.5 bg-[#15BCDF] text-[#0A1014] text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full shadow-md transition-transform group-hover:scale-105"
            >
              ASK GUXI
            </span>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 2. EXPANDED CHATBOT WINDOW (Dark Charcoal #191F23)            */}
      {/* ------------------------------------------------------------- */}
      {isOpen && (
        <section
          role="dialog"
          aria-label="Guxi Security Assistant Chat"
          className="guxi-chat-slide-up guxi-window-glow fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 flex flex-col w-[530px] max-w-[calc(100vw-28px)] h-[715px] max-h-[90vh] rounded-[24px] border border-[#176778] bg-[#191F23] shadow-2xl overflow-hidden font-sans"
        >
          {/* --- Chat Header --- */}
          <header className="flex items-center justify-between px-5 py-3.5 border-b border-[#176778]/50 bg-[#151A1E]">
            <div className="flex items-center gap-3">
              <div className="relative">
                <GuxiMascot size={42} waving={false} showAura={false} />
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-[#151A1E]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-white font-bold text-sm tracking-wider uppercase">GUXI</h3>
                  <span className="border border-[#15BCDF] text-[#15BCDF] bg-[#15BCDF]/10 text-[9px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider">
                    SECURITY BOT
                  </span>
                </div>
                <p className="text-slate-400 text-xs font-medium mt-0.5">GuardX Instant FAQ Helper</p>
              </div>
            </div>

            {/* Header controls: Reset, Minimize, Close */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleResetChat}
                title="Restart conversation"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                aria-label="Restart chat"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleCloseChat}
                title="Minimize chat"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                aria-label="Minimize chat"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleCloseChat}
                title="Close chat"
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-white/5 transition-colors"
                aria-label="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* --- Message Area (Dark Charcoal #191F23) --- */}
          <div className="guxi-messages-scroll flex-1 overflow-y-auto px-5 py-4 space-y-4 bg-[#191F23]">
            {/* Security Notice Pill */}
            <div className="flex items-center justify-center">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#151B1F] border border-[#176778]/40 text-[10px] font-medium text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-[#15BCDF]" />
                <span>100% Local GuardX FAQ engine • No data shared</span>
              </div>
            </div>

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div className={`flex items-end gap-2.5 max-w-[88%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  {/* Bot Avatar Icon */}
                  {msg.sender === 'bot' && (
                    <div className="flex-shrink-0 mb-1">
                      <div className="grid h-6 w-6 place-items-center rounded-full bg-[#15BCDF]/20 border border-[#15BCDF]/40 text-xs">
                        🤖
                      </div>
                    </div>
                  )}

                  {/* Message Bubble */}
                  <div
                    className={`px-4 py-3 text-xs leading-relaxed transition-all ${
                      msg.sender === 'user'
                        ? 'bg-[#15BCDF] text-[#0A1014] font-semibold rounded-2xl rounded-tr-sm shadow-md'
                        : 'bg-[#22282D] text-slate-200 border border-[#2B353C] rounded-2xl rounded-tl-sm shadow-sm'
                    }`}
                  >
                    <div className="whitespace-pre-line">{msg.text}</div>

                    {/* Quick navigation links in bot response */}
                    {msg.links && msg.links.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-[#2F3A42] flex flex-wrap gap-1.5">
                        {msg.links.map((link, idx) => (
                          <Link
                            key={idx}
                            to={link.path}
                            onClick={() => setIsOpen(false)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#15BCDF] hover:underline hover:text-[#3FD0EF]"
                          >
                            <span>{link.label}</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Timestamp */}
                <span className="text-[10px] text-slate-500 mt-1 px-1">
                  {msg.timestamp}
                </span>

                {/* Quick-reply Suggestions (Outlined Charcoal Chips) */}
                {msg.sender === 'bot' && msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 pl-8">
                    {msg.suggestions.map((suggestion, sIdx) => (
                      <button
                        key={sIdx}
                        type="button"
                        onClick={() => handleSendMessage(suggestion)}
                        className="rounded-full border border-[#2F3A42] bg-[#20262B] hover:bg-[#283137] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-300 hover:text-[#15BCDF] hover:border-[#15BCDF] transition-all shadow-sm"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-end gap-2.5 max-w-[85%]">
                <div className="flex-shrink-0 mb-1">
                  <div className="grid h-6 w-6 place-items-center rounded-full bg-[#15BCDF]/20 border border-[#15BCDF]/40 text-xs">
                    🤖
                  </div>
                </div>
                <div className="rounded-2xl rounded-tl-sm bg-[#22282D] border border-[#2B353C] px-4 py-3 flex items-center gap-1.5 shadow-sm">
                  <span className="guxi-typing-dot h-2 w-2 rounded-full bg-[#15BCDF]" />
                  <span className="guxi-typing-dot h-2 w-2 rounded-full bg-[#15BCDF]" />
                  <span className="guxi-typing-dot h-2 w-2 rounded-full bg-[#15BCDF]" />
                  <span className="text-[11px] text-slate-400 font-medium ml-1">Guxi is typing...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* --- Chat Input Footer (Dark #151A1E) --- */}
          <footer className="px-5 py-3.5 border-t border-[#176778]/50 bg-[#151A1E]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2.5"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Guxi about GuardX safety..."
                className="flex-1 rounded-xl border border-[#2B353C] bg-[#121619] px-4 py-3 text-xs text-white placeholder-slate-500 outline-none focus:border-[#15BCDF] transition-colors"
                aria-label="Your message to Guxi"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping}
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#15BCDF] hover:bg-[#3FD0EF] text-[#0A1014] disabled:opacity-40 transition-colors focus:outline-none shadow-md"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-400 px-1 font-medium">
              <span>Press Enter to send</span>
              <span className="text-[#15BCDF] font-semibold tracking-wide">GuardX Sentinel Bot</span>
            </div>
          </footer>
        </section>
      )}
    </aside>
  );
}
