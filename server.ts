import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';

const EDUCATION_LABELS: Record<string, string> = {
  class10: 'Class 10 student (choosing higher-secondary stream MPC / BiPC / CEC / Humanities)',
  class11_12:
    'Class 11 or 12 student (exploring undergraduate degrees, entrance exams, and alternatives beyond B.Tech)',
  college:
    'College student (undergraduate planning skills, beginner projects, internships, and entry-level career paths)',
  graduate:
    'Graduate (deciding between employment, skill/portfolio routes, or postgraduate studies where genuinely needed)',
  professional:
    'Working professional (considering a realistic career transition or structured upskilling pathway)',
};

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getThinkingConfig(model: string): { thinkingLevel: ThinkingLevel } {
  return {
    thinkingLevel: model === FALLBACK_MODEL ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
  };
}

let primaryQuotaBypassUntil = 0;

function isQuotaOrRateError(err: unknown): boolean {
  const status = (err as { status?: number })?.status;
  const msg = err instanceof Error ? err.message : String(err);
  return status === 429 || msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED');
}

function isUnavailableError(err: unknown): boolean {
  const status = (err as { status?: number })?.status;
  const msg = err instanceof Error ? err.message : String(err);
  return status === 503 || status === 500 || msg.includes('UNAVAILABLE') || msg.includes('503');
}

function isDailyQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes('PerDay') || msg.includes('per day') || msg.includes('limit: 20');
}

async function withModelFallback<T>(runForModel: (model: string) => Promise<T>): Promise<T> {
  const useFallbackFirst = Date.now() < primaryQuotaBypassUntil;
  const firstModel = useFallbackFirst ? FALLBACK_MODEL : PRIMARY_MODEL;
  const secondModel = useFallbackFirst ? PRIMARY_MODEL : FALLBACK_MODEL;

  try {
    return await runForModel(firstModel);
  } catch (err) {
    if (firstModel === PRIMARY_MODEL && isQuotaOrRateError(err)) {
      if (isDailyQuotaError(err)) {
        primaryQuotaBypassUntil = Date.now() + 10 * 60 * 1000;
      }
      console.warn(`[CareerOS] ${PRIMARY_MODEL} rate/quota limited, switching to ${FALLBACK_MODEL}`);
      try {
        return await runForModel(FALLBACK_MODEL);
      } catch (fallbackErr) {
        if (isQuotaOrRateError(fallbackErr) && !isDailyQuotaError(fallbackErr)) {
          await new Promise((r) => setTimeout(r, 1800));
          return await runForModel(FALLBACK_MODEL);
        }
        throw fallbackErr;
      }
    }
    if (firstModel === FALLBACK_MODEL && isQuotaOrRateError(err) && !isDailyQuotaError(err)) {
      await new Promise((r) => setTimeout(r, 1800));
      return await runForModel(FALLBACK_MODEL);
    }
    if (isUnavailableError(err)) {
      console.warn(`[CareerOS] ${firstModel} temporarily unavailable, trying ${secondModel}`);
      try {
        return await runForModel(secondModel);
      } catch (secondErr) {
        if (isUnavailableError(secondErr)) {
          await new Promise((r) => setTimeout(r, 700));
          return await runForModel(FALLBACK_MODEL);
        }
        throw secondErr;
      }
    }
    throw err;
  }
}

function parseJsonResponse<T>(rawText: string | undefined, contextLabel: string): T {
  let cleaned = (rawText ?? '').trim();
  if (!cleaned) {
    throw new Error(
      `The AI service returned an empty response for ${contextLabel}. Please try again.`,
    );
  }
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new Error(`Could not parse structured response for ${contextLabel}. Please try again.`);
  }
}

function handleApiError(res: Response, err: unknown, fallbackMessage: string) {
  console.error('[CareerOS API Error]', err);
  let message = err instanceof Error ? err.message : fallbackMessage;

  if (message.startsWith('{')) {
    try {
      const parsed = JSON.parse(message) as { error?: { message?: string; code?: number } };
      if (parsed?.error?.message) {
        message = parsed.error.message;
      }
    } catch {
      // Keep original message
    }
  }

  if (isQuotaOrRateError(err)) {
    message =
      'AI request quota has been reached for the current API key. Please try again shortly or check your API key quota in Settings > Secrets.';
  }

  const rawStatus = (err as { status?: number })?.status;
  const status =
    rawStatus && Number(rawStatus) >= 400
      ? Number(rawStatus)
      : message.includes('GEMINI_API_KEY')
        ? 503
        : 500;
  res.status(status).json({ error: message || fallbackMessage });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // 1. Interest Assessment Analysis (Holistic multi-answer synthesis, Max 3 Career Directions)
  app.post('/api/career/assess', async (req: Request, res: Response) => {
    try {
      const { educationLevel, academicBackground, answers } = req.body as {
        educationLevel?: string;
        academicBackground?: string;
        answers?: Array<{ question: string; answer: string }>;
      };

      if (!educationLevel || !EDUCATION_LABELS[educationLevel]) {
        return res.status(400).json({ error: 'Please select a valid education level.' });
      }
      if (!Array.isArray(answers) || answers.length < 3) {
        return res.status(400).json({ error: 'Please answer at least 3 assessment questions.' });
      }

      const ai = getAiClient();
      const stageDesc = EDUCATION_LABELS[educationLevel];
      const formattedAnswers = answers
        .map((a, idx) => `${idx + 1}. ${a.question}\nAnswer: ${a.answer}`)
        .join('\n\n');

      const response = await withModelFallback((model) =>
        ai.models.generateContent({
          model,
          contents: `Education Stage: ${stageDesc}
Academic Background / Current Stream or Degree: ${academicBackground?.trim() || 'Not specified'}

Complete Interest Assessment Responses (${answers.length} questions):
${formattedAnswers}`,
          config: {
            thinkingConfig: getThinkingConfig(model),
            systemInstruction: `You are CareerOS, a senior career guidance specialist and education researcher.
Analyze ALL of the user's assessment responses together—never anchor on just a single answer. Weigh their curiosity, preferred work style, subject comfort, desired real-world impact, exam vs portfolio preference, natural strengths, career openness, education stage, and academic background together.

Strict Rules:
1. Identify 3 to 4 clear interest & strength themes in plain language. NEVER invent numerical aptitude scores or percentages.
2. Recommend 1 to 3 relevant educational streams (choose streamId from: MPC, BiPC, CEC, MEC, Humanities, Design) explaining why each fits their complete profile. For college/graduate/professional users, explain which academic background or bridge aligns best.
3. Recommend AT MOST 3 career directions (never more than 3). Make them genuinely distinct and tailored to the combination of ALL answers—avoid generic defaults.
4. Distinguish clearly between:
   - "Strong Match": aligns closely across interests, strengths, and preferences (usually 1–2 directions).
   - "Worth Exploring": an adjacent or non-traditional direction worth considering (e.g., Data Science via B.Sc, Product/UX Design, Economics, Healthcare Management, Integrated IPM/Management, Law).
5. For each career direction, explicitly provide:
   - whyItSuitsYou: reference specific patterns across their multiple answers.
   - suitableCourses: 2 to 3 accurate, stage-relevant courses/degrees (do not mark PG as compulsory unless genuinely required, e.g. specialist medicine/clinical psychology).
   - qualifications: concise summary of formal qualification path from their current stage.
   - essentialSkills: 3 to 4 practical skills needed.
   - beyondBtechNote: clear alternative route outside conventional stereotypes.
6. Never fabricate universities, scores, or guaranteed job outcomes.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                identifiedInterests: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '3 to 4 concise interest and strength themes synthesized from all answers.',
                },
                recommendedStreams: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      streamId: { type: Type.STRING },
                      name: { type: Type.STRING },
                      reason: { type: Type.STRING },
                    },
                    required: ['streamId', 'name', 'reason'],
                  },
                },
                careerDirections: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      matchTier: { type: Type.STRING, enum: ['Strong Match', 'Worth Exploring'] },
                      shortTagline: { type: Type.STRING },
                      whyItSuitsYou: { type: Type.STRING },
                      typicalStream: { type: Type.STRING },
                      suitableCourses: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      qualifications: { type: Type.STRING },
                      essentialSkills: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      beyondBtechNote: { type: Type.STRING },
                    },
                    required: [
                      'title',
                      'matchTier',
                      'shortTagline',
                      'whyItSuitsYou',
                      'typicalStream',
                      'suitableCourses',
                      'qualifications',
                      'essentialSkills',
                      'beyondBtechNote',
                    ],
                  },
                },
                clarityNote: { type: Type.STRING },
              },
              required: [
                'identifiedInterests',
                'recommendedStreams',
                'careerDirections',
                'clarityNote',
              ],
            },
          },
        }),
      );

      const parsed = parseJsonResponse<{
        identifiedInterests?: unknown[];
        recommendedStreams?: unknown[];
        careerDirections?: Array<Record<string, unknown>>;
        clarityNote?: string;
      }>(response.text, 'interest assessment');

      const rawDirections = Array.isArray(parsed.careerDirections)
        ? parsed.careerDirections.slice(0, 3)
        : [];
      if (rawDirections.length === 0) {
        throw new Error(
          'Could not generate career recommendations from your answers. Please try again.',
        );
      }

      const careerDirections = rawDirections.map((d) => ({
        title: String(d.title || 'Career Direction'),
        matchTier: d.matchTier === 'Worth Exploring' ? 'Worth Exploring' : 'Strong Match',
        shortTagline: String(d.shortTagline || ''),
        whyItSuitsYou: String(d.whyItSuitsYou || ''),
        typicalStream: String(d.typicalStream || ''),
        suitableCourses: Array.isArray(d.suitableCourses) ? d.suitableCourses.map(String) : [],
        qualifications: String(d.qualifications || ''),
        essentialSkills: Array.isArray(d.essentialSkills) ? d.essentialSkills.map(String) : [],
        beyondBtechNote: String(d.beyondBtechNote || ''),
      }));

      res.json({
        identifiedInterests: Array.isArray(parsed.identifiedInterests)
          ? parsed.identifiedInterests.map(String)
          : [],
        recommendedStreams: Array.isArray(parsed.recommendedStreams)
          ? parsed.recommendedStreams.slice(0, 3)
          : [],
        careerDirections,
        clarityNote:
          typeof parsed.clarityNote === 'string' && parsed.clarityNote.trim()
            ? parsed.clarityNote
            : 'These directions reflect patterns across all your answers and are starting points to explore.',
      });
    } catch (err) {
      handleApiError(res, err, 'Failed to analyze interest assessment.');
    }
  });

  // 2. Personalised Career Guidance + Pathway Comparison + Decision Summary
  app.post('/api/career/guidance', async (req: Request, res: Response) => {
    try {
      const {
        educationLevel,
        academicBackground,
        careerTitle,
        selectedStream,
        identifiedInterests,
      } = req.body as {
        educationLevel?: string;
        academicBackground?: string;
        careerTitle?: string;
        selectedStream?: string | null;
        identifiedInterests?: string[];
      };

      if (!educationLevel || !EDUCATION_LABELS[educationLevel]) {
        return res.status(400).json({ error: 'Please select an education level.' });
      }
      if (!careerTitle || !careerTitle.trim()) {
        return res.status(400).json({ error: 'Please provide a target career.' });
      }

      const ai = getAiClient();
      const stageDesc = EDUCATION_LABELS[educationLevel];
      const interestsText =
        Array.isArray(identifiedInterests) && identifiedInterests.length > 0
          ? identifiedInterests.join(', ')
          : 'Not specified (direct dream career selection)';

      const response = await withModelFallback((model) =>
        ai.models.generateContent({
          model,
          contents: `User Education Stage: ${stageDesc}
Academic Background: ${academicBackground?.trim() || 'Not specified'}
Selected Career Goal: ${careerTitle.trim()}
Current/Preferred Stream: ${selectedStream || 'Not specified'}
Identified Interests: ${interestsText}`,
          config: {
            thinkingConfig: getThinkingConfig(model),
            systemInstruction: `You are CareerOS, a senior education researcher and career guidance specialist.
Generate concise, accurate, stage-adapted guidance for the user's selected career.

CRITICAL EDUCATIONAL ACCURACY RULES:
1. Clearly separate:
   - Formal qualifications (requiredQualifications)
   - Practical skills (essentialSkills)
   - Portfolio & project expectations (portfolioRequirementNote + projectIdeas — state honestly whether a portfolio is essential, helpful, or not applicable).
2. Entrance Examinations Accuracy:
   - Recommend entrance exams ONLY when relevant to the user's current education stage and pathway!
   - NEVER confuse Undergraduate (UG) and Postgraduate (PG) entrance exams:
     * Design example: UCEED is for Undergraduate (B.Des) admissions; CEED is for Postgraduate (M.Des) admissions.
     * Engineering/Science: JEE Main, BITSAT, CUET UG, NATA, IISER IAT are UG; GATE, CUET PG are PG.
     * Management: IPMAT / NPAT / CUET UG are UG (BBA/BMS/IPM); CAT / XAT are PG (MBA).
     * Law: CLAT / AILET 5-year are UG after Class 12; 3-year LLB / CLAT PG are post-graduation.
   - Label each exam's examLevel strictly from: "Undergraduate", "Postgraduate", "Professional", or "Optional / Merit-Based".
   - If the user is a College Student or Working Professional aiming for a skill/portfolio role (like UX/Product Design, Software Engineering, Data Analytics), do NOT recommend Class 12 UG exams like UCEED/JEE/CUET UG as their next exam, and do NOT claim CEED/M.Des/M.Tech/MBA is compulsory when entry via skills + portfolio works!
3. Postgraduate Requirement Accuracy (postgradRequirementNote):
   - Explicitly clarify whether a Master's / PG degree is compulsory (e.g., Clinical Psychology, Academic Research, Specialist Medicine) or OPTIONAL (e.g., Software Engineering, Product/UX Design, Digital Marketing, Data Analytics).
4. Stage Adaptation:
   - class10: focus on Class 11–12 stream options and foundational habits.
   - class11_12: focus on UG degrees, UG entrance exams, and non-B.Tech alternatives.
   - college: focus on skills, beginner-to-real projects, internships, and clarifying whether PG is optional.
   - graduate: focus on direct entry/skill-bridge routes vs PG only if genuinely beneficial.
   - professional: focus on practical transition routes building on existing experience without unnecessary degree restarts.
5. Pathway Comparison (2–3 routes max) & Official Links:
   - Only use real, verified official domain URLs (e.g., https://jeemain.nta.nic.in, https://neet.nta.nic.in, https://cuet.nta.nic.in, https://www.uceed.iitb.ac.in, https://www.ceed.iitb.ac.in, https://admissions.nid.edu, https://consortiumofnlus.ac.in, https://www.icai.org, https://iimcat.ac.in, https://upsc.gov.in, https://nptel.ac.in, https://swayam.gov.in, https://www.khanacademy.org, https://www.study-in-germany.de, https://study-uk.britishcouncil.org, https://educationusa.state.gov, https://www.ugc.gov.in). Never invent universities, durations, or fake URLs. Remind users to verify current eligibility on official portals.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                careerTitle: { type: Type.STRING },
                educationStageLabel: { type: Type.STRING },
                stageSummary: { type: Type.STRING },
                requiredQualifications: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                postgradRequirementNote: { type: Type.STRING },
                portfolioRequirementNote: { type: Type.STRING },
                suitableCourses: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      level: { type: Type.STRING },
                      duration: { type: Type.STRING },
                      note: { type: Type.STRING },
                    },
                    required: ['name', 'level', 'duration', 'note'],
                  },
                },
                entranceExams: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      examLevel: {
                        type: Type.STRING,
                        enum: [
                          'Undergraduate',
                          'Postgraduate',
                          'Professional',
                          'Optional / Merit-Based',
                        ],
                      },
                      purpose: { type: Type.STRING },
                      officialUrl: { type: Type.STRING },
                      verificationNote: { type: Type.STRING },
                    },
                    required: ['name', 'examLevel', 'purpose', 'officialUrl', 'verificationNote'],
                  },
                },
                essentialSkills: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                learningResources: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      type: { type: Type.STRING },
                      url: { type: Type.STRING },
                    },
                    required: ['title', 'type', 'url'],
                  },
                },
                projectIdeas: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                    },
                    required: ['title', 'description'],
                  },
                },
                pathwayComparison: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      pathwayName: { type: Type.STRING },
                      routeType: { type: Type.STRING },
                      qualificationNeeded: { type: Type.STRING },
                      keyCoursesOrExams: { type: Type.STRING },
                      timeHorizon: { type: Type.STRING },
                      bestFor: { type: Type.STRING },
                      officialUrl: { type: Type.STRING },
                    },
                    required: [
                      'pathwayName',
                      'routeType',
                      'qualificationNeeded',
                      'keyCoursesOrExams',
                      'timeHorizon',
                      'bestFor',
                      'officialUrl',
                    ],
                  },
                },
                studyAbroadSummary: {
                  type: Type.OBJECT,
                  properties: {
                    isRelevant: { type: Type.BOOLEAN },
                    overview: { type: Type.STRING },
                    countries: { type: Type.ARRAY, items: { type: Type.STRING } },
                    typicalExams: { type: Type.STRING },
                    officialLinks: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          label: { type: Type.STRING },
                          url: { type: Type.STRING },
                        },
                        required: ['label', 'url'],
                      },
                    },
                  },
                  required: ['isRelevant', 'overview', 'countries', 'typicalExams', 'officialLinks'],
                },
                decisionSummary: {
                  type: Type.OBJECT,
                  properties: {
                    whyItSuits: { type: Type.STRING },
                    keyMilestone: { type: Type.STRING },
                    immediateNextStep: { type: Type.STRING },
                    verificationReminder: { type: Type.STRING },
                  },
                  required: [
                    'whyItSuits',
                    'keyMilestone',
                    'immediateNextStep',
                    'verificationReminder',
                  ],
                },
              },
              required: [
                'careerTitle',
                'educationStageLabel',
                'stageSummary',
                'requiredQualifications',
                'postgradRequirementNote',
                'portfolioRequirementNote',
                'suitableCourses',
                'entranceExams',
                'essentialSkills',
                'learningResources',
                'projectIdeas',
                'pathwayComparison',
                'studyAbroadSummary',
                'decisionSummary',
              ],
            },
          },
        }),
      );

      const parsed = parseJsonResponse<Record<string, unknown>>(response.text, 'career guidance');
      if (!parsed.stageSummary || !Array.isArray(parsed.suitableCourses)) {
        throw new Error('Incomplete guidance returned. Please try again.');
      }
      if (Array.isArray(parsed.pathwayComparison)) {
        parsed.pathwayComparison = parsed.pathwayComparison.slice(0, 3);
      }
      res.json(parsed);
    } catch (err) {
      handleApiError(res, err, 'Failed to generate career guidance.');
    }
  });

  // 3. What If? Career Simulator (Max 3 realistic alternatives with horizon, prerequisites, tradeoffs)
  app.post('/api/career/what-if', async (req: Request, res: Response) => {
    try {
      const { educationLevel, academicBackground, currentCareer, selectedStream, scenario } =
        req.body as {
          educationLevel?: string;
          academicBackground?: string;
          currentCareer?: string | null;
          selectedStream?: string | null;
          scenario?: string;
        };

      if (!scenario || !scenario.trim()) {
        return res.status(400).json({ error: 'Please enter or choose a What If scenario.' });
      }

      const ai = getAiClient();
      const stageDesc =
        educationLevel && EDUCATION_LABELS[educationLevel]
          ? EDUCATION_LABELS[educationLevel]
          : 'Student exploring career options';

      const response = await withModelFallback((model) =>
        ai.models.generateContent({
          model,
          contents: `User Education Stage: ${stageDesc}
Academic Background: ${academicBackground?.trim() || 'Not specified'}
Current Career Interest: ${currentCareer || 'Not selected yet'}
Preferred Stream: ${selectedStream || 'Not specified'}
What If Scenario: ${scenario.trim()}`,
          config: {
            thinkingConfig: getThinkingConfig(model),
            systemInstruction: `You are the CareerOS What If? Career Simulator.
Analyze what happens when a user's original plan hits an obstacle or changes.

STRICT RULES:
1. Understand the user's current education stage, academic background, and target career.
2. Recommend AT MOST 3 realistic alternative routes (never more than 3).
3. Do NOT automatically recommend an MBA or Master's degree unless it genuinely fits the scenario!
   - Example: If a B.Tech CSE student cannot get a Product Design internship, recommend practical, grounded routes such as:
     (a) Independent portfolio & case-study development (solving real usability problems),
     (b) Practical design experience via college projects, NGOs, or student clubs,
     (c) An adjacent entry route through UI design or frontend development.
4. For EACH alternative route, provide ALL of the following honestly:
   - routeHorizon: clearly state whether it is Short-Term (e.g. "Short-Term · 2–4 months") or Long-Term (e.g. "Long-Term · 2–3 years").
   - qualificationsAndPrerequisites: realistic eligibility or prerequisites.
   - skillsAndPracticalSteps: exact skills & practical actions required.
   - advantages: why this route works well.
   - challengesAndDisadvantages: honest drawbacks, effort required, or limitations (never claim guaranteed success!).
   - actionableNextStep: one immediate next step the user can take this week.
5. Remind users to verify official institutional requirements.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                scenarioTitle: { type: Type.STRING },
                realisticImpact: { type: Type.STRING },
                viableAlternatives: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      routeHorizon: { type: Type.STRING },
                      streamOrDegree: { type: Type.STRING },
                      qualificationsAndPrerequisites: { type: Type.STRING },
                      skillsAndPracticalSteps: { type: Type.STRING },
                      advantages: { type: Type.STRING },
                      challengesAndDisadvantages: { type: Type.STRING },
                      actionableNextStep: { type: Type.STRING },
                    },
                    required: [
                      'title',
                      'routeHorizon',
                      'streamOrDegree',
                      'qualificationsAndPrerequisites',
                      'skillsAndPracticalSteps',
                      'advantages',
                      'challengesAndDisadvantages',
                      'actionableNextStep',
                    ],
                  },
                },
                actionableNextSteps: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                verificationNote: { type: Type.STRING },
              },
              required: [
                'scenarioTitle',
                'realisticImpact',
                'viableAlternatives',
                'actionableNextSteps',
                'verificationNote',
              ],
            },
          },
        }),
      );

      const parsed = parseJsonResponse<{
        scenarioTitle?: string;
        realisticImpact?: string;
        viableAlternatives?: Array<Record<string, unknown>>;
        actionableNextSteps?: unknown[];
        verificationNote?: string;
      }>(response.text, 'What If simulator');

      const rawAlts = Array.isArray(parsed.viableAlternatives)
        ? parsed.viableAlternatives.slice(0, 3)
        : [];
      if (rawAlts.length === 0 || !parsed.realisticImpact) {
        throw new Error(
          'Could not generate realistic alternatives for this scenario. Please try again.',
        );
      }

      const viableAlternatives = rawAlts.map((alt) => ({
        title: String(alt.title || 'Alternative Route'),
        routeHorizon: String(alt.routeHorizon || 'Short-Term'),
        streamOrDegree: String(alt.streamOrDegree || ''),
        qualificationsAndPrerequisites: String(
          alt.qualificationsAndPrerequisites || alt.entryRequirement || '',
        ),
        skillsAndPracticalSteps: String(alt.skillsAndPracticalSteps || alt.whyItWorks || ''),
        advantages: String(alt.advantages || ''),
        challengesAndDisadvantages: String(alt.challengesAndDisadvantages || ''),
        actionableNextStep: String(alt.actionableNextStep || ''),
      }));

      res.json({
        scenarioTitle: parsed.scenarioTitle || scenario.trim(),
        realisticImpact: parsed.realisticImpact,
        viableAlternatives,
        actionableNextSteps: Array.isArray(parsed.actionableNextSteps)
          ? parsed.actionableNextSteps.map(String)
          : [],
        verificationNote:
          parsed.verificationNote ||
          'Verify eligibility and admission criteria on the official university or exam portal.',
      });
    } catch (err) {
      handleApiError(res, err, 'Failed to run What If simulation.');
    }
  });

  // 4. First 7 Days Action Plan (Pedagogical beginner-aware 7-day learning sequence)
  app.post('/api/career/action-plan', async (req: Request, res: Response) => {
    try {
      const {
        educationLevel,
        academicBackground,
        careerTitle,
        selectedStream,
        identifiedInterests,
        skillLevel,
        dailyMinutes,
        existingExperience,
      } = req.body as {
        educationLevel?: string;
        academicBackground?: string;
        careerTitle?: string;
        selectedStream?: string | null;
        identifiedInterests?: string[];
        skillLevel?: string;
        dailyMinutes?: number;
        existingExperience?: string;
      };

      if (!careerTitle || !careerTitle.trim()) {
        return res.status(400).json({ error: 'Please select a career first.' });
      }

      const ai = getAiClient();
      const stageDesc =
        educationLevel && EDUCATION_LABELS[educationLevel]
          ? EDUCATION_LABELS[educationLevel]
          : 'Student exploring career options';
      const resolvedSkill =
        skillLevel === 'intermediate' || skillLevel === 'advanced' ? skillLevel : 'beginner';
      const resolvedMinutes =
        typeof dailyMinutes === 'number' && dailyMinutes >= 15 && dailyMinutes <= 180
          ? dailyMinutes
          : 45;

      const response = await withModelFallback((model) =>
        ai.models.generateContent({
          model,
          contents: `User Education Stage: ${stageDesc}
Academic Background: ${academicBackground?.trim() || 'Not specified'}
Selected Career: ${careerTitle.trim()}
Preferred Stream: ${selectedStream || 'Not specified'}
Current Skill Level: ${resolvedSkill}
Existing Knowledge & Experience: ${existingExperience?.trim() || 'Starting from scratch'}
Available Daily Learning Time: ~${resolvedMinutes} minutes per day
Interests: ${
            Array.isArray(identifiedInterests) && identifiedInterests.length > 0
              ? identifiedInterests.join(', ')
              : 'General exploration'
          }`,
          config: {
            thinkingConfig: getThinkingConfig(model),
            systemInstruction: `You are CareerOS Learning Sequence Architect.
Create a realistic, motivating 7-day learning plan (exactly 7 tasks, Day 1 to Day 7) adapted strictly to the user's education stage, skill level (${resolvedSkill}), existing knowledge, and daily time budget (~${resolvedMinutes} min/day).

STRICT PEDAGOGICAL SEQUENCING RULES:
1. For BEGINNERS:
   - Day 1–2: Start with fundamental concepts and introduce core tools gently BEFORE assigning practical builds.
   - Day 3: Study/analyze real existing examples or beginner exercises.
   - Day 4–5: Learn foundational structure/methods and create ONE simple, achievable first beginner output.
   - Day 6: Test, review, or collect simple feedback on that beginner work.
   - Day 7: Improve the work and document the learning outcome.
   - NEVER assign portfolio building or resume/LinkedIn polishing before the user has built meaningful beginner work samples.
   - NEVER prioritize cold networking/outreach before the user has developed basic skills and work samples.
2. For INTERMEDIATE / ADVANCED users: build logically from their stated existing experience into a focused mini-project, critique, and iteration without repeating Day 1 basics they already know.
3. Every single day MUST fit within ~${resolvedMinutes} minutes (do not overwhelm a student!).
4. Every day MUST include:
   - dayNumber (1..7) and clear title
   - whatToLearn (simple explanation of the concept to learn)
   - activity (specific step-by-step activity to complete)
   - resourceTitle & resourceUrl (a real, reliable official or well-known free learning resource URL like https://www.nptel.ac.in, https://www.khanacademy.org, https://developer.mozilla.org, https://www.figma.com/resource-library/design-basics, https://www.kaggle.com/learn, https://swayam.gov.in, https://www.coursera.org, https://roadmap.sh)
   - estimatedMinutes (realistic number near ${resolvedMinutes})
   - deliverable (concrete, measurable output or deliverable the student finishes that day).`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      dayNumber: { type: Type.INTEGER },
                      title: { type: Type.STRING },
                      whatToLearn: { type: Type.STRING },
                      activity: { type: Type.STRING },
                      resourceTitle: { type: Type.STRING },
                      resourceUrl: { type: Type.STRING },
                      estimatedMinutes: { type: Type.INTEGER },
                      deliverable: { type: Type.STRING },
                    },
                    required: [
                      'dayNumber',
                      'title',
                      'whatToLearn',
                      'activity',
                      'resourceTitle',
                      'resourceUrl',
                      'estimatedMinutes',
                      'deliverable',
                    ],
                  },
                },
              },
              required: ['tasks'],
            },
          },
        }),
      );

      const parsed = parseJsonResponse<{ tasks?: unknown[] }>(response.text, '7-day action plan');
      const tasks = Array.isArray(parsed.tasks) ? parsed.tasks.slice(0, 7) : [];
      if (tasks.length === 0) {
        throw new Error('Could not generate your 7-day action plan. Please try again.');
      }
      res.json({
        tasks: tasks.map((t, idx) => {
          const item = (t ?? {}) as Record<string, unknown>;
          return {
            dayNumber: idx + 1,
            title: String(item.title || `Day ${idx + 1} Task`),
            whatToLearn: String(item.whatToLearn || ''),
            activity: String(item.activity || ''),
            resourceTitle: String(item.resourceTitle || 'Recommended Resource'),
            resourceUrl: String(item.resourceUrl || ''),
            estimatedMinutes: Number(item.estimatedMinutes) || resolvedMinutes,
            deliverable: String(item.deliverable || ''),
            completed: false,
          };
        }),
      });
    } catch (err) {
      handleApiError(res, err, 'Failed to generate 7-day action plan.');
    }
  });

  // 5. Career Doubt Assistant (Dedicated Page Chat)
  app.post('/api/career/chat', async (req: Request, res: Response) => {
    try {
      const { messages, context } = req.body as {
        messages?: Array<{ role: 'user' | 'model'; text: string }>;
        context?: {
          educationLevel?: string | null;
          academicBackground?: string;
          selectedStream?: string | null;
          selectedCareer?: string | null;
          identifiedInterests?: string[];
        };
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: 'Please enter a question.' });
      }

      const ai = getAiClient();
      const stageDesc =
        context?.educationLevel && EDUCATION_LABELS[context.educationLevel]
          ? EDUCATION_LABELS[context.educationLevel]
          : 'Not specified yet';

      const systemInstruction = `You are the CareerOS Career Doubt Assistant.
Current User Context:
- Education Stage: ${stageDesc}
- Academic Background: ${context?.academicBackground?.trim() || 'Not specified'}
- Preferred Stream: ${context?.selectedStream || 'Not selected'}
- Selected Career Direction: ${context?.selectedCareer || 'Not selected'}
- Identified Interests: ${
        context?.identifiedInterests?.length
          ? context.identifiedInterests.join(', ')
          : 'Not assessed yet'
      }

Strict Guidelines:
1. Answer ONLY questions related to education, streams (MPC, BiPC, CEC, Humanities, Design), courses, UG/PG distinction (e.g., UCEED UG vs CEED PG), entrance examinations, qualifications, study-abroad basics, and career pathways/transitions. Politely redirect unrelated requests.
2. Give direct, beginner-friendly, actionable answers. When using unfamiliar terms or acronyms (e.g. UCEED, CEED, IPM, Wireframing, Portfolio, ECTS), briefly explain them in plain language.
3. When answering learning or career-preparation questions, provide a logical sequence of steps.
4. NEVER invent statistics, cutoffs, exam dates, or guaranteed outcomes. Clearly state when rules or eligibility depend on current admission cycles and need verification on official portals.
5. Include 1–2 reliable official or learning links in officialLinks when relevant (only real official domains like https://jeemain.nta.nic.in, https://neet.nta.nic.in, https://cuet.nta.nic.in, https://www.uceed.iitb.ac.in, https://www.ceed.iitb.ac.in, https://admissions.nid.edu, https://consortiumofnlus.ac.in, https://www.icai.org, https://iimcat.ac.in, https://upsc.gov.in, https://nptel.ac.in, https://swayam.gov.in, https://www.study-in-germany.de, https://study-uk.britishcouncil.org, https://educationusa.state.gov). Return [] if none needed.
6. Suggest 1–2 relevant CareerOS sections from: "assessment" (Interest Assessment), "explorer" (Career Explorer), "guidance" (My Career Guidance), "what-if" (What If? Simulator), "action-plan" (First 7 Days Plan).
7. Provide 2 helpful short follow-up questions.`;

      const rawPrior = messages.slice(0, -1).filter((m) => Boolean(m?.text?.trim()));
      const alternatingHistory: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> =
        [];
      for (const m of rawPrior) {
        const role = m.role === 'model' ? 'model' : 'user';
        const last = alternatingHistory[alternatingHistory.length - 1];
        if (!last && role === 'model') continue;
        if (last && last.role === role) {
          last.parts[0].text += `\n${m.text}`;
        } else {
          alternatingHistory.push({ role, parts: [{ text: m.text }] });
        }
      }
      if (
        alternatingHistory.length > 0 &&
        alternatingHistory[alternatingHistory.length - 1].role === 'user'
      ) {
        alternatingHistory.pop();
      }

      const latestMessage = messages[messages.length - 1]?.text?.trim();
      if (!latestMessage) {
        return res.status(400).json({ error: 'Please enter a valid question.' });
      }

      const response = await withModelFallback((model) => {
        const chat = ai.chats.create({
          model,
          history: alternatingHistory,
          config: {
            thinkingConfig: getThinkingConfig(model),
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: { type: Type.STRING },
                suggestedSections: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      section: { type: Type.STRING },
                      label: { type: Type.STRING },
                    },
                    required: ['section', 'label'],
                  },
                },
                officialLinks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      url: { type: Type.STRING },
                    },
                    required: ['label', 'url'],
                  },
                },
                followUpPrompts: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['reply', 'suggestedSections', 'officialLinks', 'followUpPrompts'],
            },
          },
        });
        return chat.sendMessage({ message: latestMessage });
      });

      const parsed = parseJsonResponse<{
        reply?: string;
        suggestedSections?: unknown[];
        officialLinks?: Array<{ label?: string; url?: string }>;
        followUpPrompts?: unknown[];
      }>(response.text, 'Career Doubt Assistant');

      if (!parsed.reply || !parsed.reply.trim()) {
        throw new Error('The assistant did not return a reply. Please try asking again.');
      }

      res.json({
        reply: parsed.reply.trim(),
        suggestedSections: Array.isArray(parsed.suggestedSections) ? parsed.suggestedSections : [],
        officialLinks: Array.isArray(parsed.officialLinks)
          ? parsed.officialLinks
              .filter((l) => l && typeof l.url === 'string' && l.url.startsWith('http'))
              .slice(0, 3)
          : [],
        followUpPrompts: Array.isArray(parsed.followUpPrompts)
          ? parsed.followUpPrompts.map(String).slice(0, 3)
          : [],
      });
    } catch (err) {
      handleApiError(res, err, 'Failed to get response from Career Doubt Assistant.');
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CareerOS server:', err);
  process.exit(1);
});
