import { defineConfig } from "spacefast/config";

export default defineConfig({
  app: {
    name: "my-ai-wiki",
    meta: {
      title: "my-ai-wiki",
      description: "A personal AI quick reference: glossary with full articles, concepts with diagrams, model and product comparisons, agent cheat sheets, and daily AI news.",
      logo: "./public/favicon.svg",
      favicon: "./public/favicon.svg",
      ogImage: "./public/og.png",
    },
  },
});
