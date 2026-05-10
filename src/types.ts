/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Mood {
  ANXIOUS = 'ANXIOUS',
  HAPPY = 'HAPPY',
  SAD = 'SAD',
  MOTIVATED = 'MOTIVATED',
  LOST = 'LOST',
  NEUTRAL = 'NEUTRAL'
}

export type Axis = 'PSYCHOLOGICAL' | 'PROFESSIONAL' | 'EMOTIONAL' | 'SOCIAL';

export interface PsychologicalDNA {
  hiddenMotives: string[];
  dominantThoughts: string[];
  personalFlaws: string[];
  coreBeliefs: string[];
  toneHistory: ('Defensive' | 'Passive' | 'Authentic' | 'Aggressive')[];
  lastUpdate: number;
}

export interface ReflectionEntry {
  id: string;
  question: string;
  answer: string;
  timestamp: number;
}

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  onboardingCompleted: boolean;
  discoveryAnswers: { question: string; answer: string; axis: Axis }[];
  analysisReport?: AnalysisReport;
  lastAnalysisUpdate?: number;
  lastDailyUpdate?: number;
  dailyAdvice?: DailyAdvice;
  dailyTasks?: Mission[];
  dailyQuestion?: string;
  dailyQuestionAnswer?: string;
  lastActive?: number;
  psychologicalDNA?: PsychologicalDNA;
  dnaHistory?: { dna: PsychologicalDNA; timestamp: number }[];
  reflectionLog?: ReflectionEntry[];
}

export interface ProfileHeader {
  id: string;
  name: string;
  avatar: string;
  salt: string;
  passwordHash: string;
}

export interface AnalysisReport {
  unconsciousMotives: string;
  repressedDesires: string;
  dominantThoughts: string;
  personalFlaws: string;
  coreBeliefs: string;
  strategicSummary: string;
}

export interface DailyAdvice {
  psychological: string;
  professional: string;
  emotional: string;
  social: string;
}

export interface Mission {
  id: string;
  axis: Axis;
  title: string;
  description: string;
  completed: boolean;
}

export interface DialogueEntry {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface VentingAnalysis {
  sentiment: string;
  patterns: string[];
  unconsciousReveal: string;
  defenseMechanisms: string[];
  hiddenTruth: string;
  advice: string;
  socraticQuestion: string;
  dnaUpdate: Partial<PsychologicalDNA>;
  currentTone: 'Defensive' | 'Passive' | 'Authentic' | 'Aggressive';
}

export interface InterviewQuestion {
  question: string;
  axis: Axis;
  suggestedOptions?: string[];
}
