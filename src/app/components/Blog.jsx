import { useState, useMemo } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowRight, Clock } from "lucide-react";
import { blogPosts, categories } from "../components/Blogposts";

const C = {
  dark: "#0D1B2A",
  secondary: "#1B263B",
  accent: "#4E739A",
  support: "#C5D2E2",
  light: "#FFFFFF",
  gold: "#D4AF37",
};

const sora = { fontFamily: "'Sora', sans-serif" };

function AccentDot() {
  return <span style={{ color: C.accent }}>.</span>;
}

function SectionTag({ children }) {
  return (
    <p
      style={{
        ...sora,
        color: C.support,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        marginBottom: 20,
      }}
    >
      <span style={{ display: "inline-block", width: 28, height: 1.5, backgroundColor: C.accent }} />
      {children}
      <span style={{ display: "inline-block", width: 28, height: 1.5, backgroundColor: C.accent }} />
    </p>
  );
}

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const headingVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 1.0, ease: "easeOut" } },
};

const paragraphVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
};

export function Blog() {
  const [activeFilter, setActiveFilter] = useState("all");

  const usedCategories = useMemo(() => {
    const set = new Set(blogPosts.map((p) => p.category));
    return Array.from(set);
  }, []);

  const filteredPosts = useMemo(() => {
    if (activeFilter === "all") return blogPosts;
    return blogPosts.filter((p) => p.category === activeFilter);
  }, [activeFilter]);

  return (
    <div style={{ backgroundColor: C.dark }}>
      {/* ── HERO ── */}
      <section
        style={{
          backgroundColor: "#070B13",
          padding: "170px 24px 100px",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 20%, rgba(65,90,119,0.16) 0%, rgba(3,12,35,0.10) 45%, rgba(1,8,24,0.55) 100%)",
            pointerEvents: "none",
          }}
        />
        <motion.div
          style={{ position: "relative", zIndex: 1, maxWidth: 800, margin: "0 auto" }}
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div variants={paragraphVariants}>
            <SectionTag>The Journal</SectionTag>
          </motion.div>
          <motion.h1
            className="font-playfair"
            style={{
              ...sora,
              color: C.light,
              fontSize: "clamp(2rem, 4.5vw, 3.2rem)",
              fontWeight: 700,
              lineHeight: 1.15,
              textTransform: "uppercase",
              letterSpacing: "-0.02em",
              marginBottom: 20,
            }}
            variants={headingVariants}
          >
            Ideas Worth Building On<AccentDot />
          </motion.h1>
          <motion.p
            className="font-roboto"
            style={{
              color: C.support,
              fontSize: "clamp(1rem, 1.6vw, 1.15rem)",
              lineHeight: 1.8,
              maxWidth: 560,
              margin: "0 auto",
            }}
            variants={paragraphVariants}
          >
            Notes on branding, design, growth, and strategy, from the team behind the work.
          </motion.p>
        </motion.div>
      </section>

      {/* ── FILTER BAR ── */}
      {/* <section style={{ backgroundColor: C.dark, padding: "0 24px 60px" }}>
        <div
          style={{
            maxWidth: 1240,
            margin: "0 auto",
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            justifyContent: "center",
          }}
        >
          {["all", ...usedCategories].map((key) => {
            const isActive = activeFilter === key;
            const label = key === "all" ? "ALL POSTS" : categories[key];
            return (
              <button
                key={key}
                onClick={() => setActiveFilter(key)}
                style={{
                  ...sora,
                  backgroundColor: isActive ? C.accent : "transparent",
                  color: isActive ? C.light : C.support,
                  border: `1.5px solid ${isActive ? C.accent : "rgba(255,255,255,0.15)"}`,
                  padding: "10px 22px",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  cursor: "pointer",
                  transition: "all 0.25s ease",
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section> */}

      {/* ── POST GRID ── */}
      <motion.section
        style={{ backgroundColor: C.dark, padding: "0 32px 160px" }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
      >
        <div style={{ maxWidth: 1240, margin: "0 auto" }}>
          {filteredPosts.length === 0 ? (
            <p style={{ color: C.support, textAlign: "center", padding: "60px 0" }}>
              No posts in this category yet.
            </p>
          ) : (
            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              style={{ gap: 32 }}
            >
              {filteredPosts.map((post) => (
                <motion.article key={post.slug} variants={cardVariants}>
                  <Link
                    to={`/blog/${post.slug}`}
                    style={{ textDecoration: "none", display: "block" }}
                  >
                    <div
                      style={{
                        backgroundColor: C.secondary,
                        border: "1px solid rgba(65,90,119,0.2)",
                        overflow: "hidden",
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        transition: "border-color 0.3s ease, transform 0.3s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = C.accent;
                        e.currentTarget.style.transform = "translateY(-6px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "rgba(65,90,119,0.2)";
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      {/* Image */}
                      <div style={{ position: "relative", height: 210, overflow: "hidden" }}>
                        <img
                          src={post.image}
                          alt={post.title}
                         style={{
  width: "100%",
  height: "100%",
  objectFit: "cover",
  objectPosition: "top",
}}
                        />
                        <div
                          style={{
                            position: "absolute",
                            top: 14,
                            left: 14,
                            ...sora,
                            backgroundColor: "rgba(13,27,42,0.85)",
                            color: C.gold,
                            fontSize: 10,
                            fontWeight: 700,
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            padding: "6px 12px",
                            border: "1px solid rgba(212,175,55,0.3)",
                          }}
                        >
                          {categories[post.category]}
                        </div>
                      </div>

                      {/* Body */}
                      <div style={{ padding: "24px 26px 28px", display: "flex", flexDirection: "column", flex: 1 }}>
                        <h3
                          style={{
                            ...sora,
                            color: C.light,
                            fontSize: 18,
                            fontWeight: 700,
                            lineHeight: 1.35,
                            marginBottom: 12,
                          }}
                        >
                          {post.title}
                        </h3>
                        <p
                          style={{
                            color: C.support,
                            fontSize: 13.5,
                            lineHeight: 1.75,
                            marginBottom: 20,
                            flex: 1,
                          }}
                        >
                          {post.excerpt}
                        </p>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            borderTop: "1px solid rgba(65,90,119,0.2)",
                            paddingTop: 16,
                          }}
                        >
                          <span
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                              color: C.support,
                              fontSize: 11.5,
                              letterSpacing: "0.04em",
                            }}
                          >
                            <Clock size={13} /> {post.readTime}
                          </span>
                          <span
                            style={{
                              ...sora,
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                              color: C.gold,
                              fontSize: 11,
                              fontWeight: 700,
                              letterSpacing: "0.08em",
                              textTransform: "uppercase",
                            }}
                          >
                            Read <ArrowRight size={13} />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </motion.section>
    </div>
  );
}