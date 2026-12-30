import HeroSection from '@/components/landing/HeroSection.jsx';
import FeaturesSection from '@/components/landing/FeaturesSection.jsx';
import HowItWorksSection from '@/components/landing/HowItWorksSection.jsx';
import GesturesGuideSection from '@/components/landing/GesturesGuideSection.jsx';
import CtaSection from '@/components/landing/CtaSection.jsx';

function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <GesturesGuideSection />
      <CtaSection />
    </>
  );
}

export default HomePage;
