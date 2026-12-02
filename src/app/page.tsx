import Hero from '@/components/home/Hero';
import { ArrivesSection, DropRail, FitSection, InsidersSection, Ticker, WeekSection } from '@/components/home/Sections';

export default function Home() {
  return (
    <>
      <Hero />
      <Ticker />
      <DropRail />
      <FitSection />
      <WeekSection />
      <InsidersSection />
      <ArrivesSection />
    </>
  );
}
