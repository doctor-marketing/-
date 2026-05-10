import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, Mission, Axis } from '../types';
import { 
  Sparkles, 
  MessageCircle, 
  Brain, 
  Target, 
  Heart, 
  Users, 
  CheckCircle2, 
  Circle,
  Clock,
  Send,
  Loader2,
  AlertTriangle,
  Fingerprint,
  TrendingUp
} from 'lucide-react';
import { generateDailyRecoveryPlan, detectRegression } from '../services/aiService';

interface DashboardProps {
  profile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
  onNavigateToVenting: () => void;
  onNavigateToEvolution: () => void;
}

export default function Dashboard({ profile, onUpdateProfile, onNavigateToVenting, onNavigateToEvolution }: DashboardProps) {
  const [loading, setLoading] = useState(false);
  const [dailyAnswer, setDailyAnswer] = useState(profile.dailyQuestionAnswer || '');

  const regression = useMemo(() => detectRegression(profile), [profile]);

  useEffect(() => {
    const twelveHours = 12 * 60 * 60 * 1000;
    const shouldRefresh = !profile.dailyAdvice || 
                         !profile.lastDailyUpdate || 
                         (Date.now() - profile.lastDailyUpdate > twelveHours);

    if (shouldRefresh) {
      refreshPlan();
    }
  }, [profile.id]);

  const refreshPlan = async () => {
    setLoading(true);
    try {
      const data = await generateDailyRecoveryPlan(profile);
      onUpdateProfile({
        ...profile,
        dailyAdvice: data.advice,
        dailyTasks: data.tasks,
        dailyQuestion: data.dailyQuestion,
        dailyQuestionAnswer: '',
        lastDailyUpdate: Date.now()
      });
      setDailyAnswer('');
    } catch (error) {
      console.error("Failed to refresh daily plan:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = (taskId: string) => {
    if (!profile.dailyTasks) return;
    const updatedTasks = profile.dailyTasks.map(t => 
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    onUpdateProfile({ ...profile, dailyTasks: updatedTasks });
  };

  const submitDailyAnswer = () => {
    if (!dailyAnswer.trim() || !profile.dailyQuestion) return;
    const logEntry = {
      id: crypto.randomUUID(),
      question: profile.dailyQuestion,
      answer: dailyAnswer.trim(),
      timestamp: Date.now()
    };
    onUpdateProfile({ 
      ...profile, 
      dailyQuestionAnswer: dailyAnswer.trim(),
      reflectionLog: [...(profile.reflectionLog || []), logEntry]
    });
  };

  const getAxisIcon = (axis: Axis) => {
    switch (axis) {
      case 'PSYCHOLOGICAL': return <Brain className="text-purple-400" />;
      case 'PROFESSIONAL': return <Target className="text-blue-400" />;
      case 'EMOTIONAL': return <Heart className="text-red-400" />;
      case 'SOCIAL': return <Users className="text-green-400" />;
    }
  };

  const adviceItems = [
    { label: 'الجانب النفسي', axis: 'PSYCHOLOGICAL' as Axis, text: profile.dailyAdvice?.psychological },
    { label: 'الجانب المهني', axis: 'PROFESSIONAL' as Axis, text: profile.dailyAdvice?.professional },
    { label: 'الجانب العاطفي', axis: 'EMOTIONAL' as Axis, text: profile.dailyAdvice?.emotional },
    { label: 'الجانب الاجتماعي', axis: 'SOCIAL' as Axis, text: profile.dailyAdvice?.social },
  ];

  const pendingTasks = profile.dailyTasks?.filter(t => !t.completed).length || 0;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-12 pb-24">
      {regression.hasRegression && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-amber-500/10 border border-amber-500/30 p-6 rounded-3xl flex items-start gap-4"
        >
          <div className="p-3 bg-amber-500/20 rounded-2xl text-amber-500">
            <AlertTriangle size={24} />
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-serif font-bold text-amber-500">تنبيه تراجع (Regression Alert)</h3>
            <p className="text-amber-200/70 italic leading-relaxed">{regression.reason}</p>
          </div>
        </motion.div>
      )}

      {pendingTasks > 0 && !regression.hasRegression && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3 text-red-400">
            <Sparkles size={18} />
            <p className="font-serif italic">لديك {pendingTasks} مهام لم تكتمل بعد. أكمل رحلتك اليومية للوصول للتعافي الكامل.</p>
          </div>
          <button 
            onClick={() => {
              const el = document.getElementById('tasks-section');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="text-xs font-bold uppercase tracking-tighter hover:underline"
          >
            اذهب للمهام
          </button>
        </motion.div>
      )}

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2 text-right">
          <h1 className="text-4xl font-serif">مرحباً، {profile.name}</h1>
          <p className="text-[#f5f2ed]/60 font-serif italic text-lg opacity-80 leading-relaxed max-w-2xl">رحلة الـ 1000 ميل تبدأ بفك شفرة اللاوعي...</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={onNavigateToEvolution}
            className="flex items-center gap-2 px-6 py-2 bg-[#d4a373] text-black rounded-full hover:bg-[#f5f2ed] transition-all font-serif font-bold"
          >
            <TrendingUp size={18} />
            لوحة التطور
          </button>
          <div className="flex items-center gap-3 bg-[#d4a373]/10 px-4 py-2 rounded-full border border-[#d4a373]/20">
            <Clock size={16} className="text-[#d4a373]" />
            <span className="text-sm font-mono text-[#d4a373]">التحديث التلقائي كل 12 ساعة</span>
          </div>
        </div>
      </header>

      {/* Psychological DNA Summary */}
      {profile.psychologicalDNA && (
        <section className="p-8 bg-[#f5f2ed]/5 border border-[#d4a373]/10 rounded-[2.5rem] space-y-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity pointer-events-none">
            <Fingerprint size={200} />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-[#d4a373]/10 rounded-2xl text-[#d4a373]">
                <Fingerprint size={24} />
              </div>
              <h2 className="text-2xl font-serif">البصمة النفسية (DNA)</h2>
            </div>
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] uppercase font-mono tracking-widest opacity-40">آخر تحديث: {new Date(profile.psychologicalDNA.lastUpdate).toLocaleDateString('ar-EG')}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3">
              <h4 className="text-[#d4a373] text-[10px] font-mono uppercase tracking-[0.2em] mb-4">الدوافع الخفية</h4>
              <div className="flex flex-col gap-2">
                {profile.psychologicalDNA.hiddenMotives.map((m, i) => (
                  <div key={i} className="text-sm italic opacity-60 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#d4a373]/40" />
                    {m}
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="text-[#d4a373] text-[10px] font-mono uppercase tracking-[0.2em] mb-4">الأفكار المسيطرة</h4>
              <div className="flex flex-col gap-2">
                {profile.psychologicalDNA.dominantThoughts.map((m, i) => (
                  <div key={i} className="text-sm italic opacity-60 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#d4a373]/40" />
                    {m}
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="text-[#d4a373] text-[10px] font-mono uppercase tracking-[0.2em] mb-4">الثغرات النفسية</h4>
              <div className="flex flex-col gap-2">
                {profile.psychologicalDNA.personalFlaws.map((m, i) => (
                  <div key={i} className="text-sm italic opacity-60 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#d4a373]/40" />
                    {m}
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="text-[#d4a373] text-[10px] font-mono uppercase tracking-[0.2em] mb-4">المعتقدات الجوهرية</h4>
              <div className="flex flex-col gap-2">
                {profile.psychologicalDNA.coreBeliefs.map((m, i) => (
                  <div key={i} className="text-sm italic opacity-60 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#d4a373]/40" />
                    {m}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4 Pillars of Advice */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {adviceItems.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 bg-[#f5f2ed]/5 border border-[#d4a373]/10 rounded-2xl space-y-4"
          >
            <div className="flex items-center gap-2">
              {getAxisIcon(item.axis)}
              <span className="font-bold text-sm text-[#f5f2ed]/40 uppercase tracking-widest">{item.label}</span>
            </div>
            <p className="text-[#f5f2ed]/80 text-sm leading-relaxed min-h-[80px]">
              {loading ? 'جاري التحليل...' : item.text}
            </p>
          </motion.div>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Daily Tasks */}
        <section id="tasks-section" className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2 text-[#d4a373]">
            <Sparkles size={20} />
            <h2 className="text-2xl font-serif">مهام الترميم اليومية</h2>
          </div>
          <div className="space-y-4">
            {profile.dailyTasks?.map((task) => (
              <button
                key={task.id}
                onClick={() => toggleTask(task.id)}
                className={`w-full text-right p-6 rounded-2xl border transition-all flex items-start gap-4 ${
                  task.completed 
                  ? 'bg-[#d4a373]/10 border-[#d4a373]/30' 
                  : 'bg-[#f5f2ed]/5 border-[#d4a373]/10 hover:border-[#d4a373]/40'
                }`}
              >
                <div className="mt-1">
                  {task.completed ? <CheckCircle2 className="text-[#d4a373]" /> : <Circle className="text-[#d4a373]/30" />}
                </div>
                <div className="space-y-1">
                  <h3 className={`text-xl font-bold ${task.completed ? 'line-through opacity-50' : ''}`}>
                    {task.title}
                  </h3>
                  <p className="text-[#f5f2ed]/60 text-sm">{task.description}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Daily Question & Venting */}
        <section className="space-y-8">
          <div className="p-8 bg-[#d4a373] text-black rounded-3xl space-y-6">
            <div className="flex items-center gap-2">
              <MessageCircle size={24} />
              <h3 className="text-xl font-bold font-serif italic">سؤال اليوم</h3>
            </div>
            <p className="text-lg leading-snug font-medium">
              {loading ? '...' : profile.dailyQuestion}
            </p>
            {!profile.dailyQuestionAnswer ? (
              <div className="space-y-4">
                <textarea 
                  className="w-full bg-black/10 border-b border-black/20 p-2 text-black focus:outline-none focus:border-black placeholder-black/30 resize-none h-24"
                  placeholder="إجابتك الصادقة هنا..."
                  value={dailyAnswer}
                  onChange={(e) => setDailyAnswer(e.target.value)}
                />
                <button 
                  onClick={submitDailyAnswer}
                  className="w-full bg-black text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-black/80 transition-all font-serif"
                >
                  <Send size={18} />
                  إرسال الإجابة
                </button>
              </div>
            ) : (
              <div className="p-4 bg-black/5 rounded-xl border border-black/10 italic text-sm">
                تم تسجيل إجابتك. ستؤثر على تحليلك القادم.
              </div>
            )}
          </div>

          <button
            onClick={onNavigateToVenting}
            className="w-full p-8 bg-[#f5f2ed]/5 border border-[#d4a373]/20 rounded-3xl flex items-center justify-center gap-4 hover:bg-[#d4a373]/10 hover:border-[#d4a373] transition-all group"
          >
            <div className="w-12 h-12 rounded-full bg-[#d4a373]/10 flex items-center justify-center text-[#d4a373] group-hover:scale-110 transition-transform">
              <MessageCircle />
            </div>
            <div className="text-right">
              <span className="block text-xl font-bold">مركز الفضفضة</span>
              <span className="block text-sm text-[#f5f2ed]/40">فرغ مشاعرك الآن...</span>
            </div>
          </button>
        </section>
      </div>

      {loading && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-12 h-12 text-[#d4a373] animate-spin" />
          <p className="font-serif italic text-xl">جاري تحديث عالمك...</p>
        </div>
      )}
    </div>
  );
}
