'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import Link from 'next/link';
import { useApp, type FitCategory } from '@/context/AppContext';
import { products, getProductById } from '@/data/products';
import { fitQuizQuestions, computeFit, fitReasons, pickForFit, sizeForProduct, isCutIn, type QuizAnswers } from '@/data/fit-quiz';
import ProductCard from '@/components/ProductCard';
import GlowBlock from '@/components/ui/GlowBlock';
import PreviewNote from '@/components/ui/PreviewNote';
import Icon from '@/components/ui/Icon';

// Figma row "4 · Fit quiz": Start (54:1590 / 54:1529), Question (54:1700 /
// 54:1664) and Result (55:1765 / 55:1662), as one page with steps. The
// questions and sizing are our working quiz (src/data/fit-quiz.ts), standing
// in for a sizing partner. Answers are saved to the fit profile as she goes
// (AppContext, kept in this browser), so a retake starts from them.
//
// Mobbin pass (docs/site/MOBBIN-NOTES.md, "Fit quiz"): started from a piece
// (?return=/shop/<id>, checked in page.tsx), the result's main button takes
// her back to it; the result says what it's worked out from; and "Edit
// answers" lists her answers so she can change one without starting again.
//
// Best Practices pass: leaving mid-quiz and coming back offers "Carry on
// from question N" (the question she was on is kept for this visit, and her
// answers are already in the fit profile); the result says why sizes moved
// from her usual one and that it's a starting point; each size links to that
// kind of piece in the shop.

export type ReturnTo = { href: string; productId: string; name: string };

type Step = 'start' | number | 'result' | 'review';

const TOTAL = fitQuizQuestions.length;
const CATEGORY_ORDER: FitCategory[] = ['Blazers', 'Blouses', 'Trousers', 'Dresses'];

// The question she's on, kept for this browser tab so leaving the page (or
// the quiz) and coming back can carry on from it. Her answers themselves are
// saved to the fit profile as she goes.
const PROGRESS_KEY = 'yafe_fit_quiz_question';
const PROGRESS_EVENT = 'yafe-fit-quiz-question';

function readProgress(): number | null {
  try {
    const raw = sessionStorage.getItem(PROGRESS_KEY);
    const n = Number(raw);
    return raw !== null && Number.isInteger(n) && n >= 0 && n < TOTAL ? n : null;
  } catch {
    return null;
  }
}

function writeProgress(index: number | null) {
  try {
    if (index === null) sessionStorage.removeItem(PROGRESS_KEY);
    else sessionStorage.setItem(PROGRESS_KEY, String(index));
  } catch {
    // Storage off: she starts at question 1 next time, as before.
  }
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}

function subscribeToProgress(onChange: () => void) {
  window.addEventListener(PROGRESS_EVENT, onChange);
  return () => window.removeEventListener(PROGRESS_EVENT, onChange);
}

/** Where to carry on from: the question kept for this tab, or (a new tab, an
 *  unfinished quiz) the one after her last saved answer. */
function resumeIndex(saved: number | null, answers: QuizAnswers, complete: boolean): number | null {
  // Only worth offering from question 2 on.
  if (saved !== null) return saved >= 1 ? saved : null;
  if (complete) return null;
  const last = fitQuizQuestions.reduce((at, q, i) => (answers[q.id] ? i : at), -1);
  return last >= 0 ? Math.min(last + 1, TOTAL - 1) : null;
}

const shopHrefFor = (c: FitCategory) => `/shop?category=${c.toLowerCase()}`;

/** "Blouses, trousers and dresses". */
function listOf(categories: FitCategory[]): string {
  const words = categories.map((c, i) => (i === 0 ? c : c.toLowerCase()));
  return words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}` : words[0];
}

export default function FitQuizFlow({ returnTo }: { returnTo: ReturnTo | null }) {
  const { fitProfile, updateFitProfile } = useApp();
  const [step, setStep] = useState<Step>('start');
  const [answers, setAnswers] = useState<QuizAnswers>({});
  // Changing one answer from the review list: Save goes straight back to the result.
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);
  const savedProgress = useSyncExternalStore(subscribeToProgress, readProgress, () => null);
  const resumeAt = resumeIndex(savedProgress, fitProfile.answers, fitProfile.isComplete);

  // Keep the question she's on (not while changing one answer from the review).
  useEffect(() => {
    if (typeof step === 'number' && !editing) writeProgress(step);
  }, [step, editing]);

  // Each new step: back to the top, and focus on its heading so screen
  // readers hear the new question.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    window.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const begin = () => {
    setAnswers({ ...fitProfile.answers });
    setEditing(false);
    setError(null);
    setStep(0);
  };

  const carryOn = (index: number) => {
    setAnswers({ ...fitProfile.answers });
    setEditing(false);
    setError(null);
    setStep(index);
  };

  const editAnswer = (index: number) => {
    setAnswers({ ...fitProfile.answers });
    setEditing(true);
    setError(null);
    setStep(index);
  };

  if (step === 'start') {
    return (
      <Start
        headingRef={headingRef}
        onStart={begin}
        onSeeResult={() => setStep('result')}
        resumeAt={resumeAt}
        onResume={() => resumeAt !== null && carryOn(resumeAt)}
        doneSize={fitProfile.isComplete ? fitProfile.baseSize : null}
        returnTo={returnTo}
      />
    );
  }

  if (step === 'result') {
    return <Result headingRef={headingRef} onRetake={begin} onEdit={() => setStep('review')} returnTo={returnTo} />;
  }

  if (step === 'review') {
    return <Review headingRef={headingRef} onChange={editAnswer} onBack={() => setStep('result')} />;
  }

  const index = step;
  const q = fitQuizQuestions[index];
  const chosen = answers[q.id];
  const last = index === TOTAL - 1;

  const choose = (value: string) => {
    setAnswers((prev) => ({ ...prev, [q.id]: value }));
    setError(null);
  };

  const next = (e: FormEvent) => {
    e.preventDefault();
    if (!chosen && !q.optional) {
      setError('Choose one to carry on.');
      return;
    }
    updateFitProfile({ answers });
    if (last || editing) {
      updateFitProfile(computeFit(answers));
      setEditing(false);
      writeProgress(null);
      setStep('result');
    } else {
      setStep(index + 1);
    }
  };

  const back = () => {
    setError(null);
    if (editing) setStep('review');
    else setStep(index === 0 ? 'start' : index - 1);
  };

  const helpId = `q-${q.id}-help`;
  const errorId = `q-${q.id}-error`;
  const tagId = `q-${q.id}-tag`;
  const describedBy = [q.tag ? tagId : null, helpId, error ? errorId : null].filter(Boolean).join(' ');

  return (
    <section className="flex min-h-[calc(100svh-67px)] flex-col lg:min-h-[calc(100svh-93px)]">
      {/* Top bar: where she is, and a way out (Figma "Top bar" + "Progress"). */}
      <div className="flex items-center justify-between px-6 py-2 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-12 lg:py-3">
        <p className="t-eyebrow text-muted lg:col-start-2">
          Question {index + 1} of {TOTAL}
        </p>
        <button
          type="button"
          onClick={() => {
            setEditing(false);
            setStep(editing ? 'result' : 'start');
          }}
          aria-label={editing ? 'Stop editing and go back to your result' : 'Leave the quiz'}
          className="-mr-2.5 grid h-11 w-11 place-items-center rounded-full text-ink lg:justify-self-end"
        >
          <Icon name="close" />
        </button>
      </div>
      <div aria-hidden="true" className="h-1 overflow-hidden bg-line">
        <div
          className="h-full origin-left bg-cobalt transition-transform duration-300 ease-[var(--ease-out)]"
          style={{ transform: `scaleX(${(index + 1) / TOTAL})` }}
        />
      </div>

      <form onSubmit={next} noValidate className="flex flex-1 flex-col">
        <div key={q.id} className="mx-auto w-full max-w-[688px] flex-1 px-6 pb-6 pt-8 motion-safe:animate-[stagger-in_240ms_var(--ease-out)_both] lg:pt-24">
          <fieldset aria-describedby={describedBy}>
            <legend className="w-full">
              <h1 ref={headingRef} tabIndex={-1} className="t-h2 text-ink outline-none">
                {q.title}
              </h1>
            </legend>
            {q.tag && (
              <p id={tagId} className="t-eyebrow mt-4 text-cobalt">
                {q.tag}
              </p>
            )}
            <p id={helpId} className={`t-small text-muted ${q.tag ? 'mt-2' : 'mt-4'}`}>
              {q.help}
            </p>
            <div className="mt-4 flex flex-col gap-3">
              {q.options.map((o) => (
                <label key={o.value} className="radio-card">
                  <input type="radio" name={q.id} value={o.value} checked={chosen === o.value} onChange={() => choose(o.value)} />
                  <span className="radio-dot" aria-hidden="true" />
                  <span className="flex flex-col gap-1">
                    <span className="t-body text-ink">{o.label}</span>
                    {o.detail && <span className="t-small text-muted">{o.detail}</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <p id={errorId} role="alert" className="field-error mt-3 empty:hidden">
            {error ?? ''}
          </p>
        </div>

        <div className="mx-auto flex w-full max-w-[688px] items-center gap-3 px-6 pb-8 pt-4 lg:justify-between lg:pb-16">
          <button type="button" onClick={back} className="btn btn-soft flex-1 lg:flex-none">
            Back
          </button>
          <button type="submit" className="btn btn-primary flex-1 lg:flex-none">
            {editing ? 'Save and see my size' : last ? 'See my size' : q.optional && !chosen ? 'Skip' : 'Next'}{' '}
            <span className="btn-arrow" aria-hidden="true">
              →
            </span>
          </button>
        </div>
      </form>
    </section>
  );
}

// ─── Start (Figma 54:1590 / 54:1529) ─────────────────────────────────────────

function Start({
  headingRef,
  onStart,
  onSeeResult,
  resumeAt,
  onResume,
  doneSize,
  returnTo,
}: {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onStart: () => void;
  onSeeResult: () => void;
  /** The question she left on (0-based), when she can carry on. */
  resumeAt: number | null;
  onResume: () => void;
  doneSize: string | null;
  returnTo: ReturnTo | null;
}) {
  return (
    <section className="container-site flex flex-col gap-5 pb-12 pt-6 lg:flex-row lg:items-center lg:justify-center lg:gap-24 lg:pb-[120px] lg:pt-24">
      <div className="flex flex-col gap-5 lg:w-[560px] lg:shrink-0 lg:gap-6">
        <p className="t-eyebrow text-coral-deep">Fit quiz</p>
        <h1 ref={headingRef} tabIndex={-1} className="t-h1 text-ink outline-none">
          Find your fit in {TOTAL} questions
        </h1>
        <p className="measure text-[16px] leading-[1.65] text-muted lg:text-[19px] lg:leading-[1.6]">
          No tape measure. Answer {TOTAL} quick questions and get your size for every YAFE piece, with a fit note like ‘runs fitted
          in the shoulders’.
        </p>
        <ul className="flex flex-col gap-2 text-[14px] leading-[1.5] text-ink lg:gap-2.5 lg:text-[16px] lg:leading-[1.65]">
          <li>
            <span aria-hidden="true">— </span>
            {TOTAL} questions, no tape measure
          </li>
          <li>
            <span aria-hidden="true">— </span>
            Asks where you need room, not just your size
          </li>
          <li>
            <span aria-hidden="true">— </span>
            {returnTo ? `Then back to the ${returnTo.name}, in your size` : 'Your size shows on every piece'}
          </li>
        </ul>
        {resumeAt !== null ? (
          // Left part-way: carry on where she was, or start from question 1.
          <div className="flex flex-col items-start gap-5 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-6 lg:gap-y-2">
            <button type="button" onClick={onResume} className="btn btn-primary w-full lg:w-auto">
              Carry on from question {resumeAt + 1} <span className="btn-arrow" aria-hidden="true">→</span>
            </button>
            <div className="flex flex-wrap gap-x-6">
              <button type="button" onClick={onStart} className="btn btn-text">
                Start again
              </button>
              {doneSize && (
                <button type="button" onClick={onSeeResult} className="btn btn-text">
                  See your last result: size {doneSize}
                </button>
              )}
            </div>
          </div>
        ) : (
        <div className="flex flex-col items-start gap-5 lg:flex-row lg:items-center lg:gap-6">
          <button type="button" onClick={onStart} className="btn btn-primary w-full lg:w-auto">
            {doneSize ? 'Retake the quiz' : 'Start the quiz'} <span className="btn-arrow" aria-hidden="true">→</span>
          </button>
          {doneSize ? (
            <button type="button" onClick={onSeeResult} className="btn btn-text">
              See your result: size {doneSize}
            </button>
          ) : returnTo ? (
            <Link href={returnTo.href} className="btn btn-text">
              Back to the {returnTo.name}
            </Link>
          ) : (
            <Link href="/shop" className="btn btn-text">
              Shop without it
            </Link>
          )}
        </div>
        )}
      </div>
      <div className="order-first w-full lg:order-none lg:w-[560px] lg:shrink-0">
        <GlowBlock src="/brand/illustrations/mannequin.png" size="small" className="lg:hidden" preload />
        <GlowBlock src="/brand/illustrations/mannequin.png" size="large" className="hidden lg:block" />
      </div>
    </section>
  );
}

// ─── Result (Figma 55:1765 / 55:1662) ────────────────────────────────────────

function Result({
  headingRef,
  onRetake,
  onEdit,
  returnTo,
}: {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onRetake: () => void;
  onEdit: () => void;
  returnTo: ReturnTo | null;
}) {
  const { fitProfile } = useApp();
  const picks = pickForFit(fitProfile.answers);
  const shown = CATEGORY_ORDER.filter((c) => fitProfile.sizes[c]);
  // Why sizes moved from her usual one (only where the reason matches the
  // size she was given), and which kinds stayed at it.
  const reasons = fitReasons(fitProfile.answers).filter((r) => fitProfile.sizes[r.category] === r.size);
  const usual = fitProfile.answers['usual-size'];
  const moved = new Set(reasons.map((r) => r.category));
  const same = shown.filter((c) => !moved.has(c) && fitProfile.sizes[c] === usual);
  const returnProduct = returnTo ? getProductById(returnTo.productId) : undefined;
  const returnSize = returnProduct ? sizeForProduct(fitProfile, returnProduct) : null;

  return (
    <section className="container-site pb-12 pt-6 lg:pb-24 lg:pt-20">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-16">
        {/* Your fit panel. Small text is ink, not muted or coral: those fall
            under 4.5:1 on the mist ground. */}
        <div className="flex flex-col gap-4 rounded-lg bg-mist p-6 lg:w-[520px] lg:shrink-0">
          <p className="t-eyebrow text-ink">Your fit</p>
          <div className="flex flex-col gap-2">
            <h1 ref={headingRef} tabIndex={-1} className="t-display-italic text-ink outline-none">
              Your size: {fitProfile.baseSize ?? '…'}
            </h1>
            <p className="t-small text-ink">A starting point from your answers, not measurements. Check the fit note on each piece.</p>
          </div>
          {/* Each size opens that kind of piece in the shop. */}
          <ul className="flex flex-wrap gap-2" aria-label="Your size by type of piece">
            {shown.map((c) => (
              <li key={c}>
                <Link
                  href={shopHrefFor(c)}
                  className="t-nav inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-ink transition-colors duration-150 hover:border-ink"
                >
                  {c} · {fitProfile.sizes[c]}
                  <span className="sr-only">: shop {c.toLowerCase()}</span>
                  <Icon name="arrow-right" size={16} className="text-muted" />
                </Link>
              </li>
            ))}
          </ul>
          {usual && (reasons.length > 0 || same.length > 0) && (
            <div className="flex flex-col gap-1.5">
              <h2 className="t-eyebrow text-cobalt">Why these sizes</h2>
              <ul className="t-small flex flex-col gap-1 text-ink">
                {reasons.map((r) => (
                  <li key={r.category}>
                    {r.category} {r.size}, a size {r.direction} from your usual {r.usual}: {r.reason}.
                  </li>
                ))}
                {same.length > 0 && (
                  <li>
                    {same.length === shown.length
                      ? `All ${same.length === 4 ? 'four' : same.length} match your usual size, ${usual}.`
                      : `${listOf(same)} stay at your usual ${usual}.`}
                  </li>
                )}
              </ul>
            </div>
          )}
          <p className="t-small text-ink">
            It&apos;s saved in this browser, and your size now shows on every piece in the shop.
          </p>
          <PreviewNote onTint>Our own quiz stands in for a sizing partner for now. Your answers stay in this browser.</PreviewNote>
          {returnTo ? (
            <>
              {/* Started from a piece: going back to it is the main action. */}
              <Link href={returnTo.href} className="btn btn-primary btn-block whitespace-normal text-center">
                <span>
                  {returnProduct && returnSize && !isCutIn(returnProduct, returnSize)
                    ? `Back to ${returnTo.name}`
                    : `Back to ${returnTo.name} in your size${returnSize ? ` (${returnSize})` : ''}`}
                </span>
                <span className="btn-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
              <Link href="/shop" className="btn btn-soft btn-block">
                Shop in your size
              </Link>
            </>
          ) : (
            <Link href="/shop" className="btn btn-primary btn-block">
              Shop in your size <span className="btn-arrow" aria-hidden="true">→</span>
            </Link>
          )}
          <Link href="/account" className="btn btn-soft btn-block">
            Save my fit
          </Link>
          <div className="flex flex-wrap gap-x-6">
            <button type="button" onClick={onRetake} className="btn btn-text">
              Retake the quiz
            </button>
            <button type="button" onClick={onEdit} className="btn btn-text">
              Edit answers
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-5">
          <h2 className="t-h3 text-ink">Fit notes for Drop 01</h2>
          <ul className="flex flex-col gap-5">
            {products.map((p) => {
              const size = sizeForProduct(fitProfile, p);
              return (
                <li key={p.id} className="flex flex-col gap-1">
                  <p className="t-body text-ink">
                    <Link href={`/shop/${p.id}`} className="link-quiet">
                      {p.name}
                    </Link>
                    {size && (
                      <span className="text-muted">
                        {isCutIn(p, size) ? ` · your size ${size}` : ` · not cut in ${size}`}
                      </span>
                    )}
                  </p>
                  <p className="t-small text-muted">{p.sizeInsight}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-4 lg:mt-16 lg:gap-8">
        <h2 className="font-serif text-[24px] leading-[1.2] text-ink lg:text-[40px] lg:leading-[1.15]">Picked for your fit</h2>
        <ul className="hide-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-4 overflow-x-auto px-[var(--gutter)] pb-2 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0 lg:pb-0">
          {picks.map((p) => (
            <li key={p.id} className="w-[300px] shrink-0 snap-start lg:w-auto">
              <ProductCard product={p} sizes="(min-width: 1024px) 23vw, 300px" yourSize={sizeForProduct(fitProfile, p)} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ─── Review: her answers, each one changeable (Mobbin pass) ──────────────────

function Review({
  headingRef,
  onChange,
  onBack,
}: {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onChange: (index: number) => void;
  onBack: () => void;
}) {
  const { fitProfile } = useApp();

  return (
    <section className="mx-auto flex w-full max-w-[688px] flex-col gap-4 px-6 pb-12 pt-8 lg:pb-24 lg:pt-20">
      <p className="t-eyebrow text-coral-deep">Fit quiz</p>
      <h1 ref={headingRef} tabIndex={-1} className="t-h2 text-ink outline-none">
        Your answers
      </h1>
      <p className="t-small text-muted">Change any answer and we&apos;ll work out your size again.</p>
      <dl className="mt-2 border-t border-line">
        {fitQuizQuestions.map((q, i) => {
          const answer = q.options.find((o) => o.value === fitProfile.answers[q.id]);
          return (
            <div key={q.id} className="flex items-center justify-between gap-4 border-b border-line py-3">
              <div className="flex min-w-0 flex-col gap-0.5">
                <dt className="t-small text-muted">{q.title}</dt>
                <dd className="t-body text-ink">{answer ? (answer.detail && q.id === 'usual-size' ? `${answer.label} · ${answer.detail}` : answer.label) : 'Skipped'}</dd>
              </div>
              <button type="button" onClick={() => onChange(i)} className="btn btn-text shrink-0" aria-label={`Change: ${q.title}`}>
                Change
              </button>
            </div>
          );
        })}
      </dl>
      <button type="button" onClick={onBack} className="btn btn-soft mt-4 self-start">
        Back to my result
      </button>
    </section>
  );
}
