import React, { useState } from 'react';
import {
  Compass,
  LayoutDashboard,
  ClipboardCheck,
  Map,
  BookOpen,
  GitBranch,
  CalendarCheck2,
  MessageSquare,
  Menu,
  X,
  RotateCcw,
} from 'lucide-react';
import { CareerProfile, NavSection } from '../types/career';
import { EDUCATION_STAGES } from '../data/careerData';

interface LayoutShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  profile: CareerProfile;
  onResetProfile: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'assessment', label: 'Interest Assessment', icon: ClipboardCheck },
  { id: 'explorer', label: 'Career Explorer', icon: Map },
  { id: 'guidance', label: 'My Career Guidance', icon: BookOpen },
  { id: 'what-if', label: 'What If? Simulator', icon: GitBranch },
  { id: 'action-plan', label: 'First 7 Days Plan', icon: CalendarCheck2 },
  { id: 'assistant', label: 'Career Doubt Assistant', icon: MessageSquare },
];

export const LayoutShell: React.FC<LayoutShellProps> = ({
  activeSection,
  onNavigate,
  profile,
  onResetProfile,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeNav = NAV_ITEMS.find((item) => item.id === activeSection) || NAV_ITEMS[0];
  const stageMeta = EDUCATION_STAGES.find((s) => s.id === profile.educationLevel);

  const handleSelectNav = (id: NavSection) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => handleSelectNav('dashboard')}
          className="flex items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
        >
          <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            CareerOS
          </span>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 min-h-[44px] min-w-[44px] flex items-center justify-center"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-20 bg-slate-900/20" onClick={() => setMobileMenuOpen(false)}>
          <nav
            aria-label="Mobile Navigation"
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[85vw] h-full bg-white border-r border-slate-200 pt-20 pb-6 px-4 flex flex-col justify-between overflow-y-auto"
          >
            <div className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeSection;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors text-left min-h-[44px] ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="px-2 text-xs text-slate-500 space-y-1">
                <div>Stage: {stageMeta ? stageMeta.shortLabel : 'Not selected'}</div>
                <div>Goal: {profile.selectedCareer || 'Exploring options'}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onResetProfile();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Start Fresh</span>
              </button>
            </div>
          </nav>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-slate-50/50 lg:sticky lg:top-0 lg:h-screen">
        <div className="px-5 py-5 border-b border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => handleSelectNav('dashboard')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
          >
            <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
              CareerOS
            </span>
          </button>
        </div>

        <nav aria-label="Main Navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeSection;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors text-left whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900 font-medium'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 bg-white space-y-3">
          <div className="space-y-1 text-xs">
            <div className="text-slate-500">
              Stage:{' '}
              <span className="font-medium text-slate-800">
                {stageMeta ? stageMeta.shortLabel : 'Not selected'}
              </span>
            </div>
            {profile.selectedStream && (
              <div className="text-slate-500">
                Stream: <span className="font-medium text-slate-800">{profile.selectedStream}</span>
              </div>
            )}
            <div className="text-slate-500 truncate">
              Direction:{' '}
              <span className="font-medium text-slate-800">
                {profile.selectedCareer || 'Not chosen'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onResetProfile}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Profile</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean 3-zone Top Bar */}
        <div className="hidden lg:flex items-center justify-between gap-8 px-8 py-4 border-b border-slate-200 bg-white">
          <div className="text-sm text-slate-500 flex items-center gap-2 whitespace-nowrap shrink-0">
            <span className="text-slate-400">CareerOS</span>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-slate-900">{activeNav.label}</span>
          </div>

          <div className="text-xs text-slate-500 flex items-center gap-2 truncate">
            <span>{stageMeta ? stageMeta.label : 'Select education stage on Dashboard'}</span>
            {profile.selectedCareer && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-blue-700 truncate">{profile.selectedCareer}</span>
              </>
            )}
          </div>

          <div className="shrink-0">
            {activeSection !== 'assessment' ? (
              <button
                type="button"
                onClick={() => handleSelectNav('assessment')}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                {profile.assessmentResult ? 'Review Assessment' : 'Interest Assessment'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSelectNav('explorer')}
                className="px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0"
              >
                Explore Streams
              </button>
            )}
          </div>
        </div>

        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
};
