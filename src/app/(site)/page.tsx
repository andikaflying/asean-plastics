import type { Metadata } from 'next';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { HomeHero } from '@/components/features/home/HomeHero';
import { PixelBlastBackgroundLoader } from '@/components/common/PixelBlastBackgroundLoader';
import { HomeIntro } from '@/components/features/home/HomeIntro';
import { WhatWeOffer } from '@/components/features/home/WhatWeOffer';
import { KnowledgeHubSection } from '@/components/features/home/KnowledgeHubSection';
import { PartnershipsSection } from '@/components/features/home/PartnershipsSection';
import { TrainingSection } from '@/components/features/home/TrainingSection';
import { OpportunitiesSection } from '@/components/features/home/OpportunitiesSection';
import { NewsSection } from '@/components/features/home/NewsSection';
import { getHomepageContent } from '@/server/data/homepage';

export const metadata: Metadata = {
  title: 'ASEAN Plastics Knowledge Platform',
  description:
    'Uniting Southeast Asia to end marine plastic pollution through shared research, hands-on training, and cross-border collaboration.',
};

export default async function HomePage() {
  const { newsArticles, resources } = await getHomepageContent();

  return (
    <>
      <div className="relative isolate overflow-hidden bg-linear-to-b from-blue-50 from-80% to-white to-98%">
        <PixelBlastBackgroundLoader className="absolute inset-0 -z-20" />
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 -z-10 h-[26rem] w-[64%] rounded-bl-[1rem] bg-blue-500 sm:h-[32rem] lg:h-[51rem]"
        />
        <Container className="pt-10 pb-6 sm:pt-14 lg:pt-26 lg:pb-12">
          <HomeHero />
          <HomeIntro />
        </Container>
      </div>
      <Section tone="cream" className="lg:pb-10">
        <WhatWeOffer />
      </Section>
      <KnowledgeHubSection resources={resources} />
      <PartnershipsSection />
      <TrainingSection />
      <Section tone="cream" className="py-12 sm:py-16 lg:py-24">
        <OpportunitiesSection />
      </Section>
      <Container className="py-10 sm:py-14 lg:py-24">
        <NewsSection articles={newsArticles} />
      </Container>
    </>
  );
}
