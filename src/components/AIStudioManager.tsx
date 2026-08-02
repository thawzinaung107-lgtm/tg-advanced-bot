import React, { useState, useRef } from 'react';
import {
  Sparkles,
  Shield,
  Send,
  Copy,
  CheckCircle2,
  RefreshCw,
  Cpu,
  Bot,
  Sliders,
  Terminal,
  ExternalLink,
  MessageSquare,
  Smile,
  SmilePlus,
} from 'lucide-react';
import { ShopConfig } from '../types';
import { EmojiPickerPopup } from './EmojiPickerPopup';

interface AIStudioManagerProps {
  shopConfig: ShopConfig;
  onUpdateGuardianInstructions: (instructions: string, enabled: boolean) => void;
  onGenerateAI: (prompt: string, mode: 'content_studio' | 'ai_guardian') => Promise<any>;
}

export const AIStudioManager: React.FC<AIStudioManagerProps> = ({
  shopConfig,
  onUpdateGuardianInstructions,
  onGenerateAI,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'content' | 'guardian'>('content');

  // Content Studio State
  const [contentPrompt, setContentPrompt] = useState(
    'Generate an eye-catching Telegram broadcast post for ChatGPT Plus Voucher (Product Code KEX001) with custom emojis, Markdown formatting, a deep-link to t.me/AEX_Main_Selling_Bot?start=KEX001, and inline keyboard button specification.'
  );
  const [generatedPost, setGeneratedPost] = useState<string | null>(null);
  const [isGeneratingContent, setIsGeneratingContent] = useState(false);
  const [contentCopied, setContentCopied] = useState(false);

  // Emoji Selection Popup State
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [activeEditorTarget, setActiveEditorTarget] = useState<'prompt' | 'generatedPost'>('prompt');

  const promptRef = useRef<HTMLTextAreaElement | null>(null);
  const postOutputRef = useRef<HTMLTextAreaElement | null>(null);

  const handleOpenEmojiPicker = (target: 'prompt' | 'generatedPost') => {
    setActiveEditorTarget(target);
    setIsEmojiPickerOpen(true);
  };

  const handleInsertEmoji = (emoji: string) => {
    if (activeEditorTarget === 'prompt') {
      const textarea = promptRef.current;
      if (textarea) {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = contentPrompt;
        const updated = text.substring(0, start) + emoji + text.substring(end);
        setContentPrompt(updated);
        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(start + emoji.length, start + emoji.length);
        }, 0);
      } else {
        setContentPrompt((prev) => prev + emoji);
      }
    } else {
      const textarea = postOutputRef.current;
      const current = generatedPost || '';
      if (textarea) {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const updated = current.substring(0, start) + emoji + current.substring(end);
        setGeneratedPost(updated);
        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(start + emoji.length, start + emoji.length);
        }, 0);
      } else {
        setGeneratedPost((prev) => (prev ? prev + emoji : emoji));
      }
    }
  };

  // AI Guardian State
  const [guardianInstructions, setGuardianInstructions] = useState(shopConfig.aiGuardianInstructions);
  const [guardianEnabled, setGuardianEnabled] = useState(shopConfig.aiGuardianEnabled);
  const [guardianTestPrompt, setGuardianTestPrompt] = useState(
    'User @crypto_trader_new submitted group join request. Account created 2 days ago, zero spam history, completed captcha.'
  );
  const [guardianResult, setGuardianResult] = useState<string | null>(null);
  const [isTestingGuardian, setIsTestingGuardian] = useState(false);

  const handleRunContentGen = async () => {
    if (!contentPrompt.trim()) return;
    setIsGeneratingContent(true);
    setGeneratedPost(null);

    const res = await onGenerateAI(contentPrompt, 'content_studio');
    setIsGeneratingContent(false);

    if (res && res.text) {
      setGeneratedPost(res.text);
    }
  };

  const handleSaveGuardian = () => {
    onUpdateGuardianInstructions(guardianInstructions, guardianEnabled);
  };

  const handleTestGuardian = async () => {
    if (!guardianTestPrompt.trim()) return;
    setIsTestingGuardian(true);
    setGuardianResult(null);

    const res = await onGenerateAI(guardianTestPrompt, 'ai_guardian');
    setIsTestingGuardian(false);

    if (res && res.text) {
      setGuardianResult(res.text);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setContentCopied(true);
    setTimeout(() => setContentCopied(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#141414] border-2 border-[#141414] text-[#E4E3E0] p-4 sm:p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-6 h-6 text-amber-400" />
            <h2 className="text-xl font-bold font-mono uppercase text-white tracking-wide">
              AI Studio &amp; Community Guardian
            </h2>
            <span className="bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[10px] font-mono px-2 py-0.5 font-bold uppercase">
              ACTIVE ENGINE: {shopConfig.aiGateway?.activeProvider.toUpperCase()}
            </span>
          </div>
          <p className="text-xs font-mono text-[#A3A3A3]">
            Powered by Dual Engine Gateway ({shopConfig.aiGateway?.activeProvider === 'gemini' ? 'Google Gemini 2.5' : 'OpenAI Compatible Custom API'}).
          </p>
        </div>

        {/* Sub Navigation */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setActiveSubTab('content')}
            className={`px-3.5 py-2 font-mono text-xs font-bold uppercase border border-[#383838] cursor-pointer ${
              activeSubTab === 'content' ? 'bg-amber-400 text-[#141414]' : 'bg-[#262626] text-white hover:bg-[#383838]'
            }`}
          >
            1. Telegram Content &amp; Emojification
          </button>
          <button
            onClick={() => setActiveSubTab('guardian')}
            className={`px-3.5 py-2 font-mono text-xs font-bold uppercase border border-[#383838] cursor-pointer ${
              activeSubTab === 'guardian' ? 'bg-cyan-400 text-[#141414]' : 'bg-[#262626] text-white hover:bg-[#383838]'
            }`}
          >
            2. AI Guardian &amp; Group Entry Bot
          </button>
        </div>
      </div>

      {/* SUB TAB 1: TELEGRAM CONTENT CREATOR & EMOJIFICATION */}
      {activeSubTab === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* AI Generator Input */}
          <div className="bg-white border-2 border-[#141414] p-5 space-y-4">
            <h3 className="text-sm font-bold font-mono uppercase text-[#141414] border-b border-[#141414] pb-2 flex items-center justify-between">
              <span className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>AI Content Creation Prompt</span>
              </span>

              <button
                onClick={() => handleOpenEmojiPicker('prompt')}
                className="flex items-center space-x-1.5 bg-amber-400 hover:bg-amber-300 text-[#141414] border border-[#141414] font-mono text-[11px] font-bold px-2.5 py-1 cursor-pointer transition-colors shadow-xs"
              >
                <Smile className="w-3.5 h-3.5 text-black" />
                <span>Insert Emoji Popup</span>
              </button>
            </h3>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-mono font-bold uppercase text-[#141414]">
                  Instruction Prompt for Telegram Post
                </label>
                <span className="text-[10px] text-[#666] font-mono">
                  Click below to quickly add popular emojis:
                </span>
              </div>

              {/* Quick Popular Emoji Ribbon for Prompt */}
              <div className="flex flex-wrap gap-1 bg-[#F4F3F0] p-2 border border-[#141414] text-sm">
                {['🔥', '⚡', '💎', '🔑', '🛒', '📢', '✅', '📦', '🚀', '💰', '🎟️', '📌'].map((emoji) => (
                  <button
                    key={`prompt-quick-${emoji}`}
                    type="button"
                    onClick={() => {
                      setActiveEditorTarget('prompt');
                      handleInsertEmoji(emoji);
                    }}
                    className="hover:bg-amber-300 p-1 rounded-none cursor-pointer transition-colors border border-transparent hover:border-[#141414]"
                    title={`Insert ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleOpenEmojiPicker('prompt')}
                  className="text-[10px] bg-[#141414] text-white hover:bg-[#333] px-2 py-0.5 ml-auto font-bold uppercase cursor-pointer"
                >
                  + More Emojis
                </button>
              </div>

              <textarea
                ref={promptRef}
                value={contentPrompt}
                onChange={(e) => setContentPrompt(e.target.value)}
                rows={6}
                placeholder="Type your prompt or use the emoji selector above..."
                className="w-full bg-[#F4F3F0] border border-[#141414] p-3 text-xs font-mono focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-[11px] font-mono font-bold uppercase text-[#141414]">
                Quick Prompt Presets
              </span>
              <div className="flex flex-wrap gap-2 font-mono text-[11px]">
                <button
                  onClick={() =>
                    setContentPrompt(
                      'Draft a high-converting announcement post for Windows 11 Pro Key (SUP001) with custom emojis, Markdown, and deep-link.'
                    )
                  }
                  className="bg-[#F4F3F0] hover:bg-[#E4E3E0] text-[#141414] px-2.5 py-1 border border-[#141414] cursor-pointer"
                >
                  SUP001 License Promo
                </button>
                <button
                  onClick={() =>
                    setContentPrompt(
                      'Create a weekly VIP deals roundup for Telegram Premium (BOT001) and Claude Pro (KEX002) with inline button definitions.'
                    )
                  }
                  className="bg-[#F4F3F0] hover:bg-[#E4E3E0] text-[#141414] px-2.5 py-1 border border-[#141414] cursor-pointer"
                >
                  Weekly VIP Deals
                </button>
              </div>
            </div>

            <button
              onClick={handleRunContentGen}
              disabled={isGeneratingContent}
              className="w-full bg-amber-400 hover:bg-amber-300 text-[#141414] font-mono text-xs font-bold uppercase py-3 border-2 border-[#141414] cursor-pointer flex items-center justify-center space-x-2 shadow-sm"
            >
              <RefreshCw className={`w-4 h-4 ${isGeneratingContent ? 'animate-spin' : ''}`} />
              <span>Generate Telegram Post with AI</span>
            </button>
          </div>

          {/* AI Output Telegram Card */}
          <div className="bg-[#0F172A] border-2 border-[#141414] p-5 text-white font-sans space-y-4 shadow-md flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-700 pb-3 gap-2">
                <div className="flex items-center space-x-2">
                  <Bot className="w-5 h-5 text-amber-400" />
                  <span className="font-mono text-xs font-bold uppercase text-slate-100">
                    Generated Broadcast Draft Editor
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleOpenEmojiPicker('generatedPost')}
                    className="flex items-center space-x-1 bg-amber-400 hover:bg-amber-300 text-black border border-amber-500 font-mono text-[10px] font-bold px-2.5 py-1 cursor-pointer transition-colors"
                  >
                    <SmilePlus className="w-3.5 h-3.5 text-black" />
                    <span>Insert Emoji</span>
                  </button>

                  {generatedPost && (
                    <button
                      onClick={() => copyToClipboard(generatedPost)}
                      className="flex items-center space-x-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 font-mono text-[10px] font-bold px-2.5 py-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3 text-cyan-400" />
                      <span>{contentCopied ? 'Copied!' : 'Copy Post Code'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Emoji Ribbon for Generated Output Draft */}
              <div className="mt-3 flex flex-wrap items-center gap-1 bg-[#1E293B] p-2 border border-slate-700 text-sm">
                <span className="text-[10px] font-mono text-slate-400 mr-1">Quick Add:</span>
                {['🔥', '⚡', '💎', '🔑', '🛒', '📢', '✅', '📦', '🚀', '💰', '🎟️', '📌'].map((emoji) => (
                  <button
                    key={`post-quick-${emoji}`}
                    type="button"
                    onClick={() => {
                      setActiveEditorTarget('generatedPost');
                      handleInsertEmoji(emoji);
                    }}
                    className="hover:bg-amber-400/20 p-1 cursor-pointer transition-colors border border-transparent hover:border-amber-400/50"
                    title={`Insert ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleOpenEmojiPicker('generatedPost')}
                  className="text-[10px] bg-slate-800 text-amber-300 border border-slate-600 hover:bg-slate-700 px-2 py-0.5 ml-auto font-mono font-bold uppercase cursor-pointer"
                >
                  Browse All Emojis
                </button>
              </div>

              <div className="mt-3 p-3 bg-[#1E293B] border border-slate-700 min-h-[220px] font-mono text-xs text-slate-100 leading-relaxed">
                {isGeneratingContent ? (
                  <div className="flex flex-col items-center justify-center h-40 text-slate-400 space-y-2">
                    <RefreshCw className="w-6 h-6 animate-spin text-amber-400" />
                    <span>AI Engine processing request...</span>
                  </div>
                ) : generatedPost !== null ? (
                  <textarea
                    ref={postOutputRef}
                    value={generatedPost}
                    onChange={(e) => setGeneratedPost(e.target.value)}
                    rows={10}
                    placeholder="Editable broadcast output. Insert emojis or edit text directly..."
                    className="w-full h-full min-h-[200px] bg-transparent text-slate-100 font-mono text-xs focus:outline-none resize-y"
                  />
                ) : (
                  <p className="text-slate-500 italic p-3">
                    Click "Generate Telegram Post with AI" to generate Markdown, emojis, and deep-link post content. You can also click "Insert Emoji" above to start drafting a post manually!
                  </p>
                )}
              </div>
            </div>

            <div className="text-[10px] font-mono text-slate-400 flex items-center justify-between border-t border-slate-800 pt-2 mt-4">
              <span>Supports Telegram HTML &amp; Markdown Syntax</span>
              <span className="text-emerald-400 font-bold flex items-center space-x-1">
                <Smile className="w-3 h-3 text-emerald-400" />
                <span>EMOJIFIED_READY</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* SUB TAB 2: AI COMMUNITY GUARDIAN BOT */}
      {activeSubTab === 'guardian' && (
        <div className="space-y-6">
          <div className="bg-white border-2 border-[#141414] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#141414] pb-2">
              <h3 className="text-sm font-bold font-mono uppercase text-[#141414] flex items-center space-x-2">
                <Shield className="w-4 h-4 text-cyan-600" />
                <span>AI Backend Guardian: Channel/Group Member Control &amp; Entry Permissions</span>
              </h3>

              <div className="flex items-center space-x-2">
                <label className="font-mono text-xs font-bold uppercase text-[#141414]">Guardian Status:</label>
                <input
                  type="checkbox"
                  checked={guardianEnabled}
                  onChange={(e) => setGuardianEnabled(e.target.checked)}
                  className="w-4 h-4 accent-[#141414] cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-mono font-bold uppercase text-[#141414]">
                System Instructions &amp; Entry Rules for AI Guardian Bot
              </label>
              <textarea
                value={guardianInstructions}
                onChange={(e) => setGuardianInstructions(e.target.value)}
                rows={5}
                className="w-full bg-[#F4F3F0] border border-[#141414] p-3 text-xs font-mono text-[#141414]"
              />
            </div>

            <button
              onClick={handleSaveGuardian}
              className="bg-[#141414] text-white hover:bg-[#262626] font-mono text-xs font-bold uppercase px-4 py-2.5 border border-[#141414] cursor-pointer"
            >
              Save Guardian Instructions
            </button>
          </div>

          {/* Test Guardian Inspector */}
          <div className="bg-white border-2 border-[#141414] p-5 space-y-4 font-mono">
            <h3 className="text-sm font-bold uppercase text-[#141414] border-b border-[#141414] pb-2">
              Test AI Guardian Member Evaluation Console
            </h3>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase text-[#141414]">Simulated Member Join Payload</label>
              <textarea
                value={guardianTestPrompt}
                onChange={(e) => setGuardianTestPrompt(e.target.value)}
                rows={3}
                className="w-full bg-[#F4F3F0] border border-[#141414] p-2.5 text-xs font-mono"
              />
            </div>

            <button
              onClick={handleTestGuardian}
              disabled={isTestingGuardian}
              className="bg-cyan-400 hover:bg-cyan-300 text-[#141414] font-mono text-xs font-bold uppercase px-4 py-2.5 border border-[#141414] cursor-pointer flex items-center space-x-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTestingGuardian ? 'animate-spin' : ''}`} />
              <span>Run AI Entry Screening Test</span>
            </button>

            {guardianResult && (
              <div className="bg-[#141414] text-emerald-300 p-4 border border-[#262626] text-xs font-mono space-y-1">
                <span className="text-white font-bold block uppercase border-b border-gray-700 pb-1">
                  AI Guardian Verdict:
                </span>
                <p className="whitespace-pre-wrap mt-2">{guardianResult}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
