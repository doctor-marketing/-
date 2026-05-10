/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Mission } from "../types";

const INTERACTION_KEY = 'mira_last_interaction';
const NOTIFICATION_SENT_KEY = 'mira_followup_sent';
const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;

export async function requestNotificationPermission() {
  if (!("Notification" in window)) return false;
  
  if (Notification.permission === "granted") return true;
  
  const permission = await Notification.requestPermission();
  return permission === "granted";
}

export function updateLastInteraction() {
  localStorage.setItem(INTERACTION_KEY, Date.now().toString());
  localStorage.removeItem(NOTIFICATION_SENT_KEY); // Reset flag so it can notify again after 12h
}

export function checkFollowUp() {
  const lastInteraction = localStorage.getItem(INTERACTION_KEY);
  const alreadySent = localStorage.getItem(NOTIFICATION_SENT_KEY);
  
  if (!lastInteraction || alreadySent === 'true') return;

  const timePassed = Date.now() - parseInt(lastInteraction);

  if (timePassed >= TWELVE_HOURS_MS) {
    triggerFollowUpNotification();
  }
}

function triggerFollowUpNotification() {
  if (Notification.permission !== "granted") return;

  const missionsRaw = localStorage.getItem('mira_missions');
  let pendingTaskName = "أهدافك اليومية";

  if (missionsRaw) {
    const missions: Mission[] = JSON.parse(missionsRaw);
    const pending = missions.find(m => !m.completed);
    if (pending) {
      pendingTaskName = pending.title;
    }
  }

  const title = "يا Boss، إحنا بقالنا ١٢ ساعة متكلمناش";
  const body = `كنت ناوي النهاردة تحل موضوع [${pendingTaskName}]. هل قدرت تاخد فيها خطوة؟ ولو مأخدتش، إيه العقبة اللي وقفت قدامك عشان نفككها سوا؟`;

  new Notification(title, {
    body: body,
    icon: '/favicon.ico', // Adjust path if needed
    dir: 'rtl'
  });

  localStorage.setItem(NOTIFICATION_SENT_KEY, 'true');
}
