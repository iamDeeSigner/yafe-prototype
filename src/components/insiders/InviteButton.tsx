'use client';

import { useState } from 'react';
import PreviewNote from '@/components/ui/PreviewNote';
import { STORE_KEYS, readValue } from '@/lib/local-store';
import { insiderCode } from '@/data/account';
import { referral } from '@/data/insiders';

// Figma "Get my invite link" (Soft button). Stand-in: there is no referral
// system yet, so this shares a link to the join page (share sheet, or
// copied), with her Insider code when she's signed in here (?invite=, which
// Join fills in and Account counts in this browser), and says plainly that
// invites aren't tracked, so the credit and free month can't be added yet.

export default function InviteButton() {
  const [status, setStatus] = useState<string | null>(null);

  const onInvite = async () => {
    const account = readValue<{ email?: string } | null>(STORE_KEYS.account, null);
    const code = account?.email ? insiderCode(account.email) : null;
    const url = `${window.location.origin}/insiders/join${code ? `?invite=${code}` : ''}`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'YAFE Insiders', text: referral.shareText, url });
        setStatus('Invite shared.');
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${referral.shareText} ${url}`);
      setStatus('Invite link copied. Paste it to your friends.');
    } catch {
      setStatus(`Send your friends this link: ${url}`);
    }
  };

  return (
    <div className="flex flex-col items-start gap-3">
      <button type="button" onClick={onInvite} className="btn btn-soft">
        Get my invite link
      </button>
      <p role="status" className="t-small text-ink empty:hidden">
        {status ?? ''}
      </p>
      {status && (
        // On white: the note's muted text fails contrast on the mist and blush bands.
        <div className="rounded-md bg-white px-3 py-2">
          <PreviewNote>
            Invites aren&apos;t tracked yet, so the ₦5,000 credit and free month can&apos;t be added until they are.
          </PreviewNote>
        </div>
      )}
    </div>
  );
}
