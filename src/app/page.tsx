import { HeroSection } from "@/components/home/hero-section";
import { FeaturedDoctorsSection } from "@/components/home/featured-doctors";
import { DepartmentsSection } from "@/components/home/departments-section";
import { HowItWorksSection } from "@/components/home/how-it-works";
import { WhyCareSyncSection } from "@/components/home/why-caresync";
import { TrustMetricsSection } from "@/components/home/trust-metrics";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturedDoctorsSection />
      <DepartmentsSection />
      <HowItWorksSection />
      <WhyCareSyncSection />
      <TrustMetricsSection />
    </>
  );
}
