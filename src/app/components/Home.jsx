import { useState, useRef } from "react";
import { Link } from "react-router";
import { motion, useScroll, useTransform, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import {
  Search, Target, Rocket, Palette, Code2, Megaphone, Monitor, Star, ChevronRight,
  MonitorSmartphone,
  Globe, ArrowRight,
  Lightbulb,
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Counter } from "./Counter";
import officeSpaceDesktop from "../../images/Office space.webp";
import officeSpaceMobile from "../../images/mobile.webp";
import brandingImage from "../../images/Branding new.webp";
import uiuxImage from "../../images/UI UX new.webp";
import seoImage from "../../images/SEO new.webp";
import socialImage from "../../images/Social media new.webp";
import webDevImage from "../../images/WEB DEV new.webp";
import strategyImage from "../../images/Strategy new.webp";
import Img1 from "../../images/P4.webp";
import Img2 from "../../images/P2.webp";
import Img3 from "../../images/P3.webp";
import Img4 from "../../images/P5.webp";
import Img5 from "../../images/P1.webp";
import Img6 from "../../images/P6.webp";
import Img7 from "../../images/P7.webp";
import ctaBackground from "../../images/Image.webp"


const serviceImages = {
  branding: brandingImage,
  uiux: uiuxImage,
  seo: seoImage,
  social: socialImage,
  webdev: webDevImage,
  strategy: strategyImage
};

const MotionLink = motion.create(Link);

const C = {
  dark: "#0D1B2A",
  secondary: "#1B263B",
  accent: "#4E739A",
  support: "#C5D2E2",
  light: "#FFFFFF",
};

const sora = { fontFamily: "'Sora', sans-serif" };

/* ─── shared helpers ─── */
function AccentDot() {
  return <span style={{ color: C.accent }}>.</span>;
}

function SectionTag({ children }) {
  return (
    <p style={{
      ...sora, color: C.support, fontSize: 11, fontWeight: 700,
      letterSpacing: "0.18em", textTransform: "uppercase",
      display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
      marginBottom: 20,
    }}>
      <span style={{ display: "inline-block", width: 28, height: 1.5, backgroundColor: C.accent }} />
      {children}
      <span style={{ display: "inline-block", width: 28, height: 1.5, backgroundColor: C.accent }} />
    </p>
  );
}

/* ─── portfolio items ─── */
const portfolio = [
  { bg: C.secondary, img: Img1 },
  { bg: "#101D2C", img: Img2 },
  { bg: "#1B263B", img: Img3 },
  { bg: "#101D2C", img: Img4 },
  { bg: "#1B263B", img: Img7 },
  { bg: C.secondary, img: Img5 },
  { bg: "#1B263B", img: Img6 },

];

/* ─── testimonials ─── */
const testimonials = [
  { name: "Sarah Mitchell", role: "CEO, TechVault Inc.", text: "LorinzaZenix transformed our digital presence completely. World-class brand identity that truly speaks to our audience.", stars: 5 },
  { name: "James Okoye", role: "Founder, NovaPay", text: "The UI/UX team crafted an experience our users love. Conversion rate jumped 65% after the redesign. Phenomenal work.", stars: 5 },
  { name: "Priya Sharma", role: "Marketing Director, GreenLeaf", text: "Working with LorinzaZenix was a game-changer. They understand modern digital landscape and deliver real, measurable results.", stars: 5 },
];

const servicesList = [
  {
    num: "01",
    title: "BRANDING",
    cat: "IDENTITY & VISION",
    desc: "Identity, tone, positioning — built to be remembered.",
    link: "/services#s3",
    key: "branding"
  },
  {
    num: "02",
    title: "UI / UX DESIGN",
    cat: "DIGITAL EXPERIENCE",
    desc: "Interfaces that remove friction and earn trust.",
    link: "/services#s0",
    key: "uiux"
  },
  {
    num: "03",
    title: "SEO",
    cat: "GROWTH MARKETING",
    desc: "Visibility that grows steadily, without overspending.",
    link: "/services#s4",
    key: "seo"
  },
  {
    num: "04",
    title: "SOCIAL MEDIA",
    cat: "BRAND ENGAGEMENT",
    desc: "Content that shows up consistently and means something.",
    link: "/services#s5",
    key: "social"
  },
  {
    num: "05",
    title: "DEVELOPMENT",
    cat: "ENGINEERING",
    desc: "Websites built fast, built clean, built to perform.",
    link: "/services#s1",
    key: "webdev"
  },
  {
    num: "06",
    title: "STRATEGY",
    cat: "BUSINESS ROADMAP",
    desc: "A clear direction before any execution begins.",
    link: "/services",
    key: "strategy"
  }
];

export function Home() {
  const [activeService, setActiveService] = useState(0);
  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 800], [0, 160]);

  const [activeImage, setActiveImage] = useState(null);

  const heroRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const bgYImage = useTransform(smoothProgress, [0, 1], ["-8%", "8%"]);
  const textY = useTransform(smoothProgress, [0, 1], ["0%", "15%"]);

  // Parallax tilt motion values
  const mouseX = useMotionValue(250);
  const mouseY = useMotionValue(230);

  const springConfig = { damping: 30, stiffness: 220, mass: 0.5 };

  // Parallax tilt transforms: subtle 2 degrees
  const tiltX = useSpring(useTransform(mouseY, [0, 460], [2, -2]), springConfig);
  const tiltY = useSpring(useTransform(mouseX, [0, 500], [-2, 2]), springConfig);

  const scrollToNextSection = () => {
    const heroHeight = heroRef.current?.offsetHeight || window.innerHeight;
    window.scrollTo({
      top: heroHeight,
      behavior: "smooth",
    });
  };

  const handlePanelMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handlePanelMouseLeave = () => {
    mouseX.set(250);
    mouseY.set(230);
  };

  // Premium, luxury-style typography variants
  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.08,
      }
    }
  };

  const headingVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 1.0,
        ease: "easeOut",
      }
    }
  };

  const subheadingVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.7,
        ease: "easeOut",
      }
    }
  };

  const paragraphVariants = {
    hidden: { opacity: 0, y: 8 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut",
      }
    }
  };

  const buttonVariants = {
    hidden: { opacity: 0, scale: 0.98 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1],
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1],
      }
    }
  };

  const fadeInUp = cardVariants;
  const staggerContainer = containerVariants;

  return (
    <div style={{ backgroundColor: C.dark }}>

      {/* ══════════════════════════════════════════
          SECTION 1 — HERO  (WokWok: full-screen dark, center text)
      ══════════════════════════════════════════ */}

      <section
        ref={heroRef}
        style={{
          position: "relative",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          textAlign: "center",
          padding: "120px 24px 100px",
          backgroundColor: "#070B13",
        }}
      >
        {/* Dedicated Background Image Layer — oversized to prevent edge gaps from parallax translation */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 0,
            pointerEvents: "none",
          }}
        >
          <picture>
            <source
              media="(max-width:768px)"
              srcSet={officeSpaceMobile}
            />

            <img
              src={officeSpaceDesktop}
              alt=""
              width={1600}
              height={900}
              fetchPriority="high"
              loading="eager"
              decoding="async"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center",
                filter: "brightness(0.5) contrast(1.05)",
              }}
            />
          </picture>
        </div>

        {/* Navy Overlay & Radial Vignette Layer — combines the previous vignette
            with a soft, static color wash so we no longer need separate blurred
            "glow orb" elements to add depth. This is a single flat gradient,
            no blur filter, no animation, so it's effectively free to paint. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `
              radial-gradient(circle at 50% 45%, rgba(65, 90, 119, 0.16) 0%, rgba(3, 12, 35, 0.10) 45%, rgba(1, 8, 24, 0.55) 100%),
              linear-gradient(180deg, rgba(2, 10, 28, 0.55) 0%, rgba(3, 12, 35, 0.50) 50%, rgba(1, 8, 24, 0.45) 100%)
            `,
            zIndex: 1,
            pointerEvents: "none",
          }}
        />

        {/* Hero Content */}
        <motion.div
          style={{
            position: "relative",
            zIndex: 3,
            maxWidth: "1400px",
            y: textY,
            textAlign: "center",
            margin: "0 auto",
            width: "100%",
          }}
        >
          {/* Top tagline / Consultation request */}
          <motion.p
            style={{
              ...sora,
              color: C.support,
              fontSize: "15px",
              fontWeight: 800,
              letterSpacing: "0.25em",
              textTransform: "uppercase",
              marginBottom: "28px",
            }}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            LORINZAZENIX
          </motion.p>

          {/* Headline — single fade + slide-up reveal instead of animating
              every individual word (which previously created 10+ separate
              animated elements running on mount). */}
          <motion.h1
            className="font-playfair"
            style={{
              color: C.light,
              ...sora,
              fontSize:
                window.innerWidth < 768
                  ? "1.8rem"
                  : "clamp(2rem,3.2vw,2.6rem)",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              textTransform: "uppercase",
              marginBottom: "10px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              gap: "0.15em",
              width: "100%",
            }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <span>From the first brief to the final delivery</span>
            <span>full ownership, every time.</span>
          </motion.h1>

          {/* Subheadline (Fade-in after headline completion) */}
          <motion.p
            className="font-roboto font-semibold"
            style={{
              color: C.support,
              fontSize: "clamp(1rem, 1.8vw, 1.25rem)",
              lineHeight: 1.8,
              maxWidth: "700px",
              margin: "0 auto 44px",
            }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              delay: 0.5,
              ease: "easeOut",
            }}
          >
            One team, one direction, built around what your business actually needs.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            style={{
              display: "flex",
              gap: "16px",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.7,
              delay: 0.7,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {/* Secondary Button */}
            <MotionLink
              to="/services"
              style={{
                ...sora,
                backgroundColor: "transparent",
                color: C.light,
                padding: "14px 36px",
                textDecoration: "none",
                fontSize: "11.5px",
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                border: "1.5px solid rgba(255,255,255,0.4)",
                display: "inline-block",
                transition: "box-shadow 0.3s ease, border-color 0.3s ease, color 0.3s ease",
              }}
              whileHover={{
                scale: 1.03,
                borderColor: "#E0E1DD",
                color: "#E0E1DD",
                boxShadow: "0 0 20px rgba(224, 225, 221, 0.18)",
              }}
              transition={{ duration: 0.2 }}
            >
              SEE OUR WORK
            </MotionLink>
          </motion.div>
        </motion.div>

        {/* Scroll Indicator — clickable, smooth-scrolls to next section */}
        <motion.div
          onClick={scrollToNextSection}
          style={{
            position: "absolute",
            bottom: "36px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 3,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "6px",
            cursor: "pointer",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
          whileHover={{ opacity: 0.7 }}
        >
          <div
            style={{
              width: "1px",
              height: "40px",
              background: `linear-gradient(${C.accent}, transparent)`,
            }}
          />
          <span
            style={{
              color: C.accent,
              fontSize: "10px",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
            }}
          >
            Scroll
          </span>
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════
          SECTION 4 — INVESTMENT STATEMENT  (WokWok: light bg, large bold text)
      ══════════════════════════════════════════ */}
      <motion.section
        className="light-section"
        style={{
          backgroundColor: C.light,
          padding: "100px 32px 80px",
        }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
      >
        <div style={{ maxWidth: 1300, margin: "0 auto", textAlign: "center" }}>
          <motion.h2 className="font-playfair" style={{
            color: C.dark,
            fontSize: "clamp(1.8rem, 4.2vw, 3.2rem)",
            fontWeight: 800, lineHeight: 1.15,
            textTransform: "uppercase", letterSpacing: "-0.02em",
            marginBottom: 24,
          }}
            variants={headingVariants}
          >
            WE BUILD WHAT LASTS.
          </motion.h2>
          <motion.p style={{
            ...sora,
            color: C.dark,
            fontSize: "clamp(1.8rem, 4.2vw, 2.2rem)",
            fontWeight: 400, lineHeight: 1.15,
            letterSpacing: "-0.02em",
            marginBottom: 24,
          }}
            variants={subheadingVariants}
          >
            Strategy first, Design always.
          </motion.p>
          <motion.p className="font-roboto" style={{
            color: C.accent, fontSize: 20.5, lineHeight: 1.85,
            maxWidth: 680, margin: "0 auto",
          }}
            variants={paragraphVariants}
          >
            Trends change. Good thinking doesn't. We partner with businesses that want a digital presence built to hold up, not just launch well.
          </motion.p>
        </div>
      </motion.section>

      {/* ══════════════════════════════════════════
          SECTION 2 — DYNAMIC SERVICE SHOWCASE (Split Editorial Layout)
      ══════════════════════════════════════════ */}
      <motion.section
        style={{ backgroundColor: C.secondary, padding: "120px 32px 140px", borderTop: "1px solid rgba(255, 255, 255, 0.05)" }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
      >
        <div style={{ maxWidth: 1240, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "60px" }}>
            <motion.div variants={subheadingVariants}>
              <SectionTag>What We Do</SectionTag>
            </motion.div>
            <motion.h2
              style={{
                ...sora, color: C.light,
                fontSize: "clamp(2rem, 3.5vw, 2.2rem)",
                fontWeight: 800, textTransform: "uppercase",
                letterSpacing: "-0.02em", lineHeight: 1.15, marginBottom: 16,
              }}
              variants={headingVariants}
            >
              SIX DISCIPLINES. ONE DIRECTION
              <AccentDot />
            </motion.h2>
            <motion.p style={{ color: C.support, fontSize: 14.5, lineHeight: 1.8, maxWidth: 600, margin: "0 auto" }}
              variants={paragraphVariants}
            >
              Everything your brand needs, under one roof.
            </motion.p>
          </div>

          {/* Large Split layout */}
          <div className="grid grid-cols-[55%_45%] lg:grid-cols-12" style={{ gap: "clamp(16px, 4vw, 60px)", alignItems: "start" }}>
            {/* Left side: List of services */}
            <div className="col-span-1 lg:col-span-7" style={{ display: "flex", flexDirection: "column" }}>
              {servicesList.map(({ num, title, cat, desc, link }, idx) => {
                const isActive = activeService === idx;
                return (
                  <div
                    key={idx}
                    onMouseEnter={() => setActiveService(idx)}
                    onClick={() => setActiveService(idx)}
                    style={{
                      borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
                      padding: "clamp(12px, 2vw, 24px) 0",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                    }}
                  >
                    {/* Row Header */}
                    <div style={{ display: "flex", alignItems: "baseline", gap: "clamp(10px, 1.5vw, 20px)" }}>
                      <span style={{
                        ...sora,
                        color: isActive ? "#D4AF37" : "rgba(255, 255, 255, 0.25)",
                        fontSize: "clamp(11px, 1.2vw, 13px)",
                        fontWeight: 700,
                        letterSpacing: "0.1em",
                        transition: "color 0.3s ease",
                      }}>
                        {num}
                      </span>
                      <motion.h3
                        style={{
                          ...sora,
                          color: isActive ? C.light : "rgba(255, 255, 255, 0.35)",
                          fontSize: "clamp(1.05rem, 2.5vw, 2.3rem)",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "-0.02em",
                          margin: 0,
                          transition: "color 0.3s ease",
                        }}
                      >
                        {title}
                      </motion.h3>
                    </div>

                    {/* Expanding Description Panel */}
                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: "easeInOut" }}
                          style={{ overflow: "hidden" }}
                        >
                          <div style={{ padding: "16px 0 8px clamp(16px, 3vw, 36px)" }}>
                            <p style={{
                              ...sora,
                              color: "#D4AF37",
                              fontSize: "clamp(9.5px, 1vw, 11px)",
                              fontWeight: 700,
                              letterSpacing: "0.1em",
                              textTransform: "uppercase",
                              margin: 0,
                            }}>
                              {cat}
                            </p>
                            <p style={{
                              color: C.support,
                              fontSize: "clamp(12px, 1.3vw, 14.5px)",
                              lineHeight: "1.6",
                              margin: "12px 0 18px",
                              maxWidth: "480px",
                            }}>
                              {desc}
                            </p>
                            <Link
                              to={link}
                              style={{
                                ...sora,
                                color: "#D4AF37",
                                fontSize: "clamp(9.5px, 1vw, 11px)",
                                fontWeight: 700,
                                letterSpacing: "0.1em",
                                textTransform: "uppercase",
                                textDecoration: "none",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                transition: "all 0.2s ease",
                              }}
                              onMouseEnter={e => e.currentTarget.style.color = C.light}
                              onMouseLeave={e => e.currentTarget.style.color = "#D4AF37"}
                            >
                              VIEW DETAILS <ChevronRight size={12} />
                            </Link>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Right side: Premium Image Showcase Panel */}
            <div className="col-span-1 lg:col-span-5" style={{ position: "sticky", top: "120px" }}>
              <motion.div
                onMouseMove={handlePanelMouseMove}
                onMouseLeave={handlePanelMouseLeave}
                style={{
                  height: "clamp(200px, 35vw, 460px)",
                  // Was rgba(13,27,42,0.4) + backdropFilter blur(12px). The blur
                  // was expensive (especially on Safari) for very little visual
                  // payoff since the image fills the panel anyway. Using a solid,
                  // slightly opaque background instead keeps the look without
                  // the compositing cost.
                  backgroundColor: "#0F1D2E",
                  border: "1px solid rgba(212, 175, 55, 0.22)", // Thin gold accent border
                  borderRadius: "28px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                  overflow: "hidden",
                  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.55)", // Soft shadow
                  perspective: "1000px",
                  willChange: "transform",
                }}
                variants={cardVariants}
              >
                {/* 3D Tilt Wrapper */}
                <motion.div
                  style={{
                    width: "100%",
                    height: "100%",
                    position: "relative",
                    rotateX: tiltX,
                    rotateY: tiltY,
                    transformStyle: "preserve-3d",
                  }}
                >
                  {/* Subtle border outline */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: "28px",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      pointerEvents: "none",
                      zIndex: 5,
                    }}
                  />

                  {/* Image Gallery Showcase with Crossfade */}
                  <AnimatePresence>
                    <motion.div
                      key={`image-${activeService}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        zIndex: 2,
                        borderRadius: "28px",
                        overflow: "hidden",
                        backgroundColor: "#070B13",
                      }}
                    >
                      <img
                        src={serviceImages[servicesList[activeService].key]}
                        alt={servicesList[activeService].title}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          transformStyle: "preserve-3d",
                        }}
                      />
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </motion.div>

              {/* Showcase CTA footer (Desktop only) */}
              <div className="hidden lg:block" style={{ marginTop: "32px", textAlign: "center" }}>
                <MotionLink
                  to="/services"
                  style={{
                    ...sora,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    backgroundColor: "transparent",
                    color: C.light,
                    padding: "13px 36px",
                    borderRadius: 0,
                    border: "2px solid rgba(255, 255, 255, 0.15)",
                    textDecoration: "none",
                    fontSize: "11.5px",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                  }}
                  variants={buttonVariants}
                  whileHover={{
                    backgroundColor: C.accent,
                    color: C.light,
                    borderColor: C.accent,
                    scale: 1.03,
                  }}
                  transition={{ duration: 0.2 }}
                >
                  EXPLORE ALL SERVICES <ChevronRight size={14} />
                </MotionLink>
              </div>
            </div>
          </div>

          {/* Showcase CTA footer (Mobile only) */}
          <div className="block lg:hidden" style={{ marginTop: "40px", textAlign: "center", width: "100%" }}>
            <MotionLink
              to="/services"
              style={{
                ...sora,
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                backgroundColor: "transparent",
                color: C.light,
                padding: "13px 36px",
                borderRadius: 0,
                border: "2px solid rgba(255, 255, 255, 0.15)",
                textDecoration: "none",
                fontSize: "11.5px",
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}
              variants={buttonVariants}
              whileHover={{
                backgroundColor: C.accent,
                color: C.light,
                borderColor: C.accent,
                scale: 1.03,
              }}
              transition={{ duration: 0.2 }}
            >
              EXPLORE ALL SERVICES <ChevronRight size={14} />
            </MotionLink>
          </div>
        </div>
      </motion.section>

      <motion.section
        style={{ position: "relative", overflow: "hidden", backgroundColor: C.secondary }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
      >
        <div style={{ position: "absolute", inset: 0 }}>
          <img
            src={ctaBackground}
            alt=""
            loading="lazy"
            decoding="async"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center",
              zIndex: 0,
            }}
          />
          <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(13,27,42,0.92)" }} />
        </div>

        <div style={{ position: "relative", zIndex: 1, maxWidth: 1240, margin: "0 auto", padding: "100px 32px 0" }}>

          {/* Headline */}
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <motion.h2 style={{
              ...sora,
              color: C.light,
              fontSize: "clamp(2rem, 3.8vw, 2.5rem)",
              fontWeight: 700, lineHeight: 1.1,
              textTransform: "uppercase", letterSpacing: "-0.02em",
              marginBottom: 20,
            }}
              variants={headingVariants}
            >
              WHAT ARE YOU WAITING FOR<span style={{ color: C.accent }}>?</span>
            </motion.h2>
          </div>

          {/* Description */}
          <div style={{ maxWidth: 640, margin: "0 auto 40px", textAlign: "center" }}>
            <motion.p style={{ color: C.support, fontSize: 16.5, fontWeight: 700, lineHeight: 1.8, marginBottom: 12 }}
              variants={paragraphVariants}
            >
              Every day without direction is a day someone else moves ahead. We help you close that gap.
            </motion.p>
          </div>

          {/* 5 circular icons */}
          <motion.div
            style={{ display: "flex", gap: 24, flexWrap: "wrap", justifyContent: "center", marginBottom: 80 }}
            variants={containerVariants}
          >
            {[
              { Icon: Star, label: "100% SATISFACTION GUARANTEED" },
              { Icon: Palette, label: "CUSTOM DIGITAL SOLUTIONS" },
              { Icon: Code2, label: "PRICING TRANSPARENCY" },
              { Icon: Megaphone, label: "BUILT TO LAST, NOT JUST LAUNCH" },
            ].map(({ Icon, label }, i) => (
              <motion.div
                key={i}
                variants={cardVariants}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, width: 150, willChange: "transform, opacity" }}
              >
                <div style={{
                  width: 58, height: 58,
                  borderRadius: "50%",
                  backgroundColor: "rgba(65,90,119,0.15)",
                  border: `1.5px solid ${C.accent}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.2s ease",
                }}
                  onMouseEnter={e => {
                    e.currentTarget.style.backgroundColor = C.accent;
                    e.currentTarget.style.borderColor = C.light;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.backgroundColor = "rgba(65,90,119,0.15)";
                    e.currentTarget.style.borderColor = C.accent;
                  }}
                >
                  <Icon size={24} color={C.light} strokeWidth={1.5} />
                </div>
                <p style={{
                  ...sora,
                  color: C.support, fontSize: 11, fontWeight: 700,
                  letterSpacing: "0.1em", textTransform: "uppercase",
                  textAlign: "center", lineHeight: 1.5,
                }}>
                  {label}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* ── STATS BAR (WokWok: 3 dark boxes at bottom) ── */}
        <div style={{ position: "relative", zIndex: 1, borderTop: `1px solid rgba(65,90,119,0.25)` }}>
          <div style={{ maxWidth: 1240, margin: "0 auto" }} className="grid grid-cols-1 md:grid-cols-3">
            {[
              { value: "24 HRS", label: "AVG. RESPONSE TIME" },
              { value: "6", label: "DISCIPLINES UNDER ONE ROOF" },
              { value: "1", label: "TEAM, FULL OWNERSHIP" },
            ].map(({ value, label }, i) => (
              <div key={i} style={{
                padding: "44px 32px", textAlign: "center",
                borderRight: i < 2 ? `1px solid rgba(65,90,119,0.2)` : "none",
                borderBottom: `1px solid rgba(65,90,119,0.2)`,
                backgroundColor: i === 1 ? "rgba(13, 27, 42, 0.85)" : "#0A141F",
              }}>
                <p style={{ ...sora, color: C.light, fontSize: "clamp(2rem, 3.8vw, 2.8rem)", fontWeight: 700, lineHeight: 1 }}>
                  <Counter value={value} />
                </p>
                <p style={{ color: C.support, fontSize: 12, marginTop: 10, letterSpacing: "0.08em", textTransform: "uppercase" }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      <motion.section
        style={{ backgroundColor: C.secondary, padding: "110px 32px", textAlign: "center" }}
        initial="hidden" whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
      >
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <motion.div variants={subheadingVariants}><SectionTag>THIS IS WHERE YOUR BRAND'S NEXT CHAPTER BEGINS.</SectionTag></motion.div>
          <motion.h2 style={{
            ...sora, color: C.light, fontSize: "clamp(1.8rem,3vw,1.8rem)", fontWeight: 700,
            textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: 1.15, marginBottom: 20,
          }} variants={headingVariants}>
            Tell us where you want to go, we'll help you get there<span style={{ color: C.accent }}>.</span>
          </motion.h2>
          <MotionLink to="/contact" style={{
            ...sora, display: "inline-flex", alignItems: "center", gap: 10,
            backgroundColor: C.accent, color: C.light, padding: "15px 40px", borderRadius: 0,
            textDecoration: "none", fontSize: 11.5, fontWeight: 700,
            letterSpacing: "0.1em", textTransform: "uppercase", border: `1.5px solid ${C.accent}`,
          }} variants={buttonVariants} whileHover={{ scale: 1.03, backgroundColor: "transparent", borderColor: C.light }} transition={{ duration: 0.2 }}>
            LET'S GET STARTED <ArrowRight size={14} />
          </MotionLink>
        </div>
      </motion.section>

      {/* ══════════════════════════════════════════
          SECTION 9 — TESTIMONIALS
      ══════════════════════════════════════════ */}
      {/* <motion.section
        style={{ backgroundColor: C.secondary, padding: "110px 32px 200px" }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
      >
        <div style={{ maxWidth: 1240, margin: "0 auto", textAlign: "center" }}>
          <motion.div variants={subheadingVariants}>
            <SectionTag>Client Love</SectionTag>
          </motion.div>
          <motion.h2
            style={{
              ...sora, color: C.light,
              fontSize: "clamp(1.8rem, 3vw, 2rem)",
              fontWeight: 700, textTransform: "uppercase",
              letterSpacing: "-0.02em", lineHeight: 1.15, marginBottom: 60,
            }}
            variants={headingVariants}
          >
            WHAT OUR CLIENTS SAY
            <AccentDot />
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-3" style={{ gap: 4 }}>
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                style={{
                  backgroundColor: C.dark,
                  padding: "44px 36px",
                  textAlign: "left",
                  position: "relative",
                  border: `1px solid rgba(65, 90, 119, 0.15)`,
                  cursor: "pointer",
                  willChange: "transform, opacity",
                }}
                variants={cardVariants}
                whileHover={{
                  y: -5,
                  borderColor: C.accent,
                  boxShadow: "0 10px 30px rgba(65, 90, 119, 0.12)",
                }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                <div style={{ fontSize: "3.5rem", color: "rgba(65,90,119,0.18)", lineHeight: 1, position: "absolute", top: 20, right: 24, fontFamily: "Georgia, serif" }}>"</div>
                <div style={{ display: "flex", gap: 3, marginBottom: 24 }}>
                  {Array.from({ length: t.stars }).map((_, si) => (
                    <Star key={si} size={14} color={C.accent} fill={C.accent} />
                  ))}
                </div>
                <p style={{ color: C.support, fontSize: 14, lineHeight: 1.8, marginBottom: 28, fontStyle: "italic" }}>"{t.text}"</p>
                <div style={{ borderTop: "1px solid rgba(65,90,119,0.2)", paddingTop: 20 }}>
                  <p style={{ ...sora, color: C.light, fontSize: 14, fontWeight: 700 }}>{t.name}</p>
                  <p style={{ color: C.accent, fontSize: 12, marginTop: 4, letterSpacing: "0.02em" }}>{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section> */}

    </div>
  );
}