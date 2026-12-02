import { useState } from 'react';
import { NavSection } from './types/career';
import { useCareerProfile } from './hooks/useCareerProfile';
import { LayoutShell } from './components/LayoutShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DashboardView } from './components/DashboardView';
import { AssessmentView } from './components/AssessmentView';
import { CareerExplorerView } from './components/CareerExplorerView';
import { CareerGuidanceView } from './components/CareerGuidanceView';
import { WhatIfSimulatorView } from './components/WhatIfSimulatorView';
import { ActionPlanView } from './components/ActionPlanView';
import { AssistantView } from './components/AssistantView';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const {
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
  } = useCareerProfile();

  const handleReset = () => {
    resetProfile();
    setActiveSection('dashboard');
  };

  return (
    <LayoutShell
      activeSection={activeSection}
      onNavigate={setActiveSection}
      profile={profile}
      onResetProfile={handleReset}
    >
      <ErrorBoundary
        sectionKey={activeSection}
        onResetSection={() => setActiveSection('dashboard')}
      >
        {activeSection === 'dashboard' && (
          <DashboardView
            profile={profile}
            onSelectEducationLevel={setEducationLevel}
            onSelectDreamCareer={(career) => selectCareer(career, true)}
            onNavigate={setActiveSection}
          />
        )}

        {activeSection === 'assessment' && (
          <AssessmentView
            profile={profile}
            onSelectEducationLevel={setEducationLevel}
            onSetAcademicBackground={setAcademicBackground}
            onSetAnswer={setAssessmentAnswer}
            onSetResult={setAssessmentResult}
            onSelectStream={setSelectedStream}
            onSelectCareer={selectCareer}
            onNavigate={setActiveSection}
          />
        )}

        {activeSection === 'explorer' && (
          <CareerExplorerView
            profile={profile}
            onSelectStream={setSelectedStream}
            onSelectCareer={(career) => selectCareer(career, false)}
            onNavigate={setActiveSection}
          />
        )}

        {activeSection === 'guidance' && (
          <CareerGuidanceView
            profile={profile}
            onSelectEducationLevel={setEducationLevel}
            onSelectCareer={selectCareer}
            onSetGuidance={setCareerGuidance}
            onNavigate={setActiveSection}
          />
        )}

        {activeSection === 'what-if' && (
          <WhatIfSimulatorView
            profile={profile}
            onAddSimulation={addWhatIfResult}
            onSelectCareer={(career) => selectCareer(career, false)}
            onNavigate={setActiveSection}
          />
        )}

        {activeSection === 'action-plan' && (
          <ActionPlanView
            profile={profile}
            onSetActionPlan={setActionPlan}
            onSetPreferences={setActionPlanPreferences}
            onToggleTask={toggleActionTask}
            onNavigate={setActiveSection}
          />
        )}

        {activeSection === 'assistant' && (
          <AssistantView
            profile={profile}
            onSetMessages={setChatMessages}
            onNavigate={setActiveSection}
          />
        )}
      </ErrorBoundary>
    </LayoutShell>
  );
}
