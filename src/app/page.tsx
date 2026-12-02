import Hero from '@/components/home/Hero';
import Ticker from '@/components/home/Ticker';
import { DiaryPrompt, FitQuizPrompt, Founder, InsidersPrompt, NextDropLine, OnTheJob, TheDrop } from '@/components/home/Sections';

// Home: Figma "1 · Home · The Rail" (desktop 44:944, phone 44:610), with the
// "Dress for…" hero in place of the rail scene. Mobbin notes #7: a Drop 01
// row right under the hero (before the ticker and the quiz card), then one
// slim line about the next drop.
export default function Home() {
  return (
    <>
      <Hero />
      <TheDrop />
      <Ticker />
      <NextDropLine />
      <FitQuizPrompt />
      <InsidersPrompt />
      <DiaryPrompt />
      <OnTheJob />
      <Founder />
    </>
  );
}
