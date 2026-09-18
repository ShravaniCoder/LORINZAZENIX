import { useParams, Link, Navigate } from "react-router";
import { motion } from "framer-motion";
import { ArrowRight, ArrowLeft, Clock, Calendar } from "lucide-react";
import { blogPosts, categories, getPostBySlug } from "../components/Blogposts";
import SEO from "./SEO";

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

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

/* ─── renders the block-schema content array from blogPosts.js ─── */
function ArticleBody({ blocks }) {
  return (
    <div>
      {blocks.map((block, i) => {
        switch (block.type) {
          case "h2":
            return (
              <motion.h2
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                variants={fadeUp}
                style={{
                  ...sora,
                  color: C.light,
                  fontSize: "clamp(1.3rem, 2.4vw, 1.7rem)",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "-0.01em",
                  lineHeight: 1.3,
                  margin: "56px 0 20px",
                }}
              >
                {block.text}
              </motion.h2>
            );

          case "h3":
            return (
              <motion.h3
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                variants={fadeUp}
                style={{
                  ...sora,
                  color: C.gold,
                  fontSize: "clamp(1.02rem, 1.6vw, 1.15rem)",
                  fontWeight: 700,
                  letterSpacing: "0.01em",
                  margin: "34px 0 14px",
                }}
              >
                {block.text}
              </motion.h3>
            );

          case "p":
            return (
              <motion.p
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                variants={fadeUp}
                className="font-roboto"
                style={{ color: C.support, fontSize: 16, lineHeight: 1.9, marginBottom: 18 }}
              >
                {block.text}
              </motion.p>
            );

          case "ul":
          case "ol":
            return (
              <motion.ul
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                variants={fadeUp}
                style={{ margin: "0 0 22px", padding: 0, listStyle: "none" }}
              >
                {block.items.map((item, j) => (
                  <li
                    key={j}
                    style={{
                      display: "flex",
                      gap: 12,
                      color: C.support,
                      fontSize: 15.5,
                      lineHeight: 1.8,
                      marginBottom: 10,
                    }}
                  >
                    <span style={{ color: C.gold, flexShrink: 0, fontWeight: 700 }}>
                      {block.type === "ol" ? `${j + 1}.` : "—"}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </motion.ul>
            );

          case "keyTakeaways":
            return (
              <motion.div
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                variants={fadeUp}
                style={{
                  backgroundColor: C.secondary,
                  border: `1px solid rgba(212,175,55,0.3)`,
                  borderLeft: `3px solid ${C.gold}`,
                  padding: "28px 30px",
                  margin: "36px 0",
                }}
              >
                <p
                  style={{
                    ...sora,
                    color: C.gold,
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    marginBottom: 16,
                  }}
                >
                  {block.title}
                </p>
                <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
                  {block.items.map((item, j) => (
                    <li
                      key={j}
                      style={{
                        display: "flex",
                        gap: 12,
                        color: C.light,
                        fontSize: 14.5,
                        lineHeight: 1.75,
                        marginBottom: 10,
                      }}
                    >
                      <span style={{ color: C.accent, flexShrink: 0 }}>◆</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            );

          case "table":
            return (
              <motion.div
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                variants={fadeUp}
                style={{ overflowX: "auto", margin: "28px 0 36px" }}
              >
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    minWidth: 560,
                  }}
                >
                  <thead>
                    <tr>
                      {block.headers.map((h, hi) => (
                        <th
                          key={hi}
                          style={{
                            ...sora,
                            textAlign: "left",
                            color: C.gold,
                            fontSize: 11,
                            fontWeight: 700,
                            letterSpacing: "0.08em",
                            textTransform: "uppercase",
                            padding: "14px 18px",
                            backgroundColor: C.secondary,
                            borderBottom: `2px solid ${C.accent}`,
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, ri) => (
                      <tr key={ri}>
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            style={{
                              color: C.support,
                              fontSize: 13.5,
                              lineHeight: 1.7,
                              padding: "14px 18px",
                              borderBottom: "1px solid rgba(65,90,119,0.2)",
                              backgroundColor: ri % 2 === 0 ? "transparent" : "rgba(27,38,59,0.4)",
                            }}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}

export function BlogPost() {
  const { slug } = useParams();
  const post = getPostBySlug(slug);

  if (!post) return <Navigate to="/blogs" replace />;

  const related = blogPosts
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  return (
    <>
      <SEO
        title={`${post.title} | LorinzaZenix`}
        description={post.excerpt}
        image={post.image}
      />

      <div style={{ backgroundColor: C.dark }}>
      {/* ── HERO ── */}
      <section style={{ position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0 }}>
          <img
            src={post.image}
            alt=""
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
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(7,11,19,0.55) 0%, rgba(7,11,19,0.75) 55%, #0D1B2A 100%)",
            }}
          />
        </div>

        <div
          style={{
            position: "relative",
            zIndex: 1,
            maxWidth: 860,
            margin: "0 auto",
            padding: "200px 24px 90px",
            textAlign: "center",
          }}
        >
          <motion.div initial="hidden" animate="visible" variants={fadeUp}>
            <Link
              to="/blogs"
              style={{
                ...sora,
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                color: C.support,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                textDecoration: "none",
                marginBottom: 28,
              }}
            >
              <ArrowLeft size={13} /> Back to Journal
            </Link>
          </motion.div>

          <motion.p
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            style={{
              ...sora,
              color: C.gold,
              fontSize: 11.5,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              marginBottom: 20,
            }}
          >
            {categories[post.category]}
          </motion.p>

          <motion.h1
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            style={{
              ...sora,
              color: C.light,
              fontSize: "clamp(1.8rem, 4vw, 2.7rem)",
              fontWeight: 700,
              lineHeight: 1.2,
              letterSpacing: "-0.02em",
              marginBottom: 24,
            }}
          >
            {post.title}
            <AccentDot />
          </motion.h1>

          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 24,
              color: C.support,
              fontSize: 13,
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Calendar size={14} /> {post.date}
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Clock size={14} /> {post.readTime}
            </span>
          </motion.div>
        </div>
      </section>

      {/* ── ARTICLE BODY ── */}
      <section style={{ padding: "0 24px 100px" }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <motion.p
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            style={{
              color: C.light,
              fontSize: 18,
              lineHeight: 1.85,
              fontWeight: 500,
              marginBottom: 8,
            }}
          >
            {post.excerpt}
          </motion.p>

          <div style={{ height: 1, backgroundColor: "rgba(65,90,119,0.25)", margin: "36px 0 0" }} />

          <ArticleBody blocks={post.content} />
        </div>
      </section>

      {/* ── RELATED POSTS ── */}
      {related.length > 0 && (
        <section style={{ backgroundColor: C.secondary, padding: "90px 32px", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <p
              style={{
                ...sora,
                color: C.support,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                textAlign: "center",
                marginBottom: 44,
              }}
            >
              Keep Reading
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3" style={{ gap: 28 }}>
              {related.map((p) => (
                <Link key={p.slug} to={`/blog/${p.slug}`} style={{ textDecoration: "none" }}>
                  <div
                    style={{
                      backgroundColor: C.dark,
                      border: "1px solid rgba(65,90,119,0.2)",
                      overflow: "hidden",
                      transition: "border-color 0.3s ease",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = C.accent)}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = "rgba(65,90,119,0.2)")}
                  >
                    <img src={p.image} alt={p.title} style={{ width: "100%", height: 150, objectFit: "cover" }} />
                    <div style={{ padding: "20px 22px" }}>
                      <p style={{ ...sora, color: C.gold, fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", marginBottom: 10 }}>
                        {categories[p.category]}
                      </p>
                      <p style={{ ...sora, color: C.light, fontSize: 14.5, fontWeight: 700, lineHeight: 1.4 }}>
                        {p.title}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ── */}
      <section style={{ backgroundColor: C.dark, padding: "100px 32px", textAlign: "center" }}>
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <h2
            style={{
              ...sora,
              color: C.light,
              fontSize: "clamp(1.5rem, 2.6vw, 1.9rem)",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "-0.02em",
              lineHeight: 1.25,
              marginBottom: 28,
            }}
          >
            Ready to put this into practice<span style={{ color: C.accent }}>?</span>
          </h2>
          <Link
            to="/contact"
            style={{
              ...sora,
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              backgroundColor: C.accent,
              color: C.light,
              padding: "15px 40px",
              textDecoration: "none",
              fontSize: 11.5,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              border: `1.5px solid ${C.accent}`,
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.borderColor = C.light;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = C.accent;
              e.currentTarget.style.borderColor = C.accent;
            }}
          >
            LET'S GET STARTED <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
    </>
  );
}