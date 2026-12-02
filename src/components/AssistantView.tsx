import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, ExternalLink, Loader2, Send, Trash2 } from 'lucide-react';
import { CareerProfile, ChatMessage, NavSection } from '../types/career';
import { EDUCATION_STAGES, getAssistantStarterPrompts } from '../data/careerData';
import { sendAssistantMessage } from '../utils/api';

interface AssistantViewProps {
  profile: CareerProfile;
  onSetMessages: (
    updater: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[]),
  ) => void;
  onNavigate: (section: NavSection) => void;
}

export const AssistantView: React.FC<AssistantViewProps> = ({
  profile,
  onSetMessages,
  onNavigate,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const stageMeta = EDUCATION_STAGES.find((s) => s.id === profile.educationLevel);
  const starterPrompts = getAssistantStarterPrompts(
    profile.educationLevel,
    profile.selectedCareer,
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [profile.chatMessages.length, loading]);

  const sendHistoryToAssistant = async (messagesToSend: ChatMessage[]) => {
    setError(null);
    setLoading(true);
    try {
      const response = await sendAssistantMessage({
        messages: messagesToSend.map((m) => ({ role: m.role, text: m.text })),
        context: {
          educationLevel: profile.educationLevel,
          academicBackground: profile.academicBackground,
          selectedStream: profile.selectedStream,
          selectedCareer: profile.selectedCareer,
          identifiedInterests: profile.identifiedInterests,
        },
      });

      const modelMsg: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: response.reply,
        suggestedSections: Array.isArray(response.suggestedSections)
          ? response.suggestedSections
          : [],
        officialLinks: Array.isArray(response.officialLinks)
          ? response.officialLinks
          : [],
        followUpPrompts: Array.isArray(response.followUpPrompts)
          ? response.followUpPrompts
          : [],
        createdAt: Date.now(),
      };

      onSetMessages((prev) => [...prev, modelMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach Career Doubt Assistant.');
    } finally {
      setLoading(false);
    }
  };

  const submitQuestion = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: clean,
      createdAt: Date.now(),
    };

    const nextHistory = [...profile.chatMessages, userMsg];
    onSetMessages(nextHistory);
    setInput('');
    await sendHistoryToAssistant(nextHistory);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitQuestion(input);
  };

  const messages = Array.isArray(profile.chatMessages) ? profile.chatMessages : [];

  const isSafeHttpUrl = (url: string | undefined): url is string =>
    typeof url === 'string' && /^https?:\/\//i.test(url.trim());

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] min-h-[540px] max-h-[820px] space-y-4">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3 shrink-0">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Career Doubt Assistant
          </h1>
          <p className="text-xs text-slate-600">
            Focused Q&amp;A on streams, degrees, entrance exams, and career routes—using your{' '}
            {stageMeta ? stageMeta.shortLabel : 'current'} context.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="truncate max-w-[320px]">
            Context: {stageMeta ? stageMeta.shortLabel : 'General'}
            {profile.academicBackground ? ` · ${profile.academicBackground}` : ''}
            {profile.selectedCareer ? ` · ${profile.selectedCareer}` : ''}
          </span>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setError(null);
                onSetMessages([]);
              }}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:p-6 space-y-5">
        {messages.length === 0 ? (
          <div className="max-w-2xl mx-auto py-6 space-y-5">
            <div className="space-y-1.5">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Ask any doubt about streams, courses, exams, or career switches
              </h2>
              <p className="text-sm text-slate-600">
                Answers stay concise, beginner-friendly, honest about uncertainty, and tailored to
                your saved profile. Try one of these starter questions:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {starterPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void submitQuestion(prompt)}
                  className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 text-left text-xs font-medium text-slate-800 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const validLinks = Array.isArray(msg.officialLinks)
              ? msg.officialLinks.filter((l) => l && l.label && isSafeHttpUrl(l.url))
              : [];

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                } space-y-2`}
              >
                <div
                  className={`max-w-2xl rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-800'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.role === 'model' && validLinks.length > 0 && (
                  <div className="flex flex-wrap gap-2 max-w-2xl">
                    {validLinks.map((link) => (
                      <a
                        key={`${msg.id}-${link.url}`}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-xs font-medium text-blue-700 hover:border-blue-300 hover:bg-blue-50/40 transition-colors"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}

                {msg.role === 'model' &&
                  Array.isArray(msg.suggestedSections) &&
                  msg.suggestedSections.length > 0 && (
                    <div className="flex flex-wrap gap-2 max-w-2xl">
                      {msg.suggestedSections.map((sec) => {
                        const validSections: NavSection[] = [
                          'dashboard',
                          'assessment',
                          'explorer',
                          'guidance',
                          'what-if',
                          'action-plan',
                          'assistant',
                        ];
                        if (!validSections.includes(sec.section)) return null;
                        return (
                          <button
                            key={`${msg.id}-${sec.section}`}
                            type="button"
                            onClick={() => onNavigate(sec.section)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-100 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors"
                          >
                            <span>Open {sec.label}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        );
                      })}
                    </div>
                  )}

                {msg.role === 'model' &&
                  Array.isArray(msg.followUpPrompts) &&
                  msg.followUpPrompts.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 max-w-2xl">
                      {msg.followUpPrompts.map((q) => (
                        <button
                          key={q}
                          type="button"
                          disabled={loading}
                          onClick={() => void submitQuestion(q)}
                          className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-xs text-slate-600 hover:border-blue-300 hover:text-blue-700 transition-colors"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            );
          })
        )}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
            <span>Thinking through your career question...</span>
          </div>
        )}

        {error && !loading && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex flex-wrap items-center justify-between gap-2"
          >
            <span>{error}</span>
            {messages.length > 0 && messages[messages.length - 1]?.role === 'user' && (
              <button
                type="button"
                onClick={() => void sendHistoryToAssistant(messages)}
                className="font-semibold underline hover:text-red-900"
              >
                Retry Last Question
              </button>
            )}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Message Input */}
      <form onSubmit={handleFormSubmit} className="flex gap-2.5 shrink-0">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about streams, courses beyond B.Tech, entrance exams, or study abroad..."
          aria-label="Ask Career Doubt Assistant"
          className="flex-1 px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap"
        >
          <span>Ask</span>
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
