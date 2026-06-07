import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { HowItWorks } from "@/components/how-it-works"
import { TrustScoreSection } from "@/components/trust-score-section"
import { CampaignsSection } from "@/components/campaigns-section"
import { FAQSection } from "@/components/faq-section"
import { Footer } from "@/components/footer"

export default function Page() {
  return (
    <main className="min-h-screen bg-background">
      <Header />
      <HeroSection />
      <HowItWorks />
      <TrustScoreSection />
      <CampaignsSection />
      <FAQSection />
      <Footer />
    </main>
  )
}
