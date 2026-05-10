import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DialogueEntry, UserProfile, VentingAnalysis } from '../types';
import { analyzeVentingSession } from '../services/aiService';
import { Send, ArrowRight, Bot, User, Loader2, Sparkles, AlertCircle } from 'lucide-react';

interface VentingCenterProps {
  profile: UserProfile;
  onBack: () => void;
  onUpdateProfile: (p: UserProfile) => void;
}

export default function VentingCenter({ profile, onBack, onUpdateProfile }: VentingCenterProps) {
  const [messages, setMessages] = useState<DialogueEntry[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<VentingAnalysis | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: DialogueEntry = {
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const chatHistory = [...messages, userMessage]
        .map(m => `${m.role === 'user' ? 'المستخدم' : 'مرآة'}: ${m.content}`)
        .join('\n');
      
      const result = await analyzeVentingSession(chatHistory, profile);
      setAnalysis(result);

      // Update Physiological DNA
      const currentDNA = profile.psychologicalDNA || {
        hiddenMotives: [],
        dominantThoughts: [],
        personalFlaws: [],
        coreBeliefs: [],
        toneHistory: [],
        lastUpdate: Date.now()
      };

      const updatedDNA = {
        ...currentDNA,
        hiddenMotives: Array.from(new Set([...currentDNA.hiddenMotives, ...(result.dnaUpdate.hiddenMotives || [])])).slice(-10),
        dominantThoughts: Array.from(new Set([...currentDNA.dominantThoughts, ...(result.dnaUpdate.dominantThoughts || [])])).slice(-10),
        personalFlaws: Array.from(new Set([...currentDNA.personalFlaws, ...(result.dnaUpdate.personalFlaws || [])])).slice(-10),
        coreBeliefs: Array.from(new Set([...currentDNA.coreBeliefs, ...(result.dnaUpdate.coreBeliefs || [])])).slice(-10),
        toneHistory: [...currentDNA.toneHistory, result.currentTone].slice(-20),
        lastUpdate: Date.now()
      };

      const dnaHistory = profile.dnaHistory || [];
      // Save history if last entry is > 24h ago
      const lastHistoryEntry = dnaHistory[dnaHistory.length - 1];
      const newDnaHistory = (!lastHistoryEntry || Date.now() - lastHistoryEntry.timestamp > 24 * 60 * 60 * 1000)
        ? [...dnaHistory, { dna: updatedDNA, timestamp: Date.now() }]
        : dnaHistory;

      onUpdateProfile({
        ...profile,
        psychologicalDNA: updatedDNA,
        dnaHistory: newDnaHistory
      });

      // Response includes advice and then the Socratic question
      const botMessage: DialogueEntry = {
        role: 'model',
        content: result.advice,
        timestamp: Date.now()
      };
      
      setMessages(prev => [...prev, botMessage]);

      // Delay the Socratic question slightly to make it look like a follow-up
      setTimeout(() => {
        const socraticMessage: DialogueEntry = {
          role: 'model',
          content: result.socraticQuestion,
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, socraticMessage]);
      }, 1500);

    } catch (error) {
      console.error("Venting analysis failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-120px)] flex flex-col md:flex-row gap-6 p-6">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-[#f5f2ed]/5 border border-[#d4a373]/10 rounded-3xl overflow-hidden relative">
        <header className="p-4 border-b border-[#d4a373]/10 flex justify-between items-center bg-[#0a0a0a]/40 backdrop-blur-md sticky top-0 z-10">
          <button onClick={onBack} className="flex items-center gap-2 text-[#d4a373] hover:text-[#f5f2ed] transition-colors">
            <ArrowRight size={20} />
            <span className="font-serif">العودة للرئيسية</span>
          </button>
          <div className="font-serif italic text-[#f5f2ed]/40">مساحة الفضفضة الآمنة</div>
        </header>

        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar"
        >
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
              <Sparkles size={48} className="text-[#d4a373]" />
              <p className="font-serif text-xl max-w-xs leading-relaxed">تكلم بكل ما في قلبك، أنا هنا لأسمعك وأحلل الصمت بين كلماتك.</p>
            </div>
          )}
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
            >
              <div className={`max-w-[80%] flex items-start gap-3 ${msg.role === 'user' ? 'flex-row' : 'flex-row-reverse'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.role === 'user' ? 'bg-[#d4a373] text-black' : 'bg-[#f5f2ed]/10 text-[#d4a373]'
                }`}>
                  {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                </div>
                <div className={`p-4 rounded-2xl text-lg leading-relaxed ${
                  msg.role === 'user' ? 'bg-white/10 rounded-tr-none' : 'bg-[#d4a373]/20 text-[#d4a373] rounded-tl-none'
                }`}>
                  {msg.content}
                </div>
              </div>
            </motion.div>
          ))}
          {loading && (
            <div className="flex justify-end pr-14">
              <Loader2 className="w-6 h-6 text-[#d4a373] animate-spin" />
            </div>
          )}
        </div>

        <div className="p-4 bg-[#0a0a0a]/60 border-t border-[#d4a373]/10">
          <div className="relative">
            <textarea
              className={`w-full bg-black/40 border ${input.length >= 450 ? 'border-red-500/50' : 'border-[#d4a373]/20'} rounded-2xl p-4 pr-12 text-lg focus:outline-none focus:border-[#d4a373] transition-all resize-none h-20 custom-scrollbar`}
              placeholder="اكتب ما يدور في ذهنك..."
              maxLength={500}
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, 500))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <div className={`absolute right-4 bottom-4 text-[10px] font-mono ${input.length >= 450 ? 'text-red-400' : 'text-[#f5f2ed]/20'}`}>
              {input.length}/500
            </div>
            <button 
              onClick={handleSend}
              disabled={!input.trim() || loading}
              className="absolute left-4 bottom-4 p-2 bg-[#d4a373] text-black rounded-lg hover:bg-[#e9c46a] disabled:opacity-50 transition-colors"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Analysis Sidebar */}
      <div className="w-full md:w-80 space-y-6">
        <AnimatePresence>
          {analysis && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="p-6 bg-[#d4a373] text-black rounded-3xl space-y-4">
                <div className="flex items-center gap-2">
                  <AlertCircle size={20} />
                  <h3 className="text-xl font-bold font-serif">حقيقة المراية</h3>
                </div>
                <p className="italic font-medium text-lg leading-snug">
                  "{analysis.hiddenTruth}"
                </p>
              </div>

              <div className="p-6 bg-[#f5f2ed]/5 border border-[#d4a373]/20 rounded-3xl space-y-4">
                <h4 className="text-[#d4a373] text-xs font-mono uppercase tracking-widest">الميول والأنماط</h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.patterns.map((p, i) => (
                    <span key={i} className="px-3 py-1 bg-white/5 rounded-full text-sm text-[#f5f2ed]/60">{p}</span>
                  ))}
                </div>
                <div className="space-y-2 pt-2">
                  <h4 className="text-[#d4a373] text-xs font-mono uppercase tracking-widest">آليات الدفاع</h4>
                  <div className="text-sm opacity-60">
                    {analysis.defenseMechanisms.join('، ')}
                  </div>
                </div>
              </div>

              <div className="p-6 bg-purple-500/10 border border-purple-500/20 rounded-3xl space-y-2">
                <h4 className="text-purple-400 text-xs font-mono uppercase tracking-widest leading-relaxed">كشف اللاوعي</h4>
                <p className="text-sm text-purple-200/80 leading-relaxed italic">
                  {analysis.unconsciousReveal}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
