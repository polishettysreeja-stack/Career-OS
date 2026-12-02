import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import {
  CareerGuidanceData,
  CareerProfile,
  EducationLevel,
  NavSection,
} from '../types/career';
import { EDUCATION_STAGES, POPULAR_DREAM_CAREERS } from '../data/careerData';
import { fetchCareerGuidance } from '../utils/api';

interface CareerGuidanceViewProps {
  profile: CareerProfile;
  onSelectEducationLevel: (level: EducationLevel) => void;
  onSelectCareer: (career: string, isDreamDirect?: boolean) => void;
  onSetGuidance: (guidance: CareerGuidanceData) => void;
  onNavigate: (section: NavSection) => void;
}

export const CareerGuidanceView: React.FC<CareerGuidanceViewProps> = ({
  profile,
  onSelectEducationLevel,
  onSelectCareer,
  onSetGuidance,
  onNavigate,
}) => {
  const [customCareer, setCustomCareer] = useState(profile.selectedCareer || '');
  const [activeTab, setActiveTab] = useState<'overview' | 'pathways' | 'summary'>('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveLevel: EducationLevel = profile.educationLevel || 'class11_12';
  const stageMeta = EDUCATION_STAGES.find((s) => s.id === effectiveLevel)!;

  const loadGuidance = async (careerTitle: string, level: EducationLevel) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCareerGuidance({
        educationLevel: level,
        academicBackground: profile.academicBackground,
        careerTitle,
        selectedStream: profile.selectedStream,
        identifiedInterests: profile.identifiedInterests,
      });
      onSetGuidance(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load career guidance.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!profile.selectedCareer) return;
    const matchesCurrent =
      profile.careerGuidance &&
      profile.careerGuidance.careerTitle
        .toLowerCase()
        .includes(profile.selectedCareer.toLowerCase().slice(0, 6));
    if (!profile.careerGuidance && !loading && !error) {
      void loadGuidance(profile.selectedCareer, effectiveLevel);
    } else if (!matchesCurrent && !profile.careerGuidance && !loading && !error) {
      void loadGuidance(profile.selectedCareer, effectiveLevel);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.selectedCareer, effectiveLevel]);

  const handleChooseCareerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCareer.trim()) return;
    const title = customCareer.trim();
    onSelectCareer(title, true);
    void loadGuidance(title, effectiveLevel);
  };

  const guidance = profile.careerGuidance;

  return (
    <div className="space-y-8">
      {/* Header + Career Switcher */}
      <div className="border-b border-slate-200 pb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-blue-700">
            Adapted for {stageMeta.label}
            {profile.selectedStream ? ` · Stream: ${profile.selectedStream}` : ''}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {profile.selectedCareer ? `Guidance: ${profile.selectedCareer}` : 'My Career Guidance'}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Concise qualifications, courses, stage-relevant entrance exams, practical skills,
            alternative pathways, and a clarity summary.
          </p>
        </div>

        <form onSubmit={handleChooseCareerSubmit} className="flex gap-2 w-full lg:w-auto">
          <input
            type="text"
            value={customCareer}
            onChange={(e) => setCustomCareer(e.target.value)}
            placeholder="Enter or switch career..."
            aria-label="Enter or switch target career"
            className="flex-1 lg:w-56 px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            type="submit"
            disabled={!customCareer.trim() || loading}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            Update Goal
          </button>
        </form>
      </div>

      {/* Stage adaptation quick switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200 px-4 py-3">
        <div className="text-xs text-slate-600">
          Viewing advice for:{' '}
          <span className="font-semibold text-slate-900">{stageMeta.label}</span>
          {profile.academicBackground ? ` · ${profile.academicBackground}` : ''}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {EDUCATION_STAGES.map((stage) => {
            const active = effectiveLevel === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => {
                  onSelectEducationLevel(stage.id);
                  if (profile.selectedCareer) {
                    void loadGuidance(profile.selectedCareer, stage.id);
                  }
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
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

      {/* Empty State if no career selected */}
      {!profile.selectedCareer && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Select a career direction to unlock your personalised guide
            </h2>
            <p className="text-sm text-slate-600">
              Pick one of the common directions below, enter your own dream career above, or take
              the Interest Assessment first.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {POPULAR_DREAM_CAREERS.map((career) => (
              <button
                key={career}
                type="button"
                onClick={() => {
                  setCustomCareer(career);
                  onSelectCareer(career, true);
                  void loadGuidance(career, effectiveLevel);
                }}
                className="px-3.5 py-2 rounded-lg bg-blue-50/70 border border-blue-100 text-xs font-semibold text-blue-800 hover:bg-blue-100 transition-colors"
              >
                {career}
              </button>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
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
              Browse Streams
            </button>
          </div>
        </section>
      )}

      {/* Loading State */}
      {profile.selectedCareer && loading && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 flex flex-col items-center justify-center text-center gap-3">
          <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
          <div className="space-y-1">
            <div className="text-sm font-semibold text-slate-900">
              Preparing {stageMeta.shortLabel} guidance for {profile.selectedCareer}
            </div>
            <div className="text-xs text-slate-500">
              Separating formal qualifications, practical skills, portfolio expectations, and
              stage-relevant entrance exams.
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="text-sm text-red-800">{error}</div>
          {profile.selectedCareer && (
            <button
              type="button"
              onClick={() => void loadGuidance(profile.selectedCareer!, effectiveLevel)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-100 whitespace-nowrap self-start"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}

      {/* Loaded Guidance Content */}
      {profile.selectedCareer && guidance && !loading && (
        <div className="space-y-6">
          {/* Segmented Section Tabs (Overview / Alternative Pathways / Decision Summary) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex p-1 rounded-lg bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'overview'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                1. Career Overview
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('pathways')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'pathways'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                2. Pathway Comparison
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('summary')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'summary'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                3. Decision Summary
              </button>
            </div>

            <button
              type="button"
              onClick={() => void loadGuidance(profile.selectedCareer!, effectiveLevel)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-700"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Guidance</span>
            </button>
          </div>

          {/* TAB 1: Concise 7-Point Career Guidance */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stage Summary Banner */}
              <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-5 space-y-1.5">
                <div className="text-xs font-semibold text-blue-800">
                  How to pursue {guidance.careerTitle} from {stageMeta.label}
                </div>
                <p className="text-sm text-slate-800 leading-relaxed">{guidance.stageSummary}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* 1. Formal Qualifications (separated from skills & portfolio) */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    1. Formal Educational Qualifications
                  </h2>
                  <ul className="space-y-2 text-sm text-slate-600 list-disc pl-5">
                    {(guidance.requiredQualifications ?? []).map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                  {guidance.postgradRequirementNote && (
                    <div className="pt-2 border-t border-slate-100 text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">Postgraduate note: </span>
                      {guidance.postgradRequirementNote}
                    </div>
                  )}
                </section>

                {/* 4. Practical Skills */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    4. Practical Skills to Develop
                  </h2>
                  <ul className="space-y-2 text-sm text-slate-600 list-disc pl-5">
                    {(guidance.essentialSkills ?? []).map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </section>
              </div>

              {/* 2. Suitable Courses & Degrees */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  2. Suitable Degree &amp; Course Options
                </h2>
                <div className="divide-y divide-slate-100">
                  {(guidance.suitableCourses ?? []).map((course) => (
                    <div
                      key={course.name}
                      className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="space-y-0.5">
                        <div className="text-sm font-semibold text-slate-900">{course.name}</div>
                        <div className="text-xs text-slate-600">{course.note}</div>
                      </div>
                      <div className="text-xs text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
                        {course.level} · {course.duration}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 3. Stage-Relevant Entrance Examinations */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    3. Relevant Entrance Examinations ({stageMeta.shortLabel})
                  </h2>
                  <span className="text-xs text-slate-500">
                    Verify current eligibility &amp; dates on official portals
                  </span>
                </div>

                {!guidance.entranceExams || guidance.entranceExams.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    No mandatory entrance examination applies at your current stage—direct skill,
                    portfolio, or merit-based entry is common here.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {guidance.entranceExams.map((exam) => (
                      <div
                        key={exam.name}
                        className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900">
                              {exam.name}
                            </span>
                            {exam.examLevel && (
                              <>
                                <span aria-hidden="true" className="text-slate-300">
                                  ·
                                </span>
                                <span className="text-xs font-medium text-blue-700">
                                  {exam.examLevel}
                                </span>
                              </>
                            )}
                          </div>
                          <div className="text-xs text-slate-600">{exam.purpose}</div>
                          <div className="text-xs text-slate-500">{exam.verificationNote}</div>
                        </div>
                        {exam.officialUrl && (
                          <a
                            href={exam.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap shrink-0"
                          >
                            <span>Official Portal</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* 5. Useful Learning Resources */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    5. Learning Resources
                  </h2>
                  <div className="divide-y divide-slate-100">
                    {(guidance.learningResources ?? []).map((res) => (
                      <div key={res.title} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-medium text-slate-900">{res.title}</div>
                          <div className="text-xs text-slate-500">{res.type}</div>
                        </div>
                        {res.url && (
                          <a
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline shrink-0"
                          >
                            <span>Open</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </section>

                {/* 6. Portfolio Expectations & Starter Project Ideas */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    6. Portfolio Requirements &amp; Starter Projects
                  </h2>
                  {guidance.portfolioRequirementNote && (
                    <div className="rounded-lg bg-blue-50/70 border border-blue-100 p-3 text-xs text-slate-700">
                      <span className="font-semibold text-slate-900">Portfolio expectation: </span>
                      {guidance.portfolioRequirementNote}
                    </div>
                  )}
                  <div className="space-y-3">
                    {(guidance.projectIdeas ?? []).map((proj) => (
                      <div key={proj.title} className="space-y-0.5">
                        <div className="text-sm font-semibold text-slate-900">{proj.title}</div>
                        <p className="text-xs text-slate-600 leading-relaxed">{proj.description}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Quick CTA to Pathway Comparison & 7-Day Plan */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('pathways')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
                >
                  <span>7. Compare 2–3 Alternative Pathways &amp; Study Abroad</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('action-plan')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
                >
                  <span>Build First 7 Days Plan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: Alternative Pathway Finder & Comparison (2-3 Routes + Basic Study Abroad) */}
          {activeTab === 'pathways' && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Alternative Pathway Comparison (2–3 Routes)
                </h2>
                <p className="text-sm text-slate-600">
                  Compare realistic ways to reach {guidance.careerTitle}—including non-B.Tech,
                  management (BBA/BMS/IPM/MBA), or alternative entry routes if a primary exam does
                  not work out.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {guidance.pathwayComparison.slice(0, 3).map((pathway) => (
                  <div
                    key={pathway.pathwayName}
                    className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="text-xs font-semibold text-blue-700">
                        {pathway.routeType} · {pathway.timeHorizon}
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {pathway.pathwayName}
                      </h3>

                      <dl className="space-y-2.5 text-xs pt-1 border-t border-slate-100">
                        <div>
                          <dt className="font-semibold text-slate-800">Qualifications Needed</dt>
                          <dd className="text-slate-600 mt-0.5">{pathway.qualificationNeeded}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-slate-800">Key Courses or Exams</dt>
                          <dd className="text-slate-600 mt-0.5">{pathway.keyCoursesOrExams}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-slate-800">Best Suited For</dt>
                          <dd className="text-slate-600 mt-0.5">{pathway.bestFor}</dd>
                        </div>
                      </dl>
                    </div>

                    {pathway.officialUrl && (
                      <a
                        href={pathway.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline pt-2 border-t border-slate-100"
                      >
                        <span>Verify on Official Portal</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>

              {/* Basic Study-Abroad Guidance */}
              {guidance.studyAbroadSummary?.isRelevant && (
                <section className="rounded-xl bg-blue-50/70 border border-blue-100 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-blue-800">
                    <Globe className="w-4 h-4 shrink-0" />
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      Basic Study-Abroad Guidance
                    </h3>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {guidance.studyAbroadSummary.overview}
                  </p>
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-700 pt-1">
                    <div>
                      <span className="font-semibold text-slate-900">Relevant Countries: </span>
                      {guidance.studyAbroadSummary.countries.join(', ')}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900">Common Requirements/Exams: </span>
                      {guidance.studyAbroadSummary.typicalExams}
                    </div>
                  </div>
                  {guidance.studyAbroadSummary.officialLinks.length > 0 && (
                    <div className="flex flex-wrap gap-4 pt-2 border-t border-blue-200/70">
                      {guidance.studyAbroadSummary.officialLinks.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                        >
                          <span>{link.label}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </section>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('what-if')}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Test Scenarios in What If? Simulator
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('summary')}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
                >
                  View Decision Summary →
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: Career Clarity Check & Decision Summary */}
          {activeTab === 'summary' && (
            <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-blue-700">
                    Career Clarity Check &amp; Decision Summary
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {guidance.careerTitle}
                  </h2>
                </div>
                <CheckCircle2 className="w-6 h-6 text-blue-600 shrink-0" />
              </div>

              <dl className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div className="space-y-1">
                  <dt className="text-xs font-semibold text-slate-500">Identified Interests</dt>
                  <dd className="text-slate-900 font-medium">
                    {profile.identifiedInterests.length > 0
                      ? profile.identifiedInterests.join(' · ')
                      : 'Direct dream career selection'}
                  </dd>
                </div>

                <div className="space-y-1">
                  <dt className="text-xs font-semibold text-slate-500">Current Stage &amp; Stream</dt>
                  <dd className="text-slate-900 font-medium">
                    {stageMeta.label}
                    {profile.selectedStream ? ` · ${profile.selectedStream}` : ''}
                  </dd>
                </div>

                <div className="space-y-1 md:col-span-2">
                  <dt className="text-xs font-semibold text-slate-500">
                    Why This Direction May Suit You
                  </dt>
                  <dd className="text-slate-700 leading-relaxed">
                    {guidance.decisionSummary.whyItSuits}
                  </dd>
                </div>

                <div className="space-y-1">
                  <dt className="text-xs font-semibold text-slate-500">
                    Key Qualification Milestone
                  </dt>
                  <dd className="text-slate-700">{guidance.decisionSummary.keyMilestone}</dd>
                </div>

                <div className="space-y-1">
                  <dt className="text-xs font-semibold text-slate-500">Suggested Next Step</dt>
                  <dd className="text-slate-700">{guidance.decisionSummary.immediateNextStep}</dd>
                </div>
              </dl>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600">
                {guidance.decisionSummary.verificationReminder}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('action-plan')}
                  className="px-4 py-2.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
                >
                  Start First 7 Days Plan
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('assessment')}
                  className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors"
                >
                  Revisit Assessment Answers
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('explorer')}
                  className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors"
                >
                  Explore Alternative Careers
                </button>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
