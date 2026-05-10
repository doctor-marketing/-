/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from 'react';
import { motion } from 'motion/react';
import { UserProfile, Axis } from '../types';
import { 
  ArrowLeft, 
  TrendingUp, 
  EyeOff, 
  History, 
  Brain, 
  Target, 
  Heart, 
  Users,
  Calendar,
  ChevronRight
} from 'lucide-react';

interface EvolutionDashboardProps {
  profile: UserProfile;
  onBack: () => void;
}

export default function EvolutionDashboard({ profile, onBack }: EvolutionDashboardProps) {
  // Calculate Pillar Scores (0-100)
  const pillarScores = useMemo(() => {
    const axes: Axis[] = ['PSYCHOLOGICAL', 'PROFESSIONAL', 'EMOTIONAL', 'SOCIAL'];
    const scores: Record<Axis, number> = {
      PSYCHOLOGICAL: 50,
      PROFESSIONAL: 50,
      EMOTIONAL: 50,
      SOCIAL: 50
    };

    // Factor 1: Discovery Answers (Baseline)
    profile.discoveryAnswers.forEach(ans => {
      scores[ans.axis] += 5;
    });

    // Factor 2: Daily Tasks completed (Bonus)
    profile.dailyTasks?.forEach(t => {
      if (t.completed) scores[t.axis] += 2;
    });

    // Clamp values
    axes.forEach(axis => {
      scores[axis] = Math.min(100, Math.max(0, scores[axis]));
    });

    return scores;
  }, [profile]);

  const radarPoints = useMemo(() => {
    const centerX = 150;
    const centerY = 150;
    const radius = 100;
    const axes: Axis[] = ['PSYCHOLOGICAL', 'PROFESSIONAL', 'EMOTIONAL', 'SOCIAL'];
    
    return axes.map((axis, i) => {
      const angle = (i * 90 - 90) * (Math.PI / 180);
      const val = pillarScores[axis] / 100;
      return {
        x: centerX + radius * val * Math.cos(angle),
        y: centerY + radius * val * Math.sin(angle),
        label: axis
      };
    });
  }, [pillarScores]);

  const radarPath = `M ${radarPoints.map(p => `${p.x},${p.y}`).join(' L ')} Z`;

  const groupedLogs = useMemo(() => {
    const logs = profile.reflectionLog || [];
    const groups: Record<string, typeof logs> = {};
    
    logs.forEach(log => {
      const date = new Date(log.timestamp).toLocaleDateString('ar-EG', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      if (!groups[date]) groups[date] = [];
      groups[date].push(log);
    });
    
    return Object.entries(groups).sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime());
  }, [profile.reflectionLog]);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-12 pb-24 text-right" dir="rtl">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-4xl font-serif">لوحة التطور والتعافي</h1>
          <p className="text-[#f5f2ed]/60 font-serif italic text-lg">تتبع مسار وعيك وارتقائك...</p>
        </div>
        <button 
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-[#d4a373]/20 hover:bg-[#d4a373]/10 transition-all font-mono text-xs uppercase tracking-widest"
        >
          <ArrowLeft size={16} />
          <span>العودة للرئيسية</span>
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Visual Analytics - Radar Chart */}
        <section className="p-8 bg-[#f5f2ed]/5 border border-[#d4a373]/10 rounded-[2.5rem] space-y-8">
          <div className="flex items-center gap-3">
            <TrendingUp className="text-[#d4a373]" />
            <h2 className="text-2xl font-serif">توازن الركائز الأربع</h2>
          </div>

          <div className="flex justify-center items-center py-8">
            <svg width="300" height="300" className="overflow-visible">
              {/* Background Shapes */}
              {[0.2, 0.4, 0.6, 0.8, 1].map((r, i) => (
                <path
                  key={i}
                  d={`M 150,${150 - 100 * r} L ${150 + 100 * r},150 L 150,${150 + 100 * r} L ${150 - 100 * r},150 Z`}
                  fill="none"
                  stroke="rgba(212,163,115,0.1)"
                  strokeWidth="1"
                />
              ))}
              {/* Axes */}
              <line x1="150" y1="50" x2="150" y2="250" stroke="rgba(212,163,115,0.2)" strokeWidth="1" />
              <line x1="50" y1="150" x2="250" y2="150" stroke="rgba(212,163,115,0.2)" strokeWidth="1" />
              
              {/* Labels */}
              <text x="150" y="40" textAnchor="middle" fill="#d4a373" fontSize="10" className="font-mono uppercase tracking-widest">Psychological</text>
              <text x="260" y="153" textAnchor="start" fill="#d4a373" fontSize="10" className="font-mono uppercase tracking-widest">Professional</text>
              <text x="150" y="270" textAnchor="middle" fill="#d4a373" fontSize="10" className="font-mono uppercase tracking-widest">Emotional</text>
              <text x="40" y="153" textAnchor="end" fill="#d4a373" fontSize="10" className="font-mono uppercase tracking-widest">Social</text>

              {/* Data Path */}
              <motion.path
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                d={radarPath}
                fill="rgba(212,163,115,0.2)"
                stroke="#d4a373"
                strokeWidth="2"
              />
              
              {/* Data Points */}
              {radarPoints.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r="4" fill="#d4a373" />
              ))}
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {Object.entries(pillarScores).map(([axis, score]) => (
              <div key={axis} className="flex justify-between items-center bg-white/5 p-3 rounded-xl">
                <span className="text-xs uppercase font-mono text-[#f5f2ed]/40">{axis}</span>
                <span className="text-[#d4a373] font-bold">{score}%</span>
              </div>
            ))}
          </div>
        </section>

        {/* The Shadow Report */}
        <section className="p-8 bg-[#f5f2ed]/5 border border-[#d4a373]/10 rounded-[2.5rem] space-y-8">
          <div className="flex items-center gap-3">
            <EyeOff className="text-[#d4a373]" />
            <h2 className="text-2xl font-serif">ما لا تراه (The Shadow Report)</h2>
          </div>

          <div className="space-y-6">
            <div className="p-6 bg-red-400/5 border border-red-400/20 rounded-2xl space-y-3">
              <h3 className="text-red-400 font-bold flex items-center gap-2">
                <Target size={18} />
                الأنماط الخفية المرصودة
              </h3>
              <p className="text-[#f5f2ed]/80 italic leading-relaxed">
                {profile.analysisReport?.strategicSummary ? 
                  `بناءً على تحليلاتنا، تظهر لديك نزعة لـ ${profile.analysisReport.unconsciousMotives.slice(0, 100)}... خاصة عندما تشعر بضغط في الجانب العاطفي.` :
                  'لم نجمع بيانات كافية بعد لرسم تقرير الظل بدقة. استمر في التحدث لمركز الفضفضة.'}
              </p>
            </div>

            <div className="p-6 bg-blue-400/5 border border-blue-400/20 rounded-2xl space-y-3">
              <h3 className="text-blue-400 font-bold flex items-center gap-2">
                <Brain size={18} />
                الثغرات النفسية المكتشفة
              </h3>
              <ul className="space-y-2">
                {profile.psychologicalDNA?.personalFlaws.map((flaw, i) => (
                  <li key={i} className="text-sm opacity-60 flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-blue-400" />
                    {flaw}
                  </li>
                )) || <li className="text-sm opacity-40">لا توجد بيانات حالياً</li>}
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* Daily Reflection Log */}
      <section className="space-y-8">
        <div className="flex items-center gap-3">
          <History className="text-[#d4a373]" />
          <h2 className="text-2xl font-serif">سجل الانعكاس اليومي</h2>
        </div>

        {groupedLogs.length > 0 ? (
          <div className="space-y-12">
            {groupedLogs.map(([date, logs]) => (
              <div key={date} className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="px-4 py-1 bg-[#d4a373]/10 text-[#d4a373] text-xs font-mono rounded-full border border-[#d4a373]/20">
                    {date}
                  </div>
                  <div className="h-px flex-1 bg-[#d4a373]/10" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {logs.map((log) => (
                    <div key={log.id} className="p-6 bg-[#f5f2ed]/5 border border-[#d4a373]/10 rounded-2xl space-y-4 hover:border-[#d4a373]/30 transition-all group">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1 flex-1">
                          <p className="text-[10px] uppercase font-mono tracking-widest text-[#d4a373]/40">سؤال</p>
                          <p className="font-serif italic leading-relaxed text-[#f5f2ed]/80">{log.question}</p>
                        </div>
                      </div>
                      <div className="space-y-1 border-t border-[#d4a373]/10 pt-4">
                        <p className="text-[10px] uppercase font-mono tracking-widest text-[#d4a373]/40">إجابتك</p>
                        <p className="text-[#f5f2ed] leading-relaxed">{log.answer}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-20 text-center bg-[#f5f2ed]/5 border border-dashed border-[#d4a373]/20 rounded-3xl space-y-4">
            <Calendar size={48} className="mx-auto text-[#d4a373]/20" strokeWidth={1} />
            <p className="text-[#f5f2ed]/40 italic">لا توجد إجابات مسجلة بعد. أجب على أسئلة اليوم لتبدأ بتوثيق رحلتك.</p>
          </div>
        )}
      </section>
    </div>
  );
}
