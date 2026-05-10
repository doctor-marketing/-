/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ArrowLeft, Loader2, Brain, Target, Heart, Users } from 'lucide-react';
import { InterviewQuestion, UserProfile, Axis } from '../types';
import { generateNextDiscoveryQuestion } from '../services/aiService';

interface OnboardingProps {
  profile: UserProfile;
  onComplete: (profile: UserProfile) => void;
}

const AXES: Axis[] = ['PSYCHOLOGICAL', 'PROFESSIONAL', 'EMOTIONAL', 'SOCIAL'];

export default function Onboarding({ profile, onComplete }: OnboardingProps) {
  const [axisIndex, setAxisIndex] = useState(0);
  const [stepInAxis, setStepInAxis] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [question, setQuestion] = useState<InterviewQuestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [discoveryAnswers, setDiscoveryAnswers] = useState(profile.discoveryAnswers || []);

  const totalQuestionsPerAxis = 3; // Total 12 deep questions

  useEffect(() => {
    fetchQuestion();
  }, [axisIndex, stepInAxis]);

  const fetchQuestion = async () => {
    setLoading(true);
    try {
      const q = await generateNextDiscoveryQuestion(discoveryAnswers, AXES[axisIndex]);
      setQuestion(q);
    } catch (error) {
      console.error("Failed to fetch discovery question:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = async () => {
    if (!currentAnswer.trim() || !question) return;

    const newAnswer = { 
      question: question.question, 
      answer: currentAnswer.trim(), 
      axis: AXES[axisIndex] 
    };
    
    const updatedDiscovery = [...discoveryAnswers, newAnswer];
    setDiscoveryAnswers(updatedDiscovery);
    setCurrentAnswer('');

    if (stepInAxis < totalQuestionsPerAxis - 1) {
      setStepInAxis(stepInAxis + 1);
    } else {
      if (axisIndex < AXES.length - 1) {
        setAxisIndex(axisIndex + 1);
        setStepInAxis(0);
      } else {
        // Finish
        onComplete({
          ...profile,
          onboardingCompleted: true,
          discoveryAnswers: updatedDiscovery,
          lastActive: Date.now()
        });
      }
    }
  };

  const getAxisIcon = (axis: Axis) => {
    switch (axis) {
      case 'PSYCHOLOGICAL': return <Brain size={18} />;
      case 'PROFESSIONAL': return <Target size={18} />;
      case 'EMOTIONAL': return <Heart size={18} />;
      case 'SOCIAL': return <Users size={18} />;
    }
  };

  const getAxisLabel = (axis: Axis) => {
    switch (axis) {
      case 'PSYCHOLOGICAL': return 'المحور النفسي واللاوعي';
      case 'PROFESSIONAL': return 'الجانب المهني والمادي';
      case 'EMOTIONAL': return 'المحور العاطفي والرغبات';
      case 'SOCIAL': return 'الجانب الاجتماعي والعلاقات';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#0a0a0a]">
      <div className="max-w-xl w-full">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center space-y-4"
            >
              <Loader2 className="w-12 h-12 text-[#d4a373] animate-spin" />
              <p className="text-lg font-serif italic text-[#f5f2ed]/60">مرآة تنبش في أعماقك...</p>
            </motion.div>
          ) : (
            <motion.div
              key={question?.question}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="space-y-8"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-[#d4a373] text-sm uppercase tracking-widest font-mono bg-[#d4a373]/5 px-4 py-2 rounded-full w-fit">
                  {getAxisIcon(AXES[axisIndex])}
                  <span>{getAxisLabel(AXES[axisIndex])}</span>
                </div>
                <h1 className="text-3xl md:text-4xl font-serif leading-tight">
                  {question?.question}
                </h1>
              </div>

              <div className="relative">
                <textarea
                  autoFocus
                  className="w-full bg-transparent border-b border-[#d4a373]/30 p-4 text-xl focus:outline-none focus:border-[#d4a373] transition-colors resize-none h-40 custom-scrollbar"
                  placeholder="لا تتردد في كشف ما تخفيه عن الآخرين..."
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.ctrlKey) handleNext();
                  }}
                />
                <div className="absolute bottom-4 left-4 text-[#f5f2ed]/30 text-xs font-mono">
                  CTRL + ENTER للإرسال
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex gap-1.5">
                  {Array.from({ length: AXES.length * totalQuestionsPerAxis }).map((_, i) => (
                    <div 
                      key={i}
                      className={`h-1 w-4 rounded-full transition-all duration-500 ${
                        i < (axisIndex * totalQuestionsPerAxis + stepInAxis) 
                          ? 'bg-[#d4a373]' 
                          : i === (axisIndex * totalQuestionsPerAxis + stepInAxis)
                          ? 'bg-[#d4a373] w-8'
                          : 'bg-[#d4a373]/20'
                      }`}
                    />
                  ))}
                </div>
                <button
                  onClick={handleNext}
                  disabled={!currentAnswer.trim()}
                  className="group flex items-center gap-2 bg-[#d4a373] text-black px-8 py-4 rounded-full font-bold hover:bg-[#e9c46a] transition-all disabled:opacity-50 disabled:scale-95"
                >
                  التالي
                  <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
