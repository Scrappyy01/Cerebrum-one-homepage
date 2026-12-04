'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Navbar from './components/Navbar';
import HeroCarousel from './components/HeroCarousel';
import Overview from './components/Overview';
import DigitalWorld from './components/DigitalWorld';
import ResponsibleDesign from './components/ResponsibleDesign';
import Timeline from './components/Timeline';
import HaveYourSay from './components/HaveYourSay';
import AskQuestion from './components/AskQuestion';
import StayConnectedForm from './components/StayConnectedForm';
import FormDisclosure from './components/FormDisclosure';
import SectionHeader from './components/SectionHeader';
import Footer from './components/Footer';
import ChatWidget from './components/ChatWidget';
import { SECTIONS, type SectionId } from './content/site';
// The hero keeps the same look in both themes: white text with dark shadows over the darkened photo
const HERO_SHADOW_LG = '0 0 30px rgba(0,0,0,0.8), 0 4px 15px rgba(0,0,0,0.9)';
const HERO_SHADOW_MD = '0 0 20px rgba(0,0,0,0.8), 0 2px 10px rgba(0,0,0,0.9)';

const goTo = (i: number) => document.getElementById(SECTIONS[i].id)?.scrollIntoView({ behavior: 'smooth' });

export default function Home() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  // Content renders fully visible until JavaScript has loaded, so the page still works if scripts fail.
  // Once ready, only sections below the fold are hidden and revealed on scroll.
  const [revealReady, setRevealReady] = useState(false);

  useEffect(() => {
    const sections = SECTIONS.map(({ id }) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);

    const frame = requestAnimationFrame(() => {
      const inView: Record<string, boolean> = {};
      for (const el of sections) {
        if (el.getBoundingClientRect().top < window.innerHeight) inView[el.id] = true;
      }
      setVisible((prev) => ({ ...prev, ...inView }));
      setRevealReady(true);
    });

    // Active slide: whichever section crosses the middle of the viewport
    const activeObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSlide(SECTIONS.findIndex((s) => s.id === entry.target.id));
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );

    // Reveal-on-scroll: once a section enters the top 75% of the viewport it stays revealed
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          setVisible((prev) => ({ ...prev, [entry.target.id]: true }));
          revealObserver.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -25% 0px' },
    );

    sections.forEach((el) => {
      activeObserver.observe(el);
      revealObserver.observe(el);
    });
    return () => {
      cancelAnimationFrame(frame);
      activeObserver.disconnect();
      revealObserver.disconnect();
    };
  }, []);

  const reveal = (id: SectionId) => (delay = '') =>
    `transition-all duration-1000 ease-out ${delay} ${
      !revealReady || visible[id] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
    }`;

  const section = 'flex min-h-screen items-center justify-center px-5 pt-32 pb-16 sm:px-8';

  return (
    <>
      <Navbar activeId={SECTIONS[activeSlide]?.id} />

      <div className="fixed inset-0 -z-10 bg-brand-bg">
        <div className="absolute inset-0 bg-linear-to-b from-black/40 via-transparent to-black/60" />
      </div>

      {/* Section indicators */}
      <div className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-4 2xl:flex">
        {SECTIONS.map((s, i) => (
          <button
            key={s.id}
            onClick={() => goTo(i)}
            aria-label={`Go to ${s.label}`}
            aria-current={activeSlide === i}
            className="group flex cursor-pointer items-center justify-end gap-3"
          >
            {/* White on the dark theme, logo navy on the light theme */}
            <span
              className={`text-xs uppercase tracking-widest text-onaccent transition-opacity duration-300 light:text-[#0b2f6b] ${
                activeSlide === i ? 'font-medium opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}
            >
              {s.label}
            </span>
            <span
              className={`block h-3 w-3 rounded-full border border-onaccent transition-all duration-300 light:border-[#0b2f6b] ${
                activeSlide === i ? 'scale-125 bg-onaccent light:bg-[#0b2f6b]' : 'bg-transparent'
              }`}
            />
          </button>
        ))}
      </div>

      <main className="overflow-x-clip text-white">
        {/* Home: swap the carousel for the full-width animated architectural render when it is supplied */}
        <section id="home" className="relative flex min-h-screen flex-col items-center justify-center px-8 pt-32 pb-24 text-center">
          <HeroCarousel />
          {/* The brain adds height above the title, so the top margin is reduced to keep the title where it was */}
          <div className="relative z-10 mt-3 flex flex-col items-center">
            {/* Brain size: h-64 w-64 = 256px on mobile, md:h-104 md:w-104 = 416px from tablet up (keep `sizes` in step) */}
            <div className="relative -mb-6 h-64 w-64 md:-mb-20 md:h-104 md:w-104" aria-hidden="true">
              {/* White brain with the blue shimmer, the same in both themes (the hero is always dark) */}
              <Image src="/brain-icon.webp" alt="" fill priority sizes="(min-width: 768px) 416px, 256px" className="brain-glow object-contain" />
              <span className="brain-shimmer absolute inset-0" />
            </div>
            <h1
              className="text-4xl font-light tracking-[0.25em] text-onaccent sm:text-5xl md:text-7xl"
              style={{ textShadow: HERO_SHADOW_LG, animation: 'text-glow 6s ease-in-out infinite' }}
            >
              FORTIS CEREBRUM ONE
            </h1>
            <p className="mt-6 text-lg tracking-widest text-[#5cb0ff] md:text-2xl" style={{ textShadow: HERO_SHADOW_MD }}>
              Powering our digital future
            </p>
            <p className="mt-4 max-w-xl text-base text-onaccent/90 md:text-lg" style={{ textShadow: HERO_SHADOW_MD }}>
              A proposed next generation data centre at Stapylton, in the Northern Gold Coast.
            </p>
          </div>

          <button
            onClick={() => goTo(1)}
            aria-label="Scroll to next section"
            className="animate-bounce-arrow absolute bottom-6 left-1/2 -translate-x-1/2 cursor-pointer text-[#5cb0ff]"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </section>

        <section id="overview" className={section}>
          <Overview reveal={reveal('overview')} />
        </section>

        <section id="digital-world" className={section}>
          <DigitalWorld reveal={reveal('digital-world')} />
        </section>

        <section id="responsible-design" className={section}>
          <ResponsibleDesign reveal={reveal('responsible-design')} />
        </section>

        <section id="timeline" className={section}>
          <Timeline reveal={reveal('timeline')} />
        </section>

        {/* Full-width photo band. It is only as tall as its text, so the photo is not zoomed in */}
        <section id="have-your-say" className="theme-dark text-white relative flex items-center justify-center overflow-hidden px-5 py-24 sm:px-8 md:py-32">
          <Image
            src="/Have your say_01.png"
            alt=""
            aria-hidden="true"
            fill
            sizes="100vw"
            className="object-cover object-[100%_55%]"
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.45), rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.55))' }}
            aria-hidden="true"
          />
          <div className="relative w-full max-w-3xl text-center">
            <SectionHeader title="Have your say" reveal={reveal('have-your-say')} centered highlight>
              <p>We would love to hear from you. Please complete the following survey.</p>
            </SectionHeader>
            <FormDisclosure sectionId="have-your-say" label="Have your say" className={`mt-8 ${reveal('have-your-say')('delay-300')}`}>
              <HaveYourSay />
            </FormDisclosure>
          </div>
        </section>

        <section id="ask-a-question" className={section}>
          <div className="w-full max-w-3xl text-center">
            <SectionHeader title="Ask a question" reveal={reveal('ask-a-question')}>
              <p className="text-brand-accent-light">Have a question? We&apos;re here to help.</p>
              <p>
                We understand that a hyperscale data centre is a relatively new type of infrastructure for many people. You
                may have questions about how it operates, why Stapylton has been selected, how much electricity it
                requires, how cooling works or what the development could mean for the surrounding community.
              </p>
              <p>
                Our interactive project information assistant is designed to help you find answers. Ask a question in your
                own words and explore information about Fortis Cerebrum One, its proposed design, environmental
                considerations and development process.
              </p>
            </SectionHeader>
            <AskQuestion className={`mt-8 ${reveal('ask-a-question')('delay-300')}`} />
          </div>
        </section>

        {/* Full-width photo band behind the whole section. It is darkened so the text stays readable in both themes */}
        <section id="stay-connected" className={`theme-dark text-white relative overflow-hidden ${section}`}>
          <Image
            src="/Stay connected.png"
            alt=""
            aria-hidden="true"
            fill
            sizes="100vw"
            className="object-cover object-[85%_55%]"
          />
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.45), rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.55))" }}
            aria-hidden="true"
          />
          <div className="relative w-full max-w-2xl text-center">
            <SectionHeader title="Stay connected" reveal={reveal('stay-connected')} highlight>
              <p>We want to keep our community informed as Fortis Cerebrum One progresses.</p>
              <p>
                Register below to receive updates about the proposed development, including community consultation
                opportunities, planning milestones and other important project news.
              </p>
            </SectionHeader>
            <FormDisclosure sectionId="stay-connected" label="Register for updates" className={`mt-8 ${reveal('stay-connected')('delay-300')}`}>
              <StayConnectedForm />
            </FormDisclosure>
          </div>
        </section>
      </main>

      <Footer />
      <ChatWidget />
    </>
  );
}
