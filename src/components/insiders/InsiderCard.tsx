'use client';

import type { CSSProperties } from 'react';
import { insiderCode } from '@/data/account';
import type { InsiderSignUp } from '@/data/insiders';

// The Insiders card on Welcome, drawn in code from the brand card
// (public/brand/insiders-card.png): ink, a blush and a mist glow, the
// signature, a rule and INSIDERS. It carries her name from the join saved in
// this browser (passed in by WelcomeView) and her Insider code (YF-INS- plus 4 characters, made from her
// email, as on the Account page): a code, never a member number, so it says
// nothing about how many Insiders there are.

const signature: CSSProperties = {
  WebkitMaskImage: 'url(/brand/yafe-signature.svg)',
  maskImage: 'url(/brand/yafe-signature.svg)',
  WebkitMaskRepeat: 'no-repeat',
  maskRepeat: 'no-repeat',
  WebkitMaskSize: 'contain',
  maskSize: 'contain',
};

export default function InsiderCard({ member, className = '' }: { member: InsiderSignUp | null; className?: string }) {
  const name = member?.name ?? 'YAFE Insider';
  const code = member ? insiderCode(member.email) : null;
  const since = member
    ? new Date(member.at).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
    : null;

  return (
    <figure
      className={`relative isolate flex aspect-[1400/906] w-full flex-col justify-between overflow-hidden rounded-[16px] bg-ink p-6 text-paper shadow-[0_24px_48px_-24px_rgba(14,18,56,0.45)] sm:p-8 ${className}`}
    >
      {/* The two glows of the brand card */}
      <span aria-hidden="true" className="absolute -right-[12%] -top-[30%] -z-10 size-[70%] rounded-full bg-[#9b7385] opacity-80 blur-[48px]" />
      <span aria-hidden="true" className="absolute -bottom-[38%] -left-[18%] -z-10 size-[65%] rounded-full bg-[#4a5182] opacity-90 blur-[48px]" />

      <div className="flex items-center gap-4">
        <span role="img" aria-label="Yafe" className="block h-12 w-20 bg-paper sm:h-14 sm:w-24" style={signature} />
        <span aria-hidden="true" className="h-10 w-px bg-paper/80" />
        <span className="font-sans text-[12px] uppercase tracking-[0.24em]">Insiders</span>
      </div>

      <figcaption className="flex flex-col gap-1">
        <span className="font-serif text-[22px] leading-tight sm:text-[26px]">{name}</span>
        <span className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] uppercase tracking-[0.16em] text-paper/85">
          <span>{code ?? 'YF-INS-····'}</span>
          {since && <span>Insider since {since}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
