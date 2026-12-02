import React from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { CareerProfile, NavSection, StreamId } from '../types/career';
import { STREAMS_DATA } from '../data/careerData';

interface CareerExplorerViewProps {
  profile: CareerProfile;
  onSelectStream: (stream: StreamId) => void;
  onSelectCareer: (career: string) => void;
  onNavigate: (section: NavSection) => void;
}

export const CareerExplorerView: React.FC<CareerExplorerViewProps> = ({
  profile,
  onSelectStream,
  onSelectCareer,
  onNavigate,
}) => {
  const activeStreamId: StreamId = profile.selectedStream || 'MPC';
  const activeStream =
    STREAMS_DATA.find((s) => s.id === activeStreamId) || STREAMS_DATA[0];

  const recommendedStreamIds =
    profile.assessmentResult?.recommendedStreams.map((r) => r.streamId.toLowerCase()) || [];

  const handleChooseCareer = (careerTitle: string) => {
    onSelectStream(activeStream.id);
    onSelectCareer(careerTitle);
    onNavigate('guidance');
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-5 space-y-1.5">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Stream &amp; Career Explorer
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Understand what each stream actually opens up—including strong degree and career routes
          beyond B.Tech and conventional defaults.
        </p>
      </div>

      {/* Assessment Recommendations Notice (if available) */}
      {recommendedStreamIds.length > 0 && (
        <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
          <div className="text-slate-700">
            <span className="font-semibold text-slate-900">Suggested from your assessment:</span>{' '}
            {profile.assessmentResult!.recommendedStreams
              .map((s) => s.streamId)
              .join(' · ')}
          </div>
          <span className="text-xs text-blue-700 font-medium">
            You can switch streams manually anytime below.
          </span>
        </div>
      )}

      {/* Segmented Stream Selector */}
      <div className="space-y-2">
        <div className="text-xs font-medium text-slate-500">
          Select an educational stream to explore:
        </div>
        <div className="flex flex-wrap gap-2">
          {STREAMS_DATA.map((stream) => {
            const isSelected = stream.id === activeStream.id;
            const isRecommended = recommendedStreamIds.includes(stream.id.toLowerCase());
            return (
              <button
                key={stream.id}
                type="button"
                onClick={() => onSelectStream(stream.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-slate-50'
                }`}
              >
                {stream.name}
                {isRecommended && !isSelected ? ' · Recommended' : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Stream Overview + Beyond Stereotypes Callout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-3">
          <div className="text-xs font-semibold text-blue-700">{activeStream.name}</div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {activeStream.fullName}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">{activeStream.plainSummary}</p>
          <div className="pt-2 border-t border-slate-100 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">Best suited for: </span>
            {activeStream.whoShouldChoose}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-blue-50/70 border border-blue-100 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-blue-800">
              Beyond Default Stereotypes
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {activeStream.beyondStereotypeHighlight}
            </p>
          </div>

          <div className="pt-3 border-t border-blue-200/70 space-y-1.5">
            <div className="text-xs font-medium text-slate-600">Official Exam &amp; Admission Portals:</div>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {activeStream.officialPortals.map((portal) => (
                <a
                  key={portal.url}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                >
                  <span>{portal.label}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Focused Careers Under Stream */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-slate-900">
            Key Career &amp; Course Directions under {activeStream.name}
          </h3>
          <span className="text-xs text-slate-500">
            Select any career to open personalised guidance
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeStream.careers.map((item) => {
            const isSelected =
              profile.selectedCareer?.toLowerCase() === item.title.toLowerCase();
            return (
              <div
                key={item.title}
                className={`rounded-xl border p-5 bg-white flex flex-col justify-between gap-4 ${
                  isSelected ? 'border-blue-600' : 'border-slate-200'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-blue-700">{item.degreePath}</span>
                    {item.isBeyondBtech && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Alternative beyond traditional route</span>
                      </>
                    )}
                  </div>
                  <h4 className="font-display text-base font-bold text-slate-900">
                    {item.title}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.summary}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleChooseCareer(item.title)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 hover:underline"
                  >
                    <span>Explore Personalised Guidance</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
