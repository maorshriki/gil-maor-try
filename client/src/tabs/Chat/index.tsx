import { useState, useRef, useEffect, useCallback } from 'react';
import { postQuery } from '../../api/client';
import { SparkleIcon, SendIcon, XIcon } from '../../components/ui/Icons';
import { useT } from '../../i18n';
import MessageBubble, { type Message } from './MessageBubble';
import TypingDots from './TypingDots';

export default function CopilotChat() {
  const t = useT();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [cleared, setCleared] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggested = [
    t('chat.s0'), t('chat.s1'), t('chat.s2'),
    t('chat.s3'), t('chat.s4'), t('chat.s5'),
  ];

  const scrollToBottom = useCallback(() => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isTyping) return;
    const trimmed = text.trim();
    setInput('');

    const userMsg: Message = { id: Date.now() + 'u', role: 'user', text: trimmed, ts: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    const [result] = await Promise.all([
      postQuery(trimmed).catch(() => ({ answer: t('chat.error') })),
      new Promise((r) => setTimeout(r, 1800)),
    ]);

    setIsTyping(false);
    const aiMsg: Message = {
      id: Date.now() + 'a',
      role: 'ai',
      text: (result as { answer: string }).answer,
      ts: new Date(),
    };
    setMessages((prev) => [...prev, aiMsg]);
  }, [isTyping, t]);

  const handleSend = () => sendMessage(input);

  const handleClear = () => {
    setMessages([]);
    setCleared(true);
    setTimeout(() => setCleared(false), 1500);
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="flex flex-col h-full bg-[#07090f]">
      {/* Header */}
      <div className="relative shrink-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#00d4aa]/8 to-transparent pointer-events-none" />
        <div className="relative px-5 pt-5 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#00d4aa] to-cyan-400 flex items-center justify-center shadow-[0_0_20px_rgba(0,212,170,0.4)]">
                <SparkleIcon className="h-5 w-5 text-[#07090f]" />
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#07090f]" />
            </div>
            <div>
              <h1 className="text-[16px] font-bold text-white leading-tight">{t('chat.title')}</h1>
              <p className="text-[11px] text-[#00d4aa]">{t('chat.online')}</p>
            </div>
          </div>
          {!isEmpty && (
            <button
              type="button"
              onClick={handleClear}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-zinc-500 text-[11px] hover:text-zinc-300 transition-colors"
            >
              <XIcon className="h-3 w-3" />
              {cleared ? t('chat.cleared') : t('chat.clear')}
            </button>
          )}
        </div>
      </div>

      {/* Messages / empty state */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-start pt-6 px-5 h-full">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-[#00d4aa] to-cyan-400 flex items-center justify-center mb-4 shadow-[0_0_32px_rgba(0,212,170,0.3)]">
              <SparkleIcon className="h-8 w-8 text-[#07090f]" />
            </div>
            <h2 className="text-[18px] font-bold text-white mb-1 text-center">{t('chat.askAnything')}</h2>
            <p className="text-[13px] text-zinc-500 text-center mb-6 leading-relaxed max-w-[260px]">
              {t('chat.intro')}
            </p>
            <div className="w-full grid grid-cols-2 gap-2">
              {suggested.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="text-start px-3.5 py-3 rounded-2xl bg-[#0d1120] border border-white/[0.07] text-[12px] text-zinc-300 hover:border-[#00d4aa]/30 hover:text-[#00d4aa] transition-all duration-200 leading-snug active:scale-[0.97]"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* dir="ltr" keeps user bubbles on visual-right regardless of RTL */
          <div className="pt-3 pb-2" dir="ltr">
            {/* Static greeting */}
            <div className="flex items-end gap-2.5 px-4 mb-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00d4aa] to-cyan-400 flex items-center justify-center shrink-0 mb-0.5">
                <SparkleIcon className="h-4 w-4 text-[#07090f]" />
              </div>
              <div className="max-w-[78%]">
                <div dir="auto" className="px-4 py-3 text-[13px] leading-relaxed bg-[#0d1120] border border-white/[0.07] text-zinc-200 rounded-2xl rounded-tl-md">
                  {t('chat.greeting')}
                </div>
                <span className="text-[10px] text-zinc-600 mt-1 px-1 block">{t('common.now')}</span>
              </div>
            </div>
            {messages.map((m) => <MessageBubble key={m.id} msg={m} />)}
            {isTyping && <TypingDots />}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input bar */}
      <div className="px-4 pb-4 pt-2 shrink-0">
        <div className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl border transition-all duration-200 ${
          input.trim() ? 'bg-[#0d1120] border-[#00d4aa]/30 shadow-[0_0_12px_rgba(0,212,170,0.1)]' : 'bg-[#0d1120] border-white/[0.08]'
        }`}>
          <SparkleIcon className="h-4 w-4 text-zinc-600 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder={t('chat.placeholder')}
            disabled={isTyping}
            className="flex-1 bg-transparent text-[13px] text-zinc-200 placeholder-zinc-600 outline-none disabled:opacity-50"
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="w-8 h-8 rounded-xl bg-[#00d4aa] flex items-center justify-center disabled:opacity-25 hover:bg-[#00f5c8] transition-all duration-200 shrink-0 disabled:scale-90 active:scale-95"
          >
            <SendIcon className="h-3.5 w-3.5 text-[#07090f]" />
          </button>
        </div>
        <p className="text-center text-[10px] text-zinc-700 mt-2">{t('chat.powered')}</p>
      </div>

      <style>{`
        @keyframes typingBounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-5px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
