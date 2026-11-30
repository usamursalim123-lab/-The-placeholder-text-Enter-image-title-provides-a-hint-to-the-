'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CalendarCheck,
  Loader2,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getPortalData } from '@/lib/portalData';
import { usePortalStore } from './PortalStoreProvider';

const QUICK_PROMPTS = [
  'How does the refundable token deposit work?',
  'Share floor plans & regional disclosures',
  'Connect me with mortgage pre-approval',
];

export default function AgentChatWidget() {
  const pathname = usePathname();
  const {
    branding,
    chatThreads,
    chatWidgetOpen,
    activeChatContext,
    openChatWidget,
    closeChatWidget,
    sendChatMessage,
    addToast,
  } = usePortalStore();

  const agents = useMemo(() => getPortalData().agents, []);
  const [selectedAgentId, setSelectedAgentId] = useState<string>(
    agents[0]?.id ?? 'agent-eleanor'
  );
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);

  const effectiveAgentId = activeChatContext?.agentId ?? selectedAgentId;
  const currentAgent =
    agents.find((a) => a.id === effectiveAgentId) ?? agents[0];

  const activeThread = useMemo(() => {
    const targetPropId = activeChatContext?.propertyId;
    return (
      chatThreads.find(
        (t) =>
          t.agentId === currentAgent.id &&
          (!targetPropId || t.propertyId === targetPropId)
      ) ??
      chatThreads.find((t) => t.agentId === currentAgent.id) ??
      null
    );
  }, [chatThreads, currentAgent.id, activeChatContext]);

  // Hide buyer-facing Advisor Desk widget on internal Admin Console routes
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const handleSend = (textToSend?: string) => {
    const clean = (textToSend ?? inputText).trim();
    if (!clean) return;
    setInputText('');
    setIsSending(true);
    sendChatMessage({
      threadId: activeThread?.id ?? null,
      text: clean,
      agentId: currentAgent.id,
      agentName: currentAgent.name,
      agentTitle: currentAgent.title,
      agentInitials: currentAgent.initials,
      propertyId: activeChatContext?.propertyId,
      propertyTitle: activeChatContext?.propertyTitle,
    });
    window.setTimeout(() => {
      setIsSending(false);
    }, 700);
    addToast({
      title: `Message sent to ${currentAgent.name.split(' ')[0]}`,
      variant: 'info',
    });
  };

  return (
    <>
      {!chatWidgetOpen && (
        <button
          type="button"
          onClick={() => openChatWidget()}
          aria-label="Open private advisor chat"
          className="fixed bottom-5 right-5 z-[65] h-12 px-4 rounded-2xl bg-[#0B2B2B] text-[#FFFDF8] border border-[#E8A34F]/45 shadow-2xl inline-flex items-center gap-2.5 hover:scale-[1.02] transition-transform cursor-pointer"
        >
          <span className="w-7 h-7 rounded-xl bg-gradient-copper-amber flex items-center justify-center">
            <MessageCircle className="w-4 h-4 text-[#FFFDF8]" />
          </span>
          <span className="text-xs font-semibold tracking-wide">
            Advisor Desk
          </span>
          <Sparkles className="w-3.5 h-3.5 text-[#E8A34F]" />
        </button>
      )}

      <AnimatePresence>
        {chatWidgetOpen && (
          <motion.section
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            aria-label="Private Advisor Chat"
            className="fixed bottom-5 right-5 z-[85] w-[370px] max-w-[calc(100vw-2rem)] rounded-2xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 shadow-2xl overflow-hidden flex flex-col max-h-[540px]"
          >
            {/* Header */}
            <div className="p-4 bg-[#0B2B2B] text-[#FFFDF8] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-copper-amber font-display text-sm font-semibold flex items-center justify-center shrink-0">
                  {currentAgent.initials}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">
                    {currentAgent.name}
                  </p>
                  <p className="text-[10px] text-[#9DB4A0] truncate">
                    {branding.agencyName} · Private Desk
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeChatWidget}
                aria-label="Close advisor chat"
                className="w-8 h-8 rounded-lg bg-[#FFFDF8]/10 hover:bg-[#FFFDF8]/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Advisor Switcher */}
            <div className="px-3 py-2 bg-[#F3EBDD]/65 dark:bg-[#0B2B2B]/70 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 flex items-center gap-1.5 overflow-x-auto">
              {agents.slice(0, 3).map((ag) => (
                <button
                  key={ag.id}
                  type="button"
                  onClick={() => setSelectedAgentId(ag.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                    currentAgent.id === ag.id
                      ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                      : 'text-[#6B6B6B] dark:text-[#9DB4A0] hover:text-[#0B2B2B]'
                  }`}
                >
                  {ag.name.split(' ')[0]}
                </button>
              ))}
            </div>

            {/* Property Context Strip */}
            {activeChatContext?.propertyTitle && (
              <div className="px-4 py-2 bg-[#E8A34F]/15 border-b border-[#E8A34F]/30 flex items-center justify-between gap-2 text-[11px]">
                <span className="truncate font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                  Re: {activeChatContext.propertyTitle}
                </span>
                <Link
                  href={`/book?property=${activeChatContext.propertyId ?? ''}&intent=token`}
                  onClick={closeChatWidget}
                  className="text-[#C8643C] dark:text-[#E8A34F] font-semibold inline-flex items-center gap-1 shrink-0 hover:underline"
                >
                  <CalendarCheck className="w-3 h-3" />
                  <span>Book</span>
                </Link>
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs min-h-[210px]">
              {(activeThread?.messages ?? []).map((m) => (
                <div
                  key={m.id}
                  className={`flex ${
                    m.sender === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                        : 'bg-[#F3EBDD]/75 dark:bg-[#0B2B2B]/80 text-[#1B1B1B] dark:text-[#FFFDF8]'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              {isSending && (
                <div className="flex items-center gap-1.5 text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C8643C]" />
                  <span>{currentAgent.name.split(' ')[0]} is typing...</span>
                </div>
              )}
            </div>

            {/* Quick Prompt Chips */}
            <div className="px-3 py-2 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 flex gap-1.5 overflow-x-auto">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="px-2.5 py-1 rounded-lg bg-[#F3EBDD]/75 dark:bg-[#0B2B2B]/75 text-[11px] font-medium whitespace-nowrap hover:border-[#C8643C] border border-transparent cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask about tours, pricing, or financing..."
                className="flex-1 h-9 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 text-xs"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="w-9 h-9 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
