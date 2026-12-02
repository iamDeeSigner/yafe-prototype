import type { Metadata } from 'next';
import JoinForm from '@/components/insiders/JoinForm';
import { INSIDERS_PRICE_LABEL, joinSectors, perks, type JoinSector } from '@/data/insiders';

// Figma "Insiders · Join · Desktop" 59:2326 and "· Phone" 59:2241.
// Mobbin pass: a 3-step line at the top, and the benefits as a compact plan
// card that stays beside the form on desktop (above it on phones). Payment
// is the middle step in the real flow; here it isn't switched on, and the
// step says so.

export const metadata: Metadata = {
  title: 'Join Insiders',
  description: 'Join YAFE Insiders, ₦5,000 a month.',
};

const steps = [
  { label: 'Your details', note: null },
  { label: 'Payment', note: 'not switched on yet' },
  { label: 'Welcome', note: null },
] as const;

export default async function InsidersJoinPage({
  searchParams,
}: {
  searchParams: Promise<{ circle?: string | string[]; invite?: string | string[] }>;
}) {
  // ?circle= from the Insiders page's circle links; ?invite= from a friend's link.
  const { circle, invite } = await searchParams;
  const circleParam = typeof circle === 'string' ? circle : undefined;
  const initialCircle = joinSectors.find((s) => s.toLowerCase() === circleParam?.toLowerCase()) ?? null;
  const initialInvite = typeof invite === 'string' ? invite.slice(0, 32) : '';

  return (
    <div className="container-site flex flex-col gap-8 py-10 lg:gap-12 lg:py-20">
      <ol aria-label="Joining Insiders" className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {steps.map((step, i) => (
          <li
            key={step.label}
            aria-current={i === 0 ? 'step' : undefined}
            className="flex items-center gap-2 t-small text-muted aria-[current=step]:text-ink"
          >
            <span
              aria-hidden="true"
              className={`grid size-6 place-items-center rounded-full text-[12px] ${
                i === 0 ? 'bg-cobalt text-paper' : 'border border-line text-muted'
              }`}
            >
              {i + 1}
            </span>
            <span>
              {step.label}
              {step.note && <span className="hidden text-muted sm:inline"> · {step.note}</span>}
            </span>
            {i < steps.length - 1 && (
              <span aria-hidden="true" className="ml-1 hidden h-px w-6 bg-line sm:block" />
            )}
          </li>
        ))}
      </ol>

      <section className="flex flex-col items-start gap-8 lg:flex-row lg:gap-24">
        <div className="flex w-full min-w-0 flex-1 flex-col gap-4 rounded-lg bg-blush-soft p-6 lg:sticky lg:top-28 lg:p-10">
          <p className="t-eyebrow text-cobalt">Join Insiders</p>
          <h1 className="t-h1 text-ink">{INSIDERS_PRICE_LABEL}</h1>
          <ul className="flex flex-col gap-3">
            {perks.map((perk) => (
              <li key={perk.title} className="flex items-start gap-3 t-small text-ink lg:text-[16px] lg:leading-[1.65]">
                <span
                  aria-hidden="true"
                  className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-cobalt text-[11px] leading-none text-paper lg:mt-1"
                >
                  ✓
                </span>
                {perk.title}
              </li>
            ))}
          </ul>
        </div>
        <JoinForm initialCircle={initialCircle as JoinSector | null} initialInvite={initialInvite} />
      </section>
    </div>
  );
}
