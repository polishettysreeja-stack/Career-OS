import React, { useState } from 'react';
import { ArrowRight, Check, Compass } from 'lucide-react';
import { CareerProfile, EducationLevel, NavSection } from '../types/career';
import { EDUCATION_STAGES, POPULAR_DREAM_CAREERS } from '../data/careerData';

interface DashboardViewProps {
  profile: CareerProfile;
  onSelectEducationLevel: (level: EducationLevel) => void;
  onSelectDreamCareer: (career: string) => void;
  onNavigate: (section: NavSection) => void;
}

const JOURNEY_STEPS = [
  { label: 'Discover', target: 'assessment' as NavSection },
  { label: 'Explore', target: 'explorer' as NavSection },
  { label: 'Choose', target: 'explorer' as NavSection },
  { label: 'Understand', target: 'guidance' as NavSection },
  { label: 'Take Action', target: 'action-plan' as NavSection },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  onSelectEducationLevel,
  onSelectDreamCareer,
  onNavigate,
}) => {
  const [showDreamInput, setShowDreamInput] = useState(false);
  const [dreamCareerInput, setDreamCareerInput] = useState(profile.selectedCareer || '');

  const selectedStage = EDUCATION_STAGES.find((s) => s.id === profile.educationLevel);

  const handleDreamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dreamCareerInput.trim()) return;
    onSelectDreamCareer(dreamCareerInput.trim());
    onNavigate('guidance');
  };

  return (
    <div className="space-y-8">
      {/* Hero / Welcome Section */}
      <section className="rounded-xl bg-blue-50/70 border border-blue-100 p-6 sm:p-8">
        <div className="max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-blue-700 font-medium">
            {JOURNEY_STEPS.map((step, index) => (
              <React.Fragment key={step.label}>
                <button
                  type="button"
                  onClick={() => onNavigate(step.target)}
                  className="hover:underline focus-visible:outline-none focus-visible:underline"
                >
                  {step.label}
                </button>
                {index < JOURNEY_STEPS.length - 1 && (
                  <span aria-hidden="true" className="text-blue-300">
                    →
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
            Reduce career confusion with clear, personalised guidance.
          </h1>

          <p className="text-slate-600 text-base leading-relaxed max-w-2xl">
            CareerOS helps you understand your interests, look beyond single-track stereotypes like
            B.Tech-only thinking, compare realistic educational pathways, and turn decisions into a
            practical seven-day action plan.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('assessment')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap min-h-[44px]"
            >
              <span>Start Your Career Journey</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowDreamInput((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap min-h-[44px]"
            >
              <span>I already have a dream career</span>
            </button>
          </div>

          {showDreamInput && (
            <form
              onSubmit={handleDreamSubmit}
              className="mt-4 pt-4 border-t border-blue-200/70 space-y-3"
            >
              <label htmlFor="dashboard-dream-career" className="block text-sm font-medium text-slate-800">
                Enter your dream career to get stage-specific guidance right away:
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="dashboard-dream-career"
                  type="text"
                  value={dreamCareerInput}
                  onChange={(e) => setDreamCareerInput(e.target.value)}
                  placeholder="e.g., Data Scientist, Doctor, Product Designer, CA, MBA"
                  className="flex-1 px-3.5 py-2.5 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="submit"
                  disabled={!dreamCareerInput.trim()}
                  className="px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap min-h-[44px]"
                >
                  Build Guidance
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {POPULAR_DREAM_CAREERS.slice(0, 6).map((career) => (
                  <button
                    key={career}
                    type="button"
                    onClick={() => setDreamCareerInput(career)}
                    className="px-2.5 py-1 rounded-md bg-white border border-blue-100 text-xs text-slate-700 hover:border-blue-300 hover:text-blue-700 transition-colors"
                  >
                    {career}
                  </button>
                ))}
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Education Stage Selector */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Where are you in your education?
          </h2>
          <p className="text-sm text-slate-600">
            Select your current stage so every stream recommendation, guidance step, and action plan
            adapts to you.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {EDUCATION_STAGES.map((stage) => {
            const isSelected = profile.educationLevel === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onSelectEducationLevel(stage.id)}
                className={`p-4 rounded-xl border text-left transition-colors flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'bg-blue-50 border-blue-600 text-slate-900'
                    : 'bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50/50 text-slate-900'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-display font-semibold text-sm text-slate-900">
                    {stage.label}
                  </span>
                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{stage.questionPrompt}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Guided Next Step Based on Selected Stage */}
      {selectedStage ? (
        <section className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs font-medium text-blue-700">
              Recommended next step for {selectedStage.label}
            </div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              {selectedStage.primaryNextAction}
            </h3>
            <p className="text-sm text-slate-600">{selectedStage.focusSummary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                onNavigate(
                  selectedStage.id === 'class10' || !profile.selectedCareer
                    ? 'assessment'
                    : 'guidance',
                )
              }
              className="px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap min-h-[44px]"
            >
              {profile.assessmentResult ? 'View Assessment Results' : 'Take Interest Assessment'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('explorer')}
              className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap min-h-[44px]"
            >
              Explore Streams
            </button>
          </div>
        </section>
      ) : (
        <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 flex items-center gap-3 text-sm text-slate-600">
          <Compass className="w-5 h-5 text-blue-600 shrink-0" />
          <span>
            Choose your education stage above to tailor recommendations, or start directly with the
            Interest Assessment.
          </span>
        </section>
      )}

      {/* Active Progress Snapshot (only if user has already started) */}
      {(profile.selectedCareer || profile.identifiedInterests.length > 0) && (
        <section className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-slate-500">Your Saved Career Context</div>
            <div className="text-sm text-slate-800 flex flex-wrap items-center gap-2">
              {profile.selectedCareer && (
                <span className="font-semibold text-slate-900">{profile.selectedCareer}</span>
              )}
              {profile.selectedStream && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>Stream: {profile.selectedStream}</span>
                </>
              )}
              {profile.actionPlan.length > 0 && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="tabular-nums">
                    7-Day Plan: {profile.actionPlan.filter((t) => t.completed).length}/
                    {profile.actionPlan.length} done
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {profile.selectedCareer && (
              <button
                type="button"
                onClick={() => onNavigate('guidance')}
                className="px-3.5 py-2 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition-colors whitespace-nowrap"
              >
                Open My Career Guidance
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('action-plan')}
              className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              First 7 Days Plan
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
