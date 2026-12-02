import {
  ActionPlanTask,
  AssessmentResult,
  CareerGuidanceData,
  EducationLevel,
  NavSection,
  SkillLevel,
  WhatIfResult,
} from '../types/career';

const REQUEST_TIMEOUT_MS = 95000;

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message =
        typeof (data as { error?: unknown }).error === 'string'
          ? (data as { error: string }).error
          : `Request failed with status ${res.status}`;
      throw new Error(message);
    }
    return data as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('The request took too long to respond. Please try again.');
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function analyzeInterestAssessment(params: {
  educationLevel: EducationLevel;
  academicBackground: string;
  answers: Array<{ question: string; answer: string }>;
}): Promise<AssessmentResult> {
  const data = await postJson<AssessmentResult>('/api/career/assess', params);
  if (!Array.isArray(data.careerDirections) || data.careerDirections.length === 0) {
    throw new Error('No career recommendations were returned. Please try again.');
  }
  return data;
}

export function fetchCareerGuidance(params: {
  educationLevel: EducationLevel;
  academicBackground: string;
  careerTitle: string;
  selectedStream: string | null;
  identifiedInterests: string[];
}): Promise<CareerGuidanceData> {
  return postJson<CareerGuidanceData>('/api/career/guidance', params);
}

export async function runWhatIfSimulation(params: {
  educationLevel: EducationLevel | null;
  academicBackground: string;
  currentCareer: string | null;
  selectedStream: string | null;
  scenario: string;
}): Promise<WhatIfResult> {
  const data = await postJson<WhatIfResult>('/api/career/what-if', params);
  if (!data || !data.realisticImpact || !Array.isArray(data.viableAlternatives)) {
    throw new Error('Incomplete simulation result returned. Please try again.');
  }
  return data;
}

export async function generateActionPlan(params: {
  educationLevel: EducationLevel | null;
  academicBackground: string;
  careerTitle: string;
  selectedStream: string | null;
  identifiedInterests: string[];
  skillLevel: SkillLevel;
  dailyMinutes: number;
  existingExperience: string;
}): Promise<ActionPlanTask[]> {
  const data = await postJson<{ tasks: ActionPlanTask[] }>('/api/career/action-plan', params);
  if (!Array.isArray(data.tasks) || data.tasks.length === 0) {
    throw new Error('Could not generate tasks for the 7-day plan. Please try again.');
  }
  return data.tasks;
}

export async function sendAssistantMessage(params: {
  messages: Array<{ role: 'user' | 'model'; text: string }>;
  context: {
    educationLevel: EducationLevel | null;
    academicBackground: string;
    selectedStream: string | null;
    selectedCareer: string | null;
    identifiedInterests: string[];
  };
}): Promise<{
  reply: string;
  suggestedSections: Array<{ section: NavSection; label: string }>;
  officialLinks: Array<{ label: string; url: string }>;
  followUpPrompts: string[];
}> {
  const data = await postJson<{
    reply: string;
    suggestedSections: Array<{ section: NavSection; label: string }>;
    officialLinks: Array<{ label: string; url: string }>;
    followUpPrompts: string[];
  }>('/api/career/chat', params);
  if (!data || typeof data.reply !== 'string' || !data.reply.trim()) {
    throw new Error('The assistant did not return a response. Please try again.');
  }
  return data;
}
