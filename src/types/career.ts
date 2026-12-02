export type EducationLevel =
  | 'class10'
  | 'class11_12'
  | 'college'
  | 'graduate'
  | 'professional';

export type NavSection =
  | 'dashboard'
  | 'assessment'
  | 'explorer'
  | 'guidance'
  | 'what-if'
  | 'action-plan'
  | 'assistant';

export type StreamId = 'MPC' | 'BiPC' | 'CEC' | 'MEC' | 'Humanities' | 'Design';

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

export interface AssessmentAnswer {
  questionId: string;
  question: string;
  answer: string;
}

export interface RecommendedStream {
  streamId: string;
  name: string;
  reason: string;
}

export interface CareerDirection {
  title: string;
  matchTier: 'Strong Match' | 'Worth Exploring';
  shortTagline: string;
  whyItSuitsYou: string;
  typicalStream: string;
  suitableCourses: string[];
  qualifications: string;
  essentialSkills: string[];
  beyondBtechNote: string;
}

export interface AssessmentResult {
  identifiedInterests: string[];
  recommendedStreams: RecommendedStream[];
  careerDirections: CareerDirection[];
  clarityNote: string;
}

export interface CourseOption {
  name: string;
  level: string;
  duration: string;
  note: string;
}

export interface EntranceExam {
  name: string;
  examLevel: 'Undergraduate' | 'Postgraduate' | 'Professional' | 'Optional / Merit-Based';
  purpose: string;
  officialUrl: string;
  verificationNote: string;
}

export interface LearningResource {
  title: string;
  type: string;
  url: string;
}

export interface ProjectIdea {
  title: string;
  description: string;
}

export interface PathwayComparisonItem {
  pathwayName: string;
  routeType: string;
  qualificationNeeded: string;
  keyCoursesOrExams: string;
  timeHorizon: string;
  bestFor: string;
  officialUrl: string;
}

export interface DecisionSummaryData {
  whyItSuits: string;
  keyMilestone: string;
  immediateNextStep: string;
  verificationReminder: string;
}

export interface CareerGuidanceData {
  careerTitle: string;
  educationStageLabel: string;
  stageSummary: string;
  requiredQualifications: string[];
  postgradRequirementNote: string;
  portfolioRequirementNote: string;
  suitableCourses: CourseOption[];
  entranceExams: EntranceExam[];
  essentialSkills: string[];
  learningResources: LearningResource[];
  projectIdeas: ProjectIdea[];
  pathwayComparison: PathwayComparisonItem[];
  studyAbroadSummary: {
    isRelevant: boolean;
    overview: string;
    countries: string[];
    typicalExams: string;
    officialLinks: Array<{ label: string; url: string }>;
  };
  decisionSummary: DecisionSummaryData;
}

export interface WhatIfAlternative {
  title: string;
  routeHorizon: string;
  streamOrDegree: string;
  qualificationsAndPrerequisites: string;
  skillsAndPracticalSteps: string;
  advantages: string;
  challengesAndDisadvantages: string;
  actionableNextStep: string;
  // Backward compatibility aliases
  entryRequirement?: string;
  whyItWorks?: string;
}

export interface WhatIfResult {
  scenarioTitle: string;
  realisticImpact: string;
  viableAlternatives: WhatIfAlternative[];
  actionableNextSteps: string[];
  verificationNote: string;
}

export interface ActionPlanTask {
  dayNumber: number;
  title: string;
  whatToLearn: string;
  activity: string;
  resourceTitle: string;
  resourceUrl: string;
  estimatedMinutes: number;
  deliverable: string;
  completed: boolean;
  // Backward compatibility aliases
  description?: string;
  outcome?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  suggestedSections?: Array<{ section: NavSection; label: string }>;
  officialLinks?: Array<{ label: string; url: string }>;
  followUpPrompts?: string[];
  createdAt: number;
}

export interface CareerProfile {
  educationLevel: EducationLevel | null;
  academicBackground: string;
  assessmentAnswers: Record<string, string>;
  assessmentResult: AssessmentResult | null;
  identifiedInterests: string[];
  selectedStream: StreamId | null;
  selectedCareer: string | null;
  isDreamCareerDirect: boolean;
  careerGuidance: CareerGuidanceData | null;
  whatIfHistory: WhatIfResult[];
  actionPlan: ActionPlanTask[];
  actionPlanCareer: string | null;
  actionPlanSkillLevel: SkillLevel;
  actionPlanDailyMinutes: number;
  actionPlanExperience: string;
  chatMessages: ChatMessage[];
}
