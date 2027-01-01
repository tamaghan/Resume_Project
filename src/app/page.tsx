import { Arts } from "@/components/gallery/Arts";
import { GalleryProvider } from "@/components/gallery/GalleryContext";
import { Photography } from "@/components/gallery/Photography";
import { HeroSection } from "@/components/hero/HeroSection";
import { Nav } from "@/components/nav/Nav";
import { SideRails } from "@/components/nav/SideRails";
import { Certifications } from "@/components/certifications/Certifications";
import { Contact } from "@/components/contact/Contact";
import { Education } from "@/components/education/Education";
import { Experience } from "@/components/experience/Experience";
import { Projects } from "@/components/projects/Projects";
import { Skills } from "@/components/skills/Skills";
import { Backdrop } from "@/components/backdrop/Backdrop";

export default function Home() {
  return (
    <GalleryProvider>
      <Backdrop behindHero />
      <Nav />
      <main>
        <HeroSection />
        <Arts />
        <Education />
        <Skills />
        <Photography />
        <Experience />
        <Projects />
        <Certifications />
        <Contact />
      </main>
      <SideRails />
    </GalleryProvider>
  );
}
