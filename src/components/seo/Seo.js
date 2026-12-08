import { useEffect } from "react";
import { getSiteUrl } from "../../config/api";

const SITE_NAME = "My Travel Policy";

function upsertMeta(attrName, attrValue, content) {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

/**
 * Manages page-specific title, meta tags, canonical URL, Open Graph,
 * Twitter Card metadata, and optional Schema.org JSON-LD structured data.
 */
function Seo({
  title,
  description,
  path = "/",
  robots = "index, follow",
  ogType = "website",
  structuredData = null,
}) {
  useEffect(() => {
    const siteUrl = getSiteUrl();
    const normalizedPath = path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
    const canonicalUrl = `${siteUrl}${normalizedPath}`;

    if (title) {
      document.title = title;
    }

    if (description) {
      upsertMeta("name", "description", description);
    }

    upsertMeta("name", "robots", robots);
    upsertCanonical(canonicalUrl);

    upsertMeta("property", "og:site_name", SITE_NAME);
    upsertMeta("property", "og:type", ogType);
    upsertMeta("property", "og:title", title || SITE_NAME);
    if (description) {
      upsertMeta("property", "og:description", description);
    }
    upsertMeta("property", "og:url", canonicalUrl);

    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", title || SITE_NAME);
    if (description) {
      upsertMeta("name", "twitter:description", description);
    }
  }, [title, description, path, robots, ogType]);

  useEffect(() => {
    const existing = document.head.querySelector('script[data-seo-jsonld="true"]');
    if (existing) {
      existing.remove();
    }

    if (!structuredData) {
      return undefined;
    }

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-seo-jsonld", "true");
    script.text = JSON.stringify(structuredData);
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [structuredData]);

  return null;
}

export default Seo;
