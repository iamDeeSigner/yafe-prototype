'use client';

import { useState } from 'react';

// Figma "Share" text button. Opens the phone's share sheet where there is
// one; otherwise copies the page link and says so.

type Props = { title: string; text?: string; className?: string };

export default function ShareButton({ title, text, className = '' }: Props) {
  const [status, setStatus] = useState<string | null>(null);

  const onShare = async () => {
    const url = window.location.href;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus('Link copied.');
    } catch {
      setStatus(`Copy this link: ${url}`);
    }
  };

  return (
    <span className={`inline-flex flex-wrap items-center gap-x-3 ${className}`}>
      <button type="button" onClick={onShare} className="btn btn-text">
        Share
      </button>
      <span role="status" className="t-small text-muted empty:hidden">
        {status ?? ''}
      </span>
    </span>
  );
}
