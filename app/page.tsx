// app/page.tsx
import { Navbar } from "@/components/layout/navbar";
import { HeroPartnership } from "@/components/sections/partnership/hero-partnership";
import { Avaliacoes } from "@/components/sections/partnership/avaliacoes";
import { ServicosHome } from "@/components/sections/partnership/servicos-home";
import { ProjectsCases } from "@/components/sections/partnership/projects-cases";
import { HowItWorksSection } from "@/components/sections/partnership/how-it-works";
import { BlogHome } from "@/components/sections/partnership/blog-home";
import { AboutPartnership } from "@/components/sections/partnership/about-partnership";
import { FAQSection } from "@/components/sections/partnership/faq-section";
import { ContactPartnership } from "@/components/sections/partnership/contact-partnership";
import { Footer } from "@/components/layout/footer";

export const metadata = {
  alternates: { canonical: "/" },
};

// Montada a cada visita: os posts no ar dependem da agenda, que fica no banco do servidor e não existe na hora do build.
// Com a versão de build guardada, o site ficava sem os posts por cerca de 5 minutos depois de cada deploy.
export const dynamic = "force-dynamic";

/** Home para clientes. Experiência, habilidades e educação ficam só no /resume. */
export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <HeroPartnership />
        <Avaliacoes />
        <ServicosHome />
        <ProjectsCases />
        <HowItWorksSection />
        <BlogHome />
        <AboutPartnership />
        <FAQSection />
        <ContactPartnership />
      </main>
      <Footer />
    </>
  );
}
