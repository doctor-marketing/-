import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, AnalysisReport } from '../types';
import { generateFullAnalysis } from '../services/aiService';
import { Loader2, Sparkles, Brain, Heart, Zap, Shield, Search, ArrowLeft } from 'lucide-react';

interface AnalysisViewProps {
  profile: UserProfile;
  onAccept: () => void;
  onUpdateProfile: (p: UserProfile) => void;
}

export default function AnalysisView({ profile, onAccept, onUpdateProfile }: AnalysisViewProps) {
  const [loading, setLoading] = useState(!profile.analysisReport);
  const [report, setReport] = useState<AnalysisReport | null>(profile.analysisReport || null);

  useEffect(() => {
    if (!profile.analysisReport) {
      performAnalysis();
    }
  }, [profile.id]);

  const performAnalysis = async () => {
    setLoading(true);
    try {
      const data = await generateFullAnalysis(profile.discoveryAnswers);
      setReport(data);
      onUpdateProfile({ 
        ...profile, 
        analysisReport: data,
        lastAnalysisUpdate: Date.now()
      });
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center space-y-8 p-6 text-center">
        <div className="relative">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="w-32 h-32 rounded-full border-t-2 border-b-2 border-l-2 border-transparent border-t-[#d4a373] border-b-[#d4a373] border-l-[#d4a373]/30"
          />
          <Brain className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 text-[#d4a373]" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-serif text-[#d4a373]">مرايتي تحلل أعماقك...</h2>
          <p className="text-[#f5f2ed]/60 italic font-serif max-w-md">نحن نربط بين الكلمات لنكشف ما وراء اللاوعي من رغبات ودوافع ومخاوف</p>
        </div>
      </div>
    );
  }

  const sections = [
    { title: 'الدوافع الكامنة', icon: <Zap size={20} />, text: report?.unconsciousMotives },
    { title: 'الرغبات المكبوتة', icon: <Heart size={20} />, text: report?.repressedDesires },
    { title: 'الأفكار المسيطرة', icon: <Brain size={20} />, text: report?.dominantThoughts },
    { title: 'العيوب الشخصية', icon: <Shield size={20} />, text: report?.personalFlaws },
    { title: 'المعتقدات الجوهرية', icon: <Search size={20} />, text: report?.coreBeliefs },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-6 md:p-12">
      <div className="max-w-4xl mx-auto space-y-12">
        <header className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 text-[#d4a373] text-sm uppercase tracking-widest font-mono">
            <Sparkles size={16} />
            <span>كشف الأقنعة</span>
          </div>
          <h1 className="text-5xl font-serif">تقرير التحليل العميق: {profile.name}</h1>
          <p className="text-[#f5f2ed]/60 text-lg max-w-2xl mx-auto leading-relaxed font-serif italic">
            {report?.strategicSummary}
          </p>
        </header>

        {/* High-Level Summary Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-10 bg-gradient-to-br from-[#d4a373]/20 to-transparent border border-[#d4a373]/30 rounded-[3rem] shadow-2xl relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <Sparkles size={120} />
          </div>
          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3 text-[#d4a373]">
              <Brain size={32} />
              <h2 className="text-3xl font-serif">نظرة عامة على الجوهر</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <h4 className="text-[#d4a373] font-bold uppercase tracking-widest text-xs flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#d4a373]" />
                  نقاط القوة والارتقاء
                </h4>
                <p className="text-[#f5f2ed]/90 text-lg leading-relaxed italic">
                  تمتلك شخصية قوية قادرة على المواجهة، ولديك وعي داخلي عالٍ يسمح لك بملامسة جراحك النفسية دون خوف، وهذا هو نصف الطريق نحو الشفاء.
                </p>
              </div>
              <div className="space-y-3">
                <h4 className="text-red-400 font-bold uppercase tracking-widest text-xs flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-400" />
                  القضايا الجوهرية والتحديات
                </h4>
                <p className="text-[#f5f2ed]/90 text-lg leading-relaxed italic">
                  تصارع أحياناً مع رغبة في الكمال أو خوف من الفقد، مما يجعل اللاوعي لديك يبني جدراناً دفاعية قد تعيق تواصلك الحقيقي مع الآخرين.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {sections.map((section, i) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-8 bg-[#f5f2ed]/5 border border-[#d4a373]/10 rounded-3xl space-y-4 hover:border-[#d4a373]/30 transition-colors"
            >
              <div className="flex items-center gap-3 text-[#d4a373]">
                {section.icon}
                <h3 className="text-xl font-bold">{section.title}</h3>
              </div>
              <p className="text-[#f5f2ed]/80 leading-relaxed text-lg">
                {section.text}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="pt-12 text-center">
          <button
            onClick={onAccept}
            className="group inline-flex items-center gap-4 bg-[#d4a373] text-black px-12 py-5 rounded-full text-xl font-bold hover:bg-[#e9c46a] transition-all transform hover:scale-105 shadow-xl shadow-[#d4a373]/10"
          >
            ابدأ رحلة التعافي والتحسين
            <ArrowLeft className="w-6 h-6 group-hover:-translate-x-2 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}
