import PopUpHero from "@/components/hero/PopUpHero";
import InvitationSection from "@/components/invitation/InvitationSection";
import CelebrationsSection from "@/components/celebrations/CelebrationsSection";
import MomentsSection from "@/components/moments/MomentsSection";

export default function Home() {
  return (
    <main>
      <PopUpHero />
      <InvitationSection />
      <CelebrationsSection />
      <MomentsSection />
    </main>
  );
}
