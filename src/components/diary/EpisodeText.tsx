'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';

// Voice episode (Mobbin pass): "Notes | Conversation" right under the
// player, so what Play reads aloud sits next to it. Notes are the show notes
// and the topics (Figma "In this episode"); Conversation is the written,
// edited version of the episode, which is what Play reads.

type Tab = 'notes' | 'conversation';

type Props = {
  notes: string;
  topics: string[];
  conversation: { speaker: string; text: string; host: boolean }[];
};

export default function EpisodeText({ notes, topics, conversation }: Props) {
  const id = useId();
  const [tab, setTab] = useState<Tab>('notes');
  const refs = useRef<Record<Tab, HTMLButtonElement | null>>({ notes: null, conversation: null });

  const tabs: { key: Tab; label: string }[] = [
    { key: 'notes', label: 'Notes' },
    { key: 'conversation', label: 'Conversation' },
  ];

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const next: Tab =
      e.key === 'Home' ? 'notes' : e.key === 'End' ? 'conversation' : tab === 'notes' ? 'conversation' : 'notes';
    setTab(next);
    refs.current[next]?.focus();
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <h2 className="sr-only">About this episode</h2>
      <div role="tablist" aria-label="About this episode" onKeyDown={onKeyDown} className="flex gap-6 border-b border-line">
        {tabs.map((t) => (
          <button
            key={t.key}
            ref={(el) => {
              refs.current[t.key] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-${t.key}-tab`}
            aria-selected={tab === t.key}
            aria-controls={`${id}-${t.key}-panel`}
            tabIndex={tab === t.key ? 0 : -1}
            onClick={() => setTab(t.key)}
            className="t-eyebrow -mb-px min-h-11 border-b-2 border-transparent text-muted transition-colors duration-200 hover:text-ink aria-selected:border-ink aria-selected:text-ink"
          >
            {t.label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`${id}-notes-panel`}
        aria-labelledby={`${id}-notes-tab`}
        hidden={tab !== 'notes'}
        tabIndex={0}
        className="flex flex-col gap-4"
      >
        <p className="t-body measure text-ink">{notes}</p>
        {topics.length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="t-eyebrow text-coral-deep">In this episode</h3>
            <ul className="flex flex-col gap-2">
              {topics.map((t) => (
                <li key={t} className="t-body text-ink">
                  — {t}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div
        role="tabpanel"
        id={`${id}-conversation-panel`}
        aria-labelledby={`${id}-conversation-tab`}
        hidden={tab !== 'conversation'}
        tabIndex={0}
      >
        <p className="t-small measure mb-4 text-muted">An edited version of the conversation.</p>
        <dl className="flex flex-col gap-4">
          {conversation.map((line, i) => (
            <div key={i} className="flex flex-col gap-1">
              <dt className={`t-eyebrow ${line.host ? 'text-muted' : 'text-coral-deep'}`}>{line.speaker}</dt>
              <dd className={`t-body measure ${line.host ? 'text-muted' : 'text-ink'}`}>{line.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
