import React, { useEffect, useRef, useState } from 'react';
import { Check, ExternalLink, Loader2, RefreshCw } from 'lucide-react';
import {
  ActionPlanTask,
  CareerProfile,
  NavSection,
  SkillLevel,
} from '../types/career';
import { EDUCATION_STAGES } from '../data/careerData';
import { generateActionPlan } from '../utils/api';

interface ActionPlanViewProps {
  profile: CareerProfile;
  onSetActionPlan: (tasks: ActionPlanTask[], careerTitle: string) => void;
  onSetPreferences: (prefs: {
    skillLevel?: SkillLevel;
    dailyMinutes?: number;
    experience?: string;
  }) => void;
  onToggleTask: (dayNumber: number) => void;
  onNavigate: (section: NavSection) => void;
}

const SKILL_LEVEL_OPTIONS: Array<{ id: SkillLevel; label: string; hint: string }> = [
  { id: 'beginner', label: 'Beginner', hint: 'Starting from fundamentals' },
  { id: 'intermediate', label: 'Intermediate', hint: 'Know basics, ready to build' },
  { id: 'advanced', label: 'Advanced', hint: 'Refining depth & projects' },
];

const DAILY_TIME_OPTIONS = [30, 45, 60, 90];

export const ActionPlanView: React.FC<ActionPlanViewProps> = ({
  profile,
  onSetActionPlan,
  onSetPreferences,
  onToggleTask,
  onNavigate,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const autoRequestedRef = useRef<string | null>(null);

  const stageMeta = EDUCATION_STAGES.find((s) => s.id === profile.educationLevel);
  const tasks = Array.isArray(profile.actionPlan) ? profile.actionPlan : [];
  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleGenerate = async () => {
    if (!profile.selectedCareer || loading) return;
    setLoading(true);
    setError(null);
    try {
      const generatedTasks = await generateActionPlan({
        educationLevel: profile.educationLevel,
        academicBackground: profile.academicBackground,
        careerTitle: profile.selectedCareer,
        selectedStream: profile.selectedStream,
        identifiedInterests: profile.identifiedInterests,
        skillLevel: profile.actionPlanSkillLevel,
        dailyMinutes: profile.actionPlanDailyMinutes,
        existingExperience: profile.actionPlanExperience,
      });
      onSetActionPlan(generatedTasks, profile.selectedCareer);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate 7-day plan.');
    } finally {
      setLoading(false);
    }
  };

  // Auto-generate once when entering with a selected career and no saved plan
  useEffect(() => {
    if (
      profile.selectedCareer &&
      tasks.length === 0 &&
      !loading &&
      !error &&
      autoRequestedRef.current !== profile.selectedCareer
    ) {
      autoRequestedRef.current = profile.selectedCareer;
      void handleGenerate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.selectedCareer, tasks.length]);

  const isSafeHttpUrl = (url: string | undefined): url is string =>
    typeof url === 'string' && /^https?:\/\//i.test(url.trim());

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-blue-700">
            {stageMeta ? stageMeta.label : 'General Stage'}
            {profile.academicBackground ? ` · ${profile.academicBackground}` : ''}
            {profile.selectedCareer ? ` · Goal: ${profile.selectedCareer}` : ''}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            First 7 Days Action Plan
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Sequenced daily steps matched to your skill level and daily schedule—moving logically
            from fundamentals and tools to hands-on practice and reflection.
          </p>
        </div>

        {profile.selectedCareer && (
          <button
            type="button"
            onClick={() => void handleGenerate()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Generating Plan...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  {tasks.length > 0 ? 'Regenerate 7-Day Plan' : 'Generate My 7-Day Plan'}
                </span>
              </>
            )}
          </button>
        )}
      </div>

      {!profile.selectedCareer && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Choose a career direction first
          </h2>
          <p className="text-sm text-slate-600 max-w-xl">
            Once you pick a career from the Interest Assessment, Career Explorer, or Dream Career
            input, CareerOS will build a realistic 7-day starter plan for your exact education
            level and skill baseline.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('assessment')}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
            >
              Take Interest Assessment
            </button>
            <button
              type="button"
              onClick={() => onNavigate('explorer')}
              className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors"
            >
              Explore Streams &amp; Careers
            </button>
          </div>
        </section>
      )}

      {profile.selectedCareer && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Personalise Your Weekly Pace &amp; Starting Level
              </h2>
              <p className="text-xs text-slate-500">
                Adjust these inputs and click {tasks.length > 0 ? 'Regenerate 7-Day Plan' : 'Generate My 7-Day Plan'} to tailor the tasks.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 space-y-1.5">
              <div className="text-xs font-semibold text-slate-700">Current Skill Level</div>
              <div className="grid grid-cols-3 gap-2">
                {SKILL_LEVEL_OPTIONS.map((opt) => {
                  const selected = profile.actionPlanSkillLevel === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSetPreferences({ skillLevel: opt.id })}
                      className={`p-2.5 rounded-lg border text-left transition-colors ${
                        selected
                          ? 'bg-blue-50 border-blue-600 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      <div className="text-xs font-semibold">{opt.label}</div>
                      <div className="text-[11px] text-slate-500 leading-tight mt-0.5">
                        {opt.hint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-3 space-y-1.5">
              <div className="text-xs font-semibold text-slate-700">Available Time / Day</div>
              <div className="grid grid-cols-2 gap-2">
                {DAILY_TIME_OPTIONS.map((mins) => {
                  const selected = profile.actionPlanDailyMinutes === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => onSetPreferences({ dailyMinutes: mins })}
                      className={`py-2 px-3 rounded-lg border text-xs font-semibold tabular-nums transition-colors ${
                        selected
                          ? 'bg-blue-50 border-blue-600 text-blue-800'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      {mins} min/day
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-4 space-y-1.5">
              <label
                htmlFor="action-plan-experience"
                className="block text-xs font-semibold text-slate-700"
              >
                Existing Knowledge / Background (optional)
              </label>
              <input
                id="action-plan-experience"
                type="text"
                value={profile.actionPlanExperience}
                onChange={(e) => onSetPreferences({ experience: e.target.value })}
                placeholder="e.g. Know basic HTML/CSS, no Figma experience yet"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        </section>
      )}

      {loading && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 flex flex-col items-center justify-center text-center gap-3">
          <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
          <div className="space-y-1">
            <div className="text-sm font-semibold text-slate-900">
              Building your First 7 Days Action Plan for {profile.selectedCareer}...
            </div>
            <div className="text-xs text-slate-500">
              Sequencing seven ~{profile.actionPlanDailyMinutes}-minute {profile.actionPlanSkillLevel} tasks for{' '}
              {stageMeta ? stageMeta.shortLabel : 'your stage'}.
            </div>
          </div>
        </div>
      )}

      {error && !loading && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex flex-wrap items-center justify-between gap-3"
        >
          <span>{error}</span>
          {profile.selectedCareer && (
            <button
              type="button"
              onClick={() => void handleGenerate()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Try Again</span>
            </button>
          )}
        </div>
      )}

      {profile.selectedCareer && tasks.length === 0 && !loading && !error && (
        <section className="rounded-xl bg-blue-50/70 border border-blue-100 p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Ready to start your first week toward {profile.selectedCareer}?
          </h2>
          <p className="text-sm text-slate-600 max-w-xl">
            Generate seven practical, ~{profile.actionPlanDailyMinutes}-minute tasks adapted to{' '}
            {stageMeta ? stageMeta.label : 'your stage'}—one achievable step per day.
          </p>
          <button
            type="button"
            onClick={() => void handleGenerate()}
            className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            Create My First 7 Days Plan
          </button>
        </section>
      )}

      {tasks.length > 0 && (
        <div className="space-y-6">
          {profile.selectedCareer &&
            profile.actionPlanCareer &&
            profile.selectedCareer.toLowerCase() !== profile.actionPlanCareer.toLowerCase() && (
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-slate-700">
                  This plan was created for{' '}
                  <span className="font-semibold text-slate-900">{profile.actionPlanCareer}</span>.
                  Generate an updated 7-day plan for{' '}
                  <span className="font-semibold text-slate-900">{profile.selectedCareer}</span>?
                </div>
                <button
                  type="button"
                  onClick={() => void handleGenerate()}
                  disabled={loading}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap self-start sm:self-auto"
                >
                  Update for {profile.selectedCareer}
                </button>
              </div>
            )}

          {/* Progress Header */}
          <section className="rounded-xl bg-blue-50/70 border border-blue-100 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-semibold text-slate-900">
                Weekly Progress{profile.actionPlanCareer ? ` — ${profile.actionPlanCareer}` : ''}
              </div>
              <div className="text-sm font-semibold text-blue-700 tabular-nums">
                {completedCount} / {totalCount} tasks completed ({progressPct}%)
              </div>
            </div>
            <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-blue-100">
              <div
                className="h-full bg-blue-600 transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </section>

          {/* 7 Daily Task Rows */}
          <div className="space-y-3.5">
            {tasks.map((task) => {
              const learnText = task.whatToLearn || task.description || '';
              const activityText =
                task.activity && task.activity !== learnText ? task.activity : '';
              const deliverableText = task.deliverable || task.outcome || '';
              const hasValidResourceUrl = isSafeHttpUrl(task.resourceUrl);

              return (
                <div
                  key={task.dayNumber}
                  className={`rounded-xl border p-5 transition-colors ${
                    task.completed
                      ? 'bg-slate-50/70 border-slate-200'
                      : 'bg-white border-slate-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={Boolean(task.completed)}
                      aria-label={`Mark Day ${task.dayNumber}: ${task.title} as ${
                        task.completed ? 'incomplete' : 'complete'
                      }`}
                      onClick={() => onToggleTask(task.dayNumber)}
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                        task.completed
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'bg-white border-slate-300 text-transparent hover:border-blue-500'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex-1 min-w-0 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-blue-700 font-mono tabular-nums">
                          Day {task.dayNumber}
                        </span>
                        <span className="text-xs text-slate-500 tabular-nums">
                          ~{task.estimatedMinutes} min
                        </span>
                      </div>

                      <h3
                        onClick={() => onToggleTask(task.dayNumber)}
                        className={`font-display text-base font-semibold cursor-pointer ${
                          task.completed ? 'line-through text-slate-500' : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </h3>

                      <div className="space-y-2 text-sm text-slate-600 leading-relaxed">
                        {learnText && (
                          <div>
                            <span className="text-xs font-semibold text-slate-800">
                              What to learn:{' '}
                            </span>
                            <span>{learnText}</span>
                          </div>
                        )}

                        {activityText && (
                          <div>
                            <span className="text-xs font-semibold text-slate-800">
                              Activity:{' '}
                            </span>
                            <span>{activityText}</span>
                          </div>
                        )}

                        {task.resourceTitle && (
                          <div className="text-xs text-slate-600">
                            <span className="font-semibold text-slate-800">Resource: </span>
                            {hasValidResourceUrl ? (
                              <a
                                href={task.resourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-blue-700 font-medium hover:underline"
                              >
                                <span>{task.resourceTitle}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ) : (
                              <span>{task.resourceTitle}</span>
                            )}
                          </div>
                        )}

                        {deliverableText && (
                          <div className="pt-1 border-t border-slate-100 text-xs text-slate-700">
                            <span className="font-semibold text-slate-900">
                              Measurable deliverable:{' '}
                            </span>
                            <span>{deliverableText}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
