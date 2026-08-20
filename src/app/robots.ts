import type { MetadataRoute } from "next";

import { absoluteUrl, isPublicSite } from "@/lib/site";

export const aiSearchCrawlers = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
] as const;

export const aiTrainingCrawlers = ["GPTBot", "ClaudeBot"] as const;

export function buildRobots(publicMode: boolean): MetadataRoute.Robots {
  if (!publicMode) {
    return {
      rules: { userAgent: "*", disallow: "/" },
    };
  }

  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: [...aiSearchCrawlers], allow: "/" },
      { userAgent: [...aiTrainingCrawlers], disallow: "/" },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}

export default function robots(): MetadataRoute.Robots {
  return buildRobots(isPublicSite);
}
