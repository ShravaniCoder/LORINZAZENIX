import { useEffect } from "react";
import { useLocation } from "react-router";

const seoData = {
  "/": {
    title: "LorinzaZenix | Digital Marketing Agency in Mulund & Mumbai",
    description:
      "Grow your business with LorinzaZenix, a results-driven digital marketing agency in Mulund, Mumbai. We offer SEO, AEO, GEO, website development, social media management, paid ads, content marketing, performance marketing, brand building and brand positioning.",
    index: true,
  },

  "/about": {
    title: "About LorinzaZenix | Digital Marketing Agency in Mulund",
    description:
      "Learn about LorinzaZenix, a digital marketing agency in Mulund, Mumbai helping businesses grow through SEO, AEO, GEO, website development, social media and performance marketing.",
    index: true,
  },

  "/services": {
    title: "Digital Marketing Services in Mulund | LorinzaZenix",
    description:
      "Explore LorinzaZenix digital marketing services including SEO, AEO, GEO, website development, social media marketing, paid advertising, content marketing, performance marketing and brand building.",
    index: true,
  },

  "/contact": {
    title: "Contact LorinzaZenix | Digital Marketing Agency Mulund",
    description:
      "Get in touch with LorinzaZenix for digital marketing, SEO, website development, social media marketing, paid advertising and brand growth services in Mulund, Mumbai and across India.",
    index: true,
  },

  "/blogs": {
    title: "Digital Marketing Blogs | LorinzaZenix",
    description:
      "Read digital marketing insights, SEO tips, AEO, GEO, website development, social media marketing, branding and business growth articles from LorinzaZenix.",
    index: true,
  },
};

export default function SEO({
  title,
  description,
  image,
}) {
  const location = useLocation();

  useEffect(() => {
    const pathname = location.pathname;

    let data = seoData[pathname];

    // --------------------------------
    // BLOG DETAIL PAGE
    // --------------------------------

    if (title || description) {
      data = {
        title:
          title || "Digital Marketing Insights | LorinzaZenix",

        description:
          description ||
          "Explore digital marketing insights, SEO strategies, branding, social media and business growth ideas from LorinzaZenix.",

        index: true,
      };
    }

    // --------------------------------
    // FALLBACK SEO
    // --------------------------------

    if (!data) {
      data = {
        title:
          "LorinzaZenix | Digital Marketing Agency in Mumbai",

        description:
          "LorinzaZenix is a digital marketing agency in Mumbai offering SEO, website development, social media marketing, paid advertising, branding and digital growth services.",

        index: true,
      };
    }

    // --------------------------------
    // CANONICAL URL
    // --------------------------------

    const canonicalUrl =
      pathname === "/"
        ? "https://lorinzazenix.com/"
        : `https://lorinzazenix.com${pathname}`;

    // --------------------------------
    // PAGE TITLE
    // --------------------------------

    document.title = data.title;

    // --------------------------------
    // META DESCRIPTION
    // --------------------------------

    let descriptionMeta = document.querySelector(
      'meta[name="description"]'
    );

    if (!descriptionMeta) {
      descriptionMeta = document.createElement("meta");

      descriptionMeta.setAttribute(
        "name",
        "description"
      );

      document.head.appendChild(descriptionMeta);
    }

    descriptionMeta.setAttribute(
      "content",
      data.description
    );

    // --------------------------------
    // ROBOTS
    // --------------------------------

    let robotsMeta = document.querySelector(
      'meta[name="robots"]'
    );

    if (!robotsMeta) {
      robotsMeta = document.createElement("meta");

      robotsMeta.setAttribute(
        "name",
        "robots"
      );

      document.head.appendChild(robotsMeta);
    }

    robotsMeta.setAttribute(
      "content",
      data.index
        ? "index, follow"
        : "noindex, nofollow"
    );

    // --------------------------------
    // CANONICAL
    // --------------------------------

    let canonical = document.querySelector(
      'link[rel="canonical"]'
    );

    if (!canonical) {
      canonical = document.createElement("link");

      canonical.setAttribute(
        "rel",
        "canonical"
      );

      document.head.appendChild(canonical);
    }

    canonical.setAttribute(
      "href",
      canonicalUrl
    );

    // --------------------------------
    // OG TITLE
    // --------------------------------

    let ogTitle = document.querySelector(
      'meta[property="og:title"]'
    );

    if (!ogTitle) {
      ogTitle = document.createElement("meta");

      ogTitle.setAttribute(
        "property",
        "og:title"
      );

      document.head.appendChild(ogTitle);
    }

    ogTitle.setAttribute(
      "content",
      data.title
    );

    // --------------------------------
    // OG DESCRIPTION
    // --------------------------------

    let ogDescription = document.querySelector(
      'meta[property="og:description"]'
    );

    if (!ogDescription) {
      ogDescription = document.createElement("meta");

      ogDescription.setAttribute(
        "property",
        "og:description"
      );

      document.head.appendChild(ogDescription);
    }

    ogDescription.setAttribute(
      "content",
      data.description
    );

    // --------------------------------
    // OG IMAGE
    // --------------------------------

    if (image) {
      let ogImage = document.querySelector(
        'meta[property="og:image"]'
      );

      if (!ogImage) {
        ogImage = document.createElement("meta");

        ogImage.setAttribute(
          "property",
          "og:image"
        );

        document.head.appendChild(ogImage);
      }

      ogImage.setAttribute(
        "content",
        image
      );
    }

  }, [
    location.pathname,
    title,
    description,
    image,
  ]);

  return null;
}