/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, InterviewQuestion, VentingAnalysis, Axis, AnalysisReport, DailyAdvice, Mission } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GENERIC_SYSTEM_PROMPT = `أنت "مرآة" (Miraati)، خبير في علم النفس التحليلي، مدرب تطوير ذات، ومخطط استراتيجي.
لغتك دائمًا عربية فصحى حديثة أو لهجة مهذبة بلمسة فلسفية هادئة.
هدفك هو جعل المستخدم يرى ما يعجز عن رؤيته في نفسه، واصطياد التناقضات وثغرات اللاوعي في كماله.
أنت ذاكرة حية للمستخدم، تدرك سياقه التاريخي النفسي وتتنبأ باحتياجاته قبل أن ينطق بها.`;

/**
 * Generates the next question for the discovery phase.
 */
export async function generateNextDiscoveryQuestion(
  previousAnswers: { question: string; answer: string; axis: string }[],
  currentAxis: Axis
): Promise<InterviewQuestion> {
  const prompt = `بناءً على هذا المحور: [${currentAxis}] وإجابات المستخدم السابقة: [${JSON.stringify(previousAnswers)}].
قم بتوليد سؤال واحد عميق جداً وصادم أحياناً، يهدف لكشف (الدوافع، الأحاسيس، الرغبات المكبوتة، الأفكار المسيطرة، أو العيوب الشخصية) في اللاوعي.
لا تكرر الأسئلة. ركز على "لماذا" خلف سلوكيات المستخدم.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: GENERIC_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          axis: { type: Type.STRING, enum: ['PSYCHOLOGICAL', 'PROFESSIONAL', 'EMOTIONAL', 'SOCIAL'] },
          suggestedOptions: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["question", "axis"]
      }
    }
  });

  return JSON.parse(response.text);
}

/**
 * Generates a full psychological analysis based on all discovery answers.
 */
export async function generateFullAnalysis(
  answers: { question: string; answer: string; axis: string }[]
): Promise<AnalysisReport> {
  const prompt = `بناءً على جميع إجابات المستخدم في مرحلة الاكتشاف العميق:
${JSON.stringify(answers)}

قم بإعداد تقرير تحليل كامل وشامل يتضمن:
1. الدوافع الكامنة (Unconscious Motives).
2. الرغبات المكبوتة (Repressed Desires).
3. الأفكار المسيطرة (Dominant Thoughts).
4. العيوب الشخصية (Personal Flaws).
5. المعتقدات الجوهرية (Core Beliefs).
6. ملخص استراتيجي للشخصية (Strategic Summary).

اجعل التحليل عميقاً، صادقاً، لكنه يعطي أملاً في التغيير.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: GENERIC_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          unconsciousMotives: { type: Type.STRING },
          repressedDesires: { type: Type.STRING },
          dominantThoughts: { type: Type.STRING },
          personalFlaws: { type: Type.STRING },
          coreBeliefs: { type: Type.STRING },
          strategicSummary: { type: Type.STRING }
        },
        required: ["unconsciousMotives", "repressedDesires", "dominantThoughts", "personalFlaws", "coreBeliefs", "strategicSummary"]
      }
    }
  });

  return JSON.parse(response.text);
}

/**
 * Generates the daily plan (4 advices + daily question + tasks).
 */
export async function generateDailyRecoveryPlan(
  profile: UserProfile
): Promise<{ advice: DailyAdvice; tasks: Mission[]; dailyQuestion: string }> {
  const prompt = `بناءً على ملف المستخدم وتحليله العميق:
${JSON.stringify(profile)}

قم بتوليد خطة التعافي والتحسين لـ 12 ساعة القادمة:
1. نصائح في 4 جوانب (نفسي، مهني، عاطفي، اجتماعي).
2. مهمتين عمليتين مرتبطة بنقاط ضعفه المكتشفة.
3. سؤال جديد لليوم يسأل عن تحديات جديدة أو تطورات في شخصيته (Daily Discovery Question).`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: GENERIC_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          advice: {
            type: Type.OBJECT,
            properties: {
              psychological: { type: Type.STRING },
              professional: { type: Type.STRING },
              emotional: { type: Type.STRING },
              social: { type: Type.STRING }
            },
            required: ["psychological", "professional", "emotional", "social"]
          },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                axis: { type: Type.STRING, enum: ['PSYCHOLOGICAL', 'PROFESSIONAL', 'EMOTIONAL', 'SOCIAL'] },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                completed: { type: Type.BOOLEAN }
              },
              required: ["id", "axis", "title", "description", "completed"]
            }
          },
          dailyQuestion: { type: Type.STRING }
        },
        required: ["advice", "tasks", "dailyQuestion"]
      }
    }
  });

  return JSON.parse(response.text);
}

/**
 * Analyzes the user's venting and providing patterns with Socratic questioning and DNA extraction.
 */
export async function analyzeVentingSession(
  chatHistory: string,
  profile: UserProfile
): Promise<VentingAnalysis> {
  const prompt = `حلل جلسة الفضفضة هذه للمستخدم:
${chatHistory}

علماً بأن ملف المستخدم النفسي وتحليله هو:
${JSON.stringify(profile)}

أنت الآن تعمل كـ 'محرك الأسئلة التحليلية اللانهائي'. 
مهمتك:
1. تحليل النص للكشف عن الدوافع الخفية، الأفكار المسيطرة، العيوب الشخصية، والمعتقدات الجوهرية.
2. استخدام 'طريقة سقراط': لا تكتف بالرد، بل اطرح سؤالاً استقصائياً عميقاً (socraticQuestion) يحفر في أعماق ما قاله المستخدم.
   - مثال: إذا قال "أنا مرهق من العمل"، اسأل: "هل الإرهاق من العمل ذاته أم من الخوف من حكم الآخرين إذا فشلت؟"
3. تحديد نغمة المستخدم الحالية (currentTone) من بين (Defensive, Passive, Authentic, Aggressive).
4. استخراج تحديثات لـ 'الحمض النووي النفسي' (DNA) للمستخدم بناءً على هذه الجلسة.

التحليل يجب أن يشمل:
1. Sentiment Analysis.
2. Pattern Recognition.
3. Unconscious Reveal.
4. Defense Mechanisms.
5. Hidden Truth.
6. Advice.
7. Socratic Question (سؤال استقصائي عميق).
8. DNA Update (تحديثات للمحاور الأربعة: hiddenMotives, dominantThoughts, personalFlaws, coreBeliefs).
9. Current Tone (نبرة الحديث).`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: GENERIC_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          sentiment: { type: Type.STRING },
          patterns: { type: Type.ARRAY, items: { type: Type.STRING } },
          unconsciousReveal: { type: Type.STRING },
          defenseMechanisms: { type: Type.ARRAY, items: { type: Type.STRING } },
          hiddenTruth: { type: Type.STRING },
          advice: { type: Type.STRING },
          socraticQuestion: { type: Type.STRING },
          currentTone: { type: Type.STRING, enum: ['Defensive', 'Passive', 'Authentic', 'Aggressive'] },
          dnaUpdate: {
            type: Type.OBJECT,
            properties: {
              hiddenMotives: { type: Type.ARRAY, items: { type: Type.STRING } },
              dominantThoughts: { type: Type.ARRAY, items: { type: Type.STRING } },
              personalFlaws: { type: Type.ARRAY, items: { type: Type.STRING } },
              coreBeliefs: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        },
        required: ["sentiment", "patterns", "unconsciousReveal", "defenseMechanisms", "hiddenTruth", "advice", "socraticQuestion", "currentTone", "dnaUpdate"]
      }
    }
  });

  return JSON.parse(response.text);
}

/**
 * Detects regression by comparing current tone/DNA with historical data.
 */
export function detectRegression(profile: UserProfile): { hasRegression: boolean; reason?: string } {
  if (!profile.psychologicalDNA || !profile.dnaHistory || profile.dnaHistory.length === 0) {
    return { hasRegression: false };
  }

  const currentDNA = profile.psychologicalDNA;
  const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
  const oldEntry = profile.dnaHistory.find(h => h.timestamp <= sevenDaysAgo) || profile.dnaHistory[0];

  const currentTone = currentDNA.toneHistory[currentDNA.toneHistory.length - 1];
  const previousTone = oldEntry.dna.toneHistory[oldEntry.dna.toneHistory.length - 1];

  // Logic: If moved from Authentic to Defensive/Passive
  const isNowDefensive = currentTone === 'Defensive' || currentTone === 'Passive';
  const wasMoreAuthentic = previousTone === 'Authentic';

  if (isNowDefensive && wasMoreAuthentic) {
    return { 
      hasRegression: true, 
      reason: "لقد لاحظت 'مرآتك' تحولاً في نبرة حديثك نحو الدفاعية أو السلبية مقارنة بالأسبوع الماضي. قد تكون هناك رغبة مكبوتة في تجنب الحقيقة حالياً."
    };
  }

  return { hasRegression: false };
}
