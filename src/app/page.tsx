import { Arts } from "@/components/gallery/Arts";
import { GalleryProvider } from "@/components/gallery/GalleryContext";
import { Photography } from "@/components/gallery/Photography";
import { HeroSection } from "@/components/hero";
import { Nav } from "@/components/nav/Nav";
import { SideRails } from "@/components/nav/SideRails";
import { Certifications } from "@/components/sections/Certifications";
import { Contact } from "@/components/sections/Contact";
import { Education } from "@/components/sections/Education";
import { Experience } from "@/components/sections/Experience";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { Backdrop } from "@/components/ui/Backdrop";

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
