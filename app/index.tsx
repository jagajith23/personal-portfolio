"use client";

import About from "@/components/about";
import Hero from "@/components/hero";
import CareerSection from "@/components/intro/career/career-section";
import Navbar from "@/components/navigation/navbar";
import Skills from "@/components/skills";
import Lenis from "@studio-freight/lenis";
import { useEffect } from "react";
import ProjectSection from "@/components/projects";
import Footer from "@/components/footer";
import MemeTrail from "@/components/meme-trail";
import { DesignProvider } from "@/components/design-provider";
import FunZone from "@/components/fun/fun-zone";
import { setScrollEngine } from "@/lib/scroll-engine";

const Index = () => {
    useEffect(() => {
        // Smooth scroll is decoration; native scrolling for reduced motion.
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
            return;

        const lenis = new Lenis();
        setScrollEngine(lenis);
        let frame = 0;

        const raf = (time: number) => {
            lenis.raf(time);
            frame = requestAnimationFrame(raf);
        };

        frame = requestAnimationFrame(raf);

        return () => {
            cancelAnimationFrame(frame);
            setScrollEngine(null);
            lenis.destroy();
        };
    }, []);

    return (
        <DesignProvider>
            <div className="w-screen bg-black">
                <a href="#main" className="skip-link">
                    Skip to content
                </a>
                <Navbar />
                <main id="main" tabIndex={-1} className="outline-none">
                    <Hero />
                    <About />
                    <CareerSection />
                    <ProjectSection />
                    <Skills />
                    <MemeTrail />
                </main>
                <Footer />
            </div>
            <FunZone />
        </DesignProvider>
    );
};

export default Index;
