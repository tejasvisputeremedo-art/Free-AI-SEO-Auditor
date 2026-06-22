import { SEOReport } from "./types";

export const sampleSEOReport: SEOReport = {
  url: "https://growthspace-saas-example.io",
  auditTime: new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }) + " (Sample)",
  overallScore: 68,
  overallGrade: "C+",
  overallSummary: "This website has fundamental SEO components in place, but suffers from several critical bottlenecks that are hindering its visibility in organic search results. The absolute priorities should be setting up a high-quality Meta Description, resolving duplicated and missing H1 tags, adding alternative text attributes to key marketing images, and optimizing server payload sizes to improve general site velocity.",
  categories: {
    titleTag: {
      categoryName: "Title Tag",
      score: 85,
      status: "good",
      findings: [
        { label: "Title tag exist", detail: "Found exactly one <title> element on the parsed page.", isOk: true },
        { label: "Optimal character length", detail: "The title tag is 54 characters long. Perfect length for Google SERP displays.", isOk: true },
        { label: "Current Title text", detail: "'GrowthSpace | Beautiful Landing Page and SaaS Templates'", isOk: true }
      ],
      issues: [
        {
          problem: "Title prefix branding occupies valuable screen width",
          impact: "Search engines trim labels after 60 characters. Placing generic branding initially pushes unique page relevance keywords out of sight.",
          fix: "Shift page keywords to the front and place brand name at the end separated by a clean pipeline or hyphen separator. E.g. 'SaaS Landing Page Templates | GrowthSpace'.",
          severity: "warning"
        }
      ]
    },
    metaDescription: {
      categoryName: "Meta Description",
      score: 30,
      status: "critical",
      findings: [
        { label: "Meta description field count", detail: "Could not locate a standard meta description tag in the page headers.", isOk: false },
        { label: "OpenGraph fallback found", detail: "OG social description exists but search engines do not rely consistently on social tags.", isOk: false }
      ],
      issues: [
        {
          problem: "Completely missing HTML meta description",
          impact: "Google will auto-scaffold snippets from generic random page text. This reduces organic click-through rate (CTR) considerably because it limits control over the marketing message depicted on Google's search results page.",
          fix: "Add a static <meta name='description' content='...'> tag within the header containing a compelling summary under 160 characters with strong search intent keywords.",
          severity: "critical"
        }
      ]
    },
    headings: {
      categoryName: "Heading Structure",
      score: 55,
      status: "warning",
      findings: [
        { label: "H1 tags quantity", detail: "Found 2 H1 tags instead of the optimal single H1 per page.", isOk: false },
        { label: "Heading distribution", detail: "Found 2 H1 hags, 14 H2 tags, and 8 H3 tags.", isOk: true },
        { label: "Hierarchy order", detail: "Structural nesting of H2 components is consistent.", isOk: true }
      ],
      issues: [
        {
          problem: "Multiple H1 heading definitions",
          impact: "Multiple H1 tags dilute the key focus context for search indexing robots, creating ambiguity around the main topical focus of the page.",
          fix: "Ensure only one primary H1 tag encapsulates the absolute main keyword benefit of the page. Re-classify secondary header wrappers as standard H2 or H3 tags.",
          severity: "warning"
        },
        {
          problem: "Vague generic heading text utilized",
          impact: "An H2 element with text 'Learn More' provides no semantic value to search crawlers regarding your service offerings.",
          fix: "Re-phrase generic action prompts to include descriptive key phrases, such as changing 'Learn More' to 'Explore Our SaaS Design Services'.",
          severity: "warning"
        }
      ]
    },
    imageAltText: {
      categoryName: "Image Alt Text",
      score: 42,
      status: "critical",
      findings: [
        { label: "Total images analyzed", detail: "Detected 24 total <img> elements across the interface code.", isOk: true },
        { label: "Attribute coverage", detail: "10 images lack an 'alt' attribute, and 4 images have completely empty alt attributes.", isOk: false },
        { label: "Optimized icons", detail: "Decorative vector graphic placeholders have appropriate aria-hidden settings.", isOk: true }
      ],
      issues: [
        {
          problem: "Hero imagery missing descriptive alt tags",
          impact: "Browsers for visually impaired individuals cannot interpret the visual context of your product. Important keyword signals are missing from Google Image rankings.",
          fix: "Audit high-impact illustrations such as hero banners and feature grids, and assign clear descriptive, natural-language alternative tags reflecting their content.",
          severity: "critical"
        }
      ]
    },
    pageSpeed: {
      categoryName: "Page Speed Indicators",
      score: 64,
      status: "warning",
      findings: [
        { label: "Static script payload", detail: "Found 18 external script tags. High density can lead to main-thread blockades.", isOk: false },
        { label: "External stylesheets loaded", detail: "Found 3 external CSS links, totaling around 45KB. Standard and acceptable styling footprint.", isOk: true },
        { label: "HTML payload size", detail: "Page is 142KB. Very lightweight and quick for baseline server stream rates.", isOk: true }
      ],
      issues: [
        {
          problem: "Excessive render-blocking scripts in document header",
          impact: "Modern render processes halt rendering until external header files are fetched and parsed, delaying First Contentful Paint (FCP) and degrading Core Web Vitals.",
          fix: "Mark non-critical tracking, analytics, and supplementary features with 'defer' or 'async' tags, or defer initialization until after page load events fire.",
          severity: "warning"
        },
        {
          problem: "Absence of modern efficient image formats",
          impact: "Large uncompressed PNGs inside marketing rows load slowly on mobile networks.",
          fix: "Pre-compile all static png/jpg photographs into WebP or AVIF output buffers, and implement width/height size attributes to prevent content layout shifts (CLS).",
          severity: "warning"
        }
      ]
    },
    mobileFriendliness: {
      categoryName: "Mobile Friendliness",
      score: 95,
      status: "good",
      findings: [
        { label: "Viewport configuration", detail: "Standard mobile viewport meta exists with correct initial ratios.", isOk: true },
        { label: "Mobile scaling parameters", detail: "User zooming is not artificially restricted, keeping access scores high.", isOk: true }
      ],
      issues: []
    },
    links: {
      categoryName: "Internal & External Links",
      score: 82,
      status: "good",
      findings: [
        { label: "Network link count", detail: "Identified 38 active semantic <a> target hooks.", isOk: true },
        { label: "Internal linking density", detail: "28 internal anchor coordinates are mapping local domains properly.", isOk: true },
        { label: "External backlinks", detail: "10 outward pointers target high-trust platform coordinates.", isOk: true }
      ],
      issues: [
        {
          problem: "Vague generic anchor link descriptors used",
          impact: "Anchor strings like 'click here' or 'this link' do not communicate topic context to Google's ranking algorithm.",
          fix: "Re-frame anchors to carry keyword density. For instance, replace 'Click here to read' with 'Read our detailed search engine strategy guide'.",
          severity: "warning"
        }
      ]
    },
    keywordUsage: {
      categoryName: "Keyword Usage Analysis",
      score: 60,
      status: "warning",
      findings: [
        { label: "Target search relevance", detail: "Focus subject concentrates around 'Landing page' and 'SaaSTemplates'.", isOk: true },
        { label: "Found Keyword density", detail: "Keyword density for 'templates' sits around 2.4%. Standard and clean range.", isOk: true },
        { label: "Semantic synergy", detail: "Key terms 'SaaS' and 'Landing page' appear together in 12 major zones.", isOk: true }
      ],
      issues: [
        {
          problem: "Under-utilization of primary keyword in leading headers",
          impact: "The primary term 'SaaS Templates' is absent from the page's top-level heading tags, decreasing contextual weight.",
          fix: "Incorporate primary search objectives naturally inside H1 and H2 tags without stuffing. E.g. 'Deploy Beautiful SaaS Templates That Convert Visitors'.",
          severity: "warning"
        },
        {
          problem: "Potential keyword stuffing inside landing footer sections",
          impact: "Repetitively listing structural variations of templates in lists can trigger automated search quality review systems for unnatural keyword repetition.",
          fix: "Prune repetitive collections and prioritize writing genuine descriptive content about each templated system.",
          severity: "critical"
        }
      ]
    }
  }
};
