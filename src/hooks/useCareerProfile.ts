import { useState, useEffect, useCallback } from 'react';
import {
  ActionPlanTask,
  AssessmentResult,
  CareerGuidanceData,
  CareerProfile,
  ChatMessage,
  EducationLevel,
  SkillLevel,
  StreamId,
  WhatIfResult,
} from '../types/career';

const STORAGE_KEY = 'careeros_profile_v1';

const DEFAULT_PROFILE: CareerProfile = {
  educationLevel: null,
  academicBackground: '',
  assessmentAnswers: {},
  assessmentResult: null,
  identifiedInterests: [],
  selectedStream: null,
  selectedCareer: null,
  isDreamCareerDirect: false,
  careerGuidance: null,
  whatIfHistory: [],
  actionPlan: [],
  actionPlanCareer: null,
  actionPlanSkillLevel: 'beginner',
  actionPlanDailyMinutes: 45,
  actionPlanExperience: '',
  chatMessages: [],
};

function sanitizeAssessmentResult(raw: unknown): AssessmentResult | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<AssessmentResult>;
  if (!Array.isArray(r.careerDirections) || r.careerDirections.length === 0) return null;
  return {
    identifiedInterests: Array.isArray(r.identifiedInterests) ? r.identifiedInterests.map(String) : [],
    recommendedStreams: Array.isArray(r.recommendedStreams) ? r.recommendedStreams : [],
    careerDirections: r.careerDirections.slice(0, 3).map((d) => ({
      title: String(d?.title || 'Career Direction'),
      matchTier: d?.matchTier === 'Worth Exploring' ? 'Worth Exploring' : 'Strong Match',
      shortTagline: String(d?.shortTagline || ''),
      whyItSuitsYou: String(d?.whyItSuitsYou || ''),
      typicalStream: String(d?.typicalStream || ''),
      suitableCourses: Array.isArray(d?.suitableCourses) ? d.suitableCourses.map(String) : [],
      qualifications: typeof d?.qualifications === 'string' ? d.qualifications : '',
      essentialSkills: Array.isArray(d?.essentialSkills) ? d.essentialSkills.map(String) : [],
      beyondBtechNote: String(d?.beyondBtechNote || ''),
    })),
    clarityNote: typeof r.clarityNote === 'string' ? r.clarityNote : '',
  };
}

function sanitizeWhatIfHistory(raw: unknown): WhatIfResult[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is WhatIfResult => {
    if (!item || typeof item !== 'object') return false;
    const obj = item as Partial<WhatIfResult>;
    return (
      typeof obj.scenarioTitle === 'string' &&
      typeof obj.realisticImpact === 'string' &&
      Array.isArray(obj.viableAlternatives)
    );
  });
}

function sanitizeActionPlan(raw: unknown): ActionPlanTask[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is ActionPlanTask => {
      if (!item || typeof item !== 'object') return false;
      const obj = item as Partial<ActionPlanTask>;
      return typeof obj.dayNumber === 'number' && typeof obj.title === 'string';
    })
    .map((t) => ({
      dayNumber: t.dayNumber,
      title: t.title,
      whatToLearn: t.whatToLearn || t.description || '',
      activity: t.activity || t.description || '',
      resourceTitle: t.resourceTitle || '',
      resourceUrl: t.resourceUrl || '',
      estimatedMinutes: Number(t.estimatedMinutes) || 30,
      deliverable: t.deliverable || t.outcome || '',
      completed: Boolean(t.completed),
      description: t.description,
      outcome: t.outcome,
    }));
}

function sanitizeChatMessages(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is ChatMessage => {
    if (!item || typeof item !== 'object') return false;
    const obj = item as Partial<ChatMessage>;
    return (
      (obj.role === 'user' || obj.role === 'model') &&
      typeof obj.text === 'string' &&
      obj.text.trim().length > 0
    );
  });
}

function loadInitialProfile(): CareerProfile {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<CareerProfile>;
    return {
      ...DEFAULT_PROFILE,
      educationLevel: parsed.educationLevel ?? null,
      academicBackground:
        typeof parsed.academicBackground === 'string' ? parsed.academicBackground : '',
      assessmentAnswers:
        parsed.assessmentAnswers && typeof parsed.assessmentAnswers === 'object'
          ? parsed.assessmentAnswers
          : {},
      assessmentResult: sanitizeAssessmentResult(parsed.assessmentResult),
      identifiedInterests: Array.isArray(parsed.identifiedInterests)
        ? parsed.identifiedInterests.map(String)
        : [],
      selectedStream: parsed.selectedStream ?? null,
      selectedCareer: typeof parsed.selectedCareer === 'string' ? parsed.selectedCareer : null,
      isDreamCareerDirect: Boolean(parsed.isDreamCareerDirect),
      careerGuidance:
        parsed.careerGuidance &&
        typeof parsed.careerGuidance === 'object' &&
        typeof (parsed.careerGuidance as CareerGuidanceData).stageSummary === 'string'
          ? (parsed.careerGuidance as CareerGuidanceData)
          : null,
      whatIfHistory: sanitizeWhatIfHistory(parsed.whatIfHistory),
      actionPlan: sanitizeActionPlan(parsed.actionPlan),
      actionPlanCareer:
        typeof parsed.actionPlanCareer === 'string' ? parsed.actionPlanCareer : null,
      actionPlanSkillLevel:
        parsed.actionPlanSkillLevel === 'intermediate' ||
        parsed.actionPlanSkillLevel === 'advanced'
          ? parsed.actionPlanSkillLevel
          : 'beginner',
      actionPlanDailyMinutes:
        typeof parsed.actionPlanDailyMinutes === 'number' && parsed.actionPlanDailyMinutes > 0
          ? parsed.actionPlanDailyMinutes
          : 45,
      actionPlanExperience:
        typeof parsed.actionPlanExperience === 'string' ? parsed.actionPlanExperience : '',
      chatMessages: sanitizeChatMessages(parsed.chatMessages),
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function useCareerProfile() {
  const [profile, setProfile] = useState<CareerProfile>(loadInitialProfile);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [profile]);

  const setEducationLevel = useCallback((level: EducationLevel) => {
    setProfile((prev) => ({
      ...prev,
      educationLevel: level,
      careerGuidance: prev.educationLevel === level ? prev.careerGuidance : null,
    }));
  }, []);

  const setAcademicBackground = useCallback((background: string) => {
    setProfile((prev) => ({
      ...prev,
      academicBackground: background,
    }));
  }, []);

  const setAssessmentAnswer = useCallback((questionId: string, answer: string) => {
    setProfile((prev) => ({
      ...prev,
      assessmentAnswers: {
        ...prev.assessmentAnswers,
        [questionId]: answer,
      },
    }));
  }, []);

  const setAssessmentResult = useCallback((result: AssessmentResult) => {
    const firstStream = result.recommendedStreams?.[0]?.streamId as StreamId | undefined;
    setProfile((prev) => ({
      ...prev,
      assessmentResult: result,
      identifiedInterests: result.identifiedInterests || [],
      selectedStream: prev.selectedStream || firstStream || null,
    }));
  }, []);

  const setSelectedStream = useCallback((stream: StreamId) => {
    setProfile((prev) => ({
      ...prev,
      selectedStream: stream,
    }));
  }, []);

  const selectCareer = useCallback((careerTitle: string, isDreamDirect = false) => {
    const cleanTitle = careerTitle.trim();
    if (!cleanTitle) return;
    setProfile((prev) => ({
      ...prev,
      selectedCareer: cleanTitle,
      isDreamCareerDirect: isDreamDirect,
      careerGuidance:
        prev.selectedCareer?.toLowerCase() === cleanTitle.toLowerCase()
          ? prev.careerGuidance
          : null,
    }));
  }, []);

  const setCareerGuidance = useCallback((guidance: CareerGuidanceData) => {
    setProfile((prev) => ({
      ...prev,
      careerGuidance: guidance,
    }));
  }, []);

  const addWhatIfResult = useCallback((result: WhatIfResult) => {
    setProfile((prev) => ({
      ...prev,
      whatIfHistory: [result, ...prev.whatIfHistory].slice(0, 6),
    }));
  }, []);

  const setActionPlan = useCallback((tasks: ActionPlanTask[], careerTitle: string) => {
    setProfile((prev) => ({
      ...prev,
      actionPlan: tasks,
      actionPlanCareer: careerTitle,
    }));
  }, []);

  const setActionPlanPreferences = useCallback(
    (prefs: {
      skillLevel?: SkillLevel;
      dailyMinutes?: number;
      experience?: string;
    }) => {
      setProfile((prev) => ({
        ...prev,
        actionPlanSkillLevel: prefs.skillLevel ?? prev.actionPlanSkillLevel,
        actionPlanDailyMinutes: prefs.dailyMinutes ?? prev.actionPlanDailyMinutes,
        actionPlanExperience:
          prefs.experience !== undefined ? prefs.experience : prev.actionPlanExperience,
      }));
    },
    [],
  );

  const toggleActionTask = useCallback((dayNumber: number) => {
    setProfile((prev) => ({
      ...prev,
      actionPlan: prev.actionPlan.map((task) =>
        task.dayNumber === dayNumber ? { ...task, completed: !task.completed } : task,
      ),
    }));
  }, []);

  const setChatMessages = useCallback(
    (updater: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => {
      setProfile((prev) => ({
        ...prev,
        chatMessages: typeof updater === 'function' ? updater(prev.chatMessages) : updater,
      }));
    },
    [],
  );

  const resetProfile = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return {
    profile,
    setEducationLevel,
    setAcademicBackground,
    setAssessmentAnswer,
    setAssessmentResult,
    setSelectedStream,
    selectCareer,
    setCareerGuidance,
    addWhatIfResult,
    setActionPlan,
    setActionPlanPreferences,
    toggleActionTask,
    setChatMessages,
    resetProfile,
  };
}
