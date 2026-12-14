export const metadata = {
  links: [
    { rel: "manifest", href: "/manifest.webmanifest" },
    { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png" },
    { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    { rel: "alternate", href: "/feed.xml", type: "application/rss+xml", title: "my-ai-wiki: new additions" },
  ],
};

export default function Layout({ children }: { children: JSX.Element }) {
  return children;
}
