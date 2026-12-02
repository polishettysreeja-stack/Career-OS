import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Edit3, Loader2 } from 'lucide-react';
import {
  AssessmentResult,
  CareerProfile,
  EducationLevel,
  NavSection,
  StreamId,
} from '../types/career';
import {
  ASSESSMENT_QUESTIONS,
  EDUCATION_STAGES,
  POPULAR_DREAM_CAREERS,
} from '../data/careerData';
import { analyzeInterestAssessment } from '../utils/api';

interface AssessmentViewProps {
  profile: CareerProfile;
  onSelectEducationLevel: (level: EducationLevel) => void;
  onSetAcademicBackground: (background: string) => void;
  onSetAnswer: (questionId: string, answer: string) => void;
  onSetResult: (result: AssessmentResult) => void;
  onSelectStream: (stream: StreamId) => void;
  onSelectCareer: (career: string, isDreamDirect?: boolean) => void;
  onNavigate: (section: NavSection) => void;
}

export const AssessmentView: React.FC<AssessmentViewProps> = ({
  profile,
  onSelectEducationLevel,
  onSetAcademicBackground,
  onSetAnswer,
  onSetResult,
  onSelectStream,
  onSelectCareer,
  onNavigate,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [isReviewing, setIsReviewing] = useState(Boolean(profile.assessmentResult));
  const [showDreamSkip, setShowDreamSkip] = useState(false);
  const [dreamCareerText, setDreamCareerText] = useState(profile.selectedCareer || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentQuestion = ASSESSMENT_QUESTIONS[stepIndex];
  const answeredCount = ASSESSMENT_QUESTIONS.filter((q) => Boolean(profile.assessmentAnswers[q.id])).length;
  const allAnswered = answeredCount === ASSESSMENT_QUESTIONS.length;

  const handleSubmitAssessment = async () => {
    const level = profile.educationLevel;
    if (!level) {
      setError('Please choose your current education stage below to generate tailored recommendations.');
      return;
    }
    if (answeredCount < ASSESSMENT_QUESTIONS.length) {
      setError(
        `Please answer all ${ASSESSMENT_QUESTIONS.length} questions so CareerOS can analyse your complete profile (${answeredCount}/${ASSESSMENT_QUESTIONS.length} answered).`,
      );
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const payload = ASSESSMENT_QUESTIONS.map((q) => ({
        question: q.prompt,
        answer: profile.assessmentAnswers[q.id],
      }));
      const result = await analyzeInterestAssessment({
        educationLevel: level,
        academicBackground: profile.academicBackground,
        answers: payload,
      });
      onSetResult(result);
      setIsReviewing(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze assessment.');
    } finally {
      setLoading(false);
    }
  };

  const handleDirectDreamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dreamCareerText.trim()) return;
    onSelectCareer(dreamCareerText.trim(), true);
    onNavigate('guidance');
  };

  const handleChooseRecommendedCareer = (title: string, streamText: string) => {
    const matchedStream = (['MPC', 'BiPC', 'CEC', 'MEC', 'Humanities', 'Design'] as StreamId[]).find(
      (id) => streamText.toUpperCase().includes(id.toUpperCase()),
    );
    if (matchedStream) {
      onSelectStream(matchedStream);
    }
    onSelectCareer(title, false);
    onNavigate('guidance');
  };

  return (
    <div className="space-y-8">
      {/* Header & Skip Option */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Interest Assessment
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Answer all {ASSESSMENT_QUESTIONS.length} questions so CareerOS can synthesize your
            interests, strengths, and background into up to three career directions—or skip to
            enter your dream career.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowDreamSkip((v) => !v)}
          className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          {showDreamSkip ? 'Back to Questions' : 'Skip & Enter Dream Career'}
        </button>
      </div>

      {/* Education stage + optional academic background context */}
      <div className="rounded-xl bg-blue-50/60 border border-blue-100 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm text-slate-700">
            <span className="font-medium text-slate-900">Education Stage:</span>{' '}
            {profile.educationLevel
              ? EDUCATION_STAGES.find((s) => s.id === profile.educationLevel)?.label
              : 'Please select your stage to tailor recommendations'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {EDUCATION_STAGES.map((stage) => {
              const active = profile.educationLevel === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => {
                    onSelectEducationLevel(stage.id);
                    setError(null);
                  }}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-300'
                  }`}
                >
                  {stage.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-blue-100">
          <label
            htmlFor="academic-bg-input"
            className="text-xs font-medium text-slate-700 whitespace-nowrap"
          >
            Academic background (optional):
          </label>
          <input
            id="academic-bg-input"
            type="text"
            value={profile.academicBackground}
            onChange={(e) => onSetAcademicBackground(e.target.value)}
            placeholder="e.g., Class 12 MPC, B.Tech CSE 2nd year, B.Com graduate, or strong in math & sketching"
            className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-blue-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* Skip & Direct Dream Career Panel */}
      {showDreamSkip ? (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 max-w-2xl">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Already have a dream career in mind?
            </h2>
            <p className="text-sm text-slate-600">
              Skip the assessment and go straight to personalised qualifications, courses, entrance
              exams, and alternative routes for your goal.
            </p>
          </div>

          <form onSubmit={handleDirectDreamSubmit} className="space-y-4">
            <div>
              <label htmlFor="dream-career-input" className="block text-xs font-medium text-slate-700 mb-1.5">
                Target Career
              </label>
              <input
                id="dream-career-input"
                type="text"
                value={dreamCareerText}
                onChange={(e) => setDreamCareerText(e.target.value)}
                placeholder="e.g., Data Scientist, Neurologist, Chartered Accountant, UX Designer"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs text-slate-500">Common examples:</div>
              <div className="flex flex-wrap gap-2">
                {POPULAR_DREAM_CAREERS.map((career) => (
                  <button
                    key={career}
                    type="button"
                    onClick={() => setDreamCareerText(career)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      dreamCareerText === career
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-50 border border-slate-200 text-slate-700 hover:border-blue-300'
                    }`}
                  >
                    {career}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={!dreamCareerText.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              <span>Get Guidance for This Career</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </section>
      ) : (
        <>
          {/* Results View (when assessment is completed and in review mode) */}
          {profile.assessmentResult && isReviewing ? (
            <div className="space-y-6">
              {/* Identified Interests */}
              <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-slate-900">
                      Your Identified Interest &amp; Strength Themes
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {profile.assessmentResult.clarityNote}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsReviewing(false);
                      setStepIndex(0);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap self-start"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Review or Change Answers</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-sm font-medium text-blue-800">
                  {(profile.assessmentResult.identifiedInterests ?? []).map((interest, idx, arr) => (
                    <React.Fragment key={interest}>
                      <span>{interest}</span>
                      {idx < arr.length - 1 && (
                        <span aria-hidden="true" className="text-blue-300">
                          ·
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </section>

              {/* Recommended Streams */}
              {(profile.assessmentResult.recommendedStreams ?? []).length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold text-slate-900">
                      Suggested Educational Streams
                    </h2>
                    <button
                      type="button"
                      onClick={() => onNavigate('explorer')}
                      className="text-xs font-semibold text-blue-700 hover:underline"
                    >
                      Open Stream Explorer →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {profile.assessmentResult.recommendedStreams.map((stream) => (
                      <div
                        key={stream.streamId}
                        className="rounded-xl bg-blue-50/60 border border-blue-100 p-5 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <div className="text-xs font-semibold text-blue-700">
                            {stream.streamId}
                          </div>
                          <h3 className="font-display font-semibold text-slate-900">
                            {stream.name}
                          </h3>
                          <p className="text-sm text-slate-600 leading-relaxed">{stream.reason}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const validIds: StreamId[] = [
                              'MPC',
                              'BiPC',
                              'CEC',
                              'MEC',
                              'Humanities',
                              'Design',
                            ];
                            const matched = validIds.find(
                              (id) => id.toLowerCase() === stream.streamId.toLowerCase(),
                            );
                            if (matched) onSelectStream(matched);
                            onNavigate('explorer');
                          }}
                          className="text-left text-xs font-semibold text-blue-700 hover:underline"
                        >
                          View courses under {stream.streamId} →
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Up to 3 Career Directions (Strong Match vs Worth Exploring) */}
              <section className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Recommended Career Directions (Max 3)
                  </h2>
                  <span className="text-xs text-slate-500">
                    Synthesized from all {ASSESSMENT_QUESTIONS.length} assessment responses
                  </span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {(profile.assessmentResult.careerDirections ?? []).slice(0, 3).map((career) => {
                    const isSelected =
                      profile.selectedCareer?.toLowerCase() === career.title.toLowerCase();
                    const isStrong = career.matchTier !== 'Worth Exploring';
                    return (
                      <div
                        key={career.title}
                        className={`rounded-xl border p-5 flex flex-col justify-between gap-4 bg-white ${
                          isSelected ? 'border-blue-600' : 'border-slate-200'
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span
                              className={
                                isStrong
                                  ? 'font-semibold text-blue-700'
                                  : 'font-medium text-slate-600'
                              }
                            >
                              {career.matchTier || 'Strong Match'}
                            </span>
                            <span className="text-slate-400">·</span>
                            <span className="text-slate-500 truncate">
                              {career.typicalStream}
                            </span>
                          </div>

                          <div>
                            <h3 className="font-display text-lg font-bold text-slate-900">
                              {career.title}
                            </h3>
                            <p className="text-xs font-medium text-blue-700 mt-0.5">
                              {career.shortTagline}
                            </p>
                          </div>

                          <p className="text-sm text-slate-600 leading-relaxed">
                            {career.whyItSuitsYou}
                          </p>

                          {career.qualifications && (
                            <div className="pt-2 border-t border-slate-100 text-xs text-slate-600">
                              <span className="font-semibold text-slate-800">Qualifications: </span>
                              {career.qualifications}
                            </div>
                          )}

                          {Array.isArray(career.suitableCourses) && career.suitableCourses.length > 0 && (
                            <div className="text-xs text-slate-600">
                              <span className="font-semibold text-slate-800">Suitable courses: </span>
                              {career.suitableCourses.join(' · ')}
                            </div>
                          )}

                          {Array.isArray(career.essentialSkills) && career.essentialSkills.length > 0 && (
                            <div className="text-xs text-slate-600">
                              <span className="font-semibold text-slate-800">Essential skills: </span>
                              {career.essentialSkills.join(', ')}
                            </div>
                          )}

                          {career.beyondBtechNote && (
                            <div className="pt-2 border-t border-slate-100 text-xs text-slate-600">
                              <span className="font-semibold text-slate-800">Beyond single-track: </span>
                              {career.beyondBtechNote}
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleChooseRecommendedCareer(career.title, career.typicalStream)
                          }
                          className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors ${
                            isSelected
                              ? 'bg-blue-700 text-white'
                              : 'bg-blue-600 text-white hover:bg-blue-700'
                          }`}
                        >
                          {isSelected ? 'View My Career Guidance' : 'Choose & View Guidance'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          ) : (
            /* Interactive Question Stepper + Answer Review */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6 space-y-6">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-semibold text-blue-700 tabular-nums">
                    Question {stepIndex + 1} of {ASSESSMENT_QUESTIONS.length}
                  </span>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {answeredCount} of {ASSESSMENT_QUESTIONS.length} answered
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-200"
                    style={{
                      width: `${((stepIndex + 1) / ASSESSMENT_QUESTIONS.length) * 100}%`,
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <h2 className="font-display text-xl font-semibold text-slate-900">
                    {currentQuestion.prompt}
                  </h2>
                  <p className="text-sm text-slate-500">{currentQuestion.helper}</p>
                </div>

                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt) => {
                    const isPicked = profile.assessmentAnswers[currentQuestion.id] === opt.label;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          onSetAnswer(currentQuestion.id, opt.label);
                          setError(null);
                        }}
                        className={`w-full p-4 rounded-xl border text-left transition-colors flex items-start justify-between gap-3 ${
                          isPicked
                            ? 'bg-blue-50 border-blue-600'
                            : 'bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50/60'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="text-sm font-medium text-slate-900">{opt.label}</div>
                          <div className="text-xs text-slate-500">{opt.detail}</div>
                        </div>
                        {isPicked && (
                          <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {!profile.educationLevel && stepIndex === ASSESSMENT_QUESTIONS.length - 1 && (
                  <div className="rounded-lg bg-blue-50/70 border border-blue-200 p-3.5 space-y-2">
                    <div className="text-xs font-semibold text-slate-800">
                      Select your education stage to generate recommendations:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {EDUCATION_STAGES.map((stage) => (
                        <button
                          key={stage.id}
                          type="button"
                          onClick={() => {
                            onSelectEducationLevel(stage.id);
                            setError(null);
                          }}
                          className="px-2.5 py-1.5 rounded-md bg-white border border-blue-200 text-xs font-medium text-slate-700 hover:border-blue-500 hover:text-blue-700 transition-colors"
                        >
                          {stage.shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700"
                  >
                    {error}
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                    disabled={stepIndex === 0}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>

                  <div className="flex items-center gap-2.5">
                    {stepIndex < ASSESSMENT_QUESTIONS.length - 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setStepIndex((i) => Math.min(ASSESSMENT_QUESTIONS.length - 1, i + 1))
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
                      >
                        <span>Next Question</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSubmitAssessment}
                        disabled={loading || !allAnswered}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Analysing Complete Profile...</span>
                          </>
                        ) : (
                          <>
                            <span>
                              {allAnswered
                                ? 'Get My Recommendations'
                                : `Answer All ${ASSESSMENT_QUESTIONS.length} Questions (${answeredCount}/${ASSESSMENT_QUESTIONS.length})`}
                            </span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Review & Jump Between Answers */}
              <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Your Answers Summary
                  </h3>
                  {profile.assessmentResult && (
                    <button
                      type="button"
                      onClick={() => setIsReviewing(true)}
                      className="text-xs font-semibold text-blue-700 hover:underline"
                    >
                      View Results
                    </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {ASSESSMENT_QUESTIONS.map((q, idx) => {
                    const answer = profile.assessmentAnswers[q.id];
                    const active = idx === stepIndex;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setStepIndex(idx)}
                        className={`w-full p-3 rounded-lg border text-left transition-colors ${
                          active
                            ? 'bg-white border-blue-600'
                            : 'bg-white border-slate-200 hover:border-blue-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-700 tabular-nums">
                            Q{idx + 1}
                          </span>
                          <span className={answer ? 'text-blue-700 font-medium' : 'text-slate-400'}>
                            {answer ? 'Answered' : 'Pending'}
                          </span>
                        </div>
                        <div className="text-xs text-slate-600 mt-1 line-clamp-2">
                          {answer || q.prompt}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {allAnswered && (
                  <button
                    type="button"
                    onClick={handleSubmitAssessment}
                    disabled={loading}
                    className="w-full py-2.5 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    {loading ? 'Analysing...' : 'Generate Career Directions'}
                  </button>
                )}
              </aside>
            </div>
          )}
        </>
      )}
    </div>
  );
};
