import React, { useState } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { CareerProfile, NavSection, WhatIfResult } from '../types/career';
import { EDUCATION_STAGES, getWhatIfPresets } from '../data/careerData';
import { runWhatIfSimulation } from '../utils/api';

interface WhatIfSimulatorViewProps {
  profile: CareerProfile;
  onAddSimulation: (result: WhatIfResult) => void;
  onSelectCareer: (career: string) => void;
  onNavigate: (section: NavSection) => void;
}

export const WhatIfSimulatorView: React.FC<WhatIfSimulatorViewProps> = ({
  profile,
  onAddSimulation,
  onSelectCareer,
  onNavigate,
}) => {
  const [scenarioInput, setScenarioInput] = useState('');
  const [selectedHistoryIdx, setSelectedHistoryIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const presets = getWhatIfPresets(profile.educationLevel, profile.selectedCareer);
  const stageMeta = EDUCATION_STAGES.find((s) => s.id === profile.educationLevel);
  const historyList = Array.isArray(profile.whatIfHistory) ? profile.whatIfHistory : [];
  const latestResult = historyList[selectedHistoryIdx] || historyList[0] || null;

  const executeSimulation = async (scenarioText: string) => {
    if (!scenarioText.trim() || loading) return;
    setError(null);
    setLoading(true);
    try {
      const result = await runWhatIfSimulation({
        educationLevel: profile.educationLevel,
        academicBackground: profile.academicBackground,
        currentCareer: profile.selectedCareer,
        selectedStream: profile.selectedStream,
        scenario: scenarioText.trim(),
      });
      onAddSimulation(result);
      setSelectedHistoryIdx(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to run simulation.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void executeSimulation(scenarioInput);
  };

  const alternatives = Array.isArray(latestResult?.viableAlternatives)
    ? latestResult.viableAlternatives.slice(0, 3)
    : [];
  const nextSteps = Array.isArray(latestResult?.actionableNextSteps)
    ? latestResult.actionableNextSteps
    : [];

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-5 space-y-1.5">
        <div className="text-xs font-medium text-blue-700">
          Context: {stageMeta ? stageMeta.label : 'General Stage'}
          {profile.academicBackground ? ` · ${profile.academicBackground}` : ''}
          {profile.selectedCareer ? ` · Current Goal: ${profile.selectedCareer}` : ''}
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          What If? Career Simulator
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Explore realistic backup plans, practical skill/portfolio entries, or stream changes when
          your original plan hits an obstacle—with honest tradeoffs and short- vs long-term timelines.
        </p>
      </div>

      {/* Scenario Input + Stage-Specific Presets */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <form onSubmit={handleSubmit} className="space-y-3">
          <label htmlFor="whatif-input" className="block text-sm font-semibold text-slate-900">
            Ask a &ldquo;What if...&rdquo; question about your path
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="whatif-input"
              type="text"
              value={scenarioInput}
              onChange={(e) => {
                setScenarioInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g., What if I cannot get a Product Design internship as a B.Tech CSE student?"
              className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="submit"
              disabled={!scenarioInput.trim() || loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap min-h-[44px]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Simulating...</span>
                </>
              ) : (
                <span>Simulate Scenario</span>
              )}
            </button>
          </div>
        </form>

        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="text-xs font-medium text-slate-500">
            Relevant situations for your stage (click to simulate):
          </div>
          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={loading}
                onClick={() => {
                  setScenarioInput(preset);
                  void executeSimulation(preset);
                }}
                className="px-3 py-2 rounded-lg bg-blue-50/70 border border-blue-100 text-xs font-medium text-blue-800 hover:bg-blue-100 text-left transition-colors disabled:opacity-50"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex flex-wrap items-center justify-between gap-2"
          >
            <span>{error}</span>
            {scenarioInput.trim() && (
              <button
                type="button"
                onClick={() => void executeSimulation(scenarioInput)}
                className="font-semibold underline hover:text-red-900"
              >
                Try Again
              </button>
            )}
          </div>
        )}
      </section>

      {/* Loading Indicator */}
      {loading && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 flex flex-col items-center justify-center text-center gap-3">
          <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
          <div className="text-sm font-semibold text-slate-900">
            Evaluating realistic alternative routes, prerequisites, and challenges...
          </div>
        </div>
      )}

      {/* History Switcher when more than 1 simulation is saved */}
      {!loading && historyList.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium">Recent simulations:</span>
          {historyList.map((item, idx) => (
            <button
              key={`${item.scenarioTitle}-${idx}`}
              type="button"
              onClick={() => setSelectedHistoryIdx(idx)}
              className={`px-2.5 py-1 rounded-md border transition-colors ${
                idx === selectedHistoryIdx
                  ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
              }`}
            >
              {item.scenarioTitle}
            </button>
          ))}
        </div>
      )}

      {/* Latest Simulation Output */}
      {!loading && latestResult && (
        <section className="space-y-5">
          <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-6 space-y-2">
            <div className="text-xs font-semibold text-blue-800">Simulated Scenario</div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {latestResult.scenarioTitle}
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">{latestResult.realisticImpact}</p>
          </div>

          {alternatives.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Up to 3 Realistic Alternative Routes
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {alternatives.map((alt) => (
                  <div
                    key={alt.title}
                    className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="text-xs font-semibold text-blue-700">
                        {alt.routeHorizon || 'Alternative Route'}
                        {alt.streamOrDegree ? ` · ${alt.streamOrDegree}` : ''}
                      </div>

                      <h4 className="font-display text-base font-bold text-slate-900">
                        {alt.title}
                      </h4>

                      <dl className="space-y-2.5 text-xs pt-2 border-t border-slate-100">
                        <div>
                          <dt className="font-semibold text-slate-800">
                            Qualifications &amp; Prerequisites
                          </dt>
                          <dd className="text-slate-600 mt-0.5">
                            {alt.qualificationsAndPrerequisites || alt.entryRequirement}
                          </dd>
                        </div>

                        <div>
                          <dt className="font-semibold text-slate-800">
                            Skills &amp; Practical Steps
                          </dt>
                          <dd className="text-slate-600 mt-0.5">
                            {alt.skillsAndPracticalSteps || alt.whyItWorks}
                          </dd>
                        </div>

                        {alt.advantages && (
                          <div>
                            <dt className="font-semibold text-slate-800">Advantages</dt>
                            <dd className="text-slate-600 mt-0.5">{alt.advantages}</dd>
                          </div>
                        )}

                        {alt.challengesAndDisadvantages && (
                          <div>
                            <dt className="font-semibold text-slate-800">
                              Challenges &amp; Tradeoffs
                            </dt>
                            <dd className="text-slate-600 mt-0.5">
                              {alt.challengesAndDisadvantages}
                            </dd>
                          </div>
                        )}

                        {alt.actionableNextStep && (
                          <div className="pt-2 border-t border-slate-100">
                            <dt className="font-semibold text-blue-800">Immediate Next Step</dt>
                            <dd className="text-slate-700 mt-0.5">{alt.actionableNextStep}</dd>
                          </div>
                        )}
                      </dl>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectCareer(alt.title);
                        onNavigate('guidance');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline pt-2 border-t border-slate-100"
                    >
                      <span>Explore Guidance for This Route</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {nextSteps.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Actionable Next Steps
              </h3>
              <ul className="space-y-2 text-sm text-slate-600 list-disc pl-5">
                {nextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
              {latestResult.verificationNote && (
                <div className="pt-2 text-xs text-slate-500 border-t border-slate-100">
                  {latestResult.verificationNote}
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
