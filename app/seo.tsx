import type { Metadata } from "next"

const origin = "https://www.nazamarket.in"

export function pageMeta(
  path: string,
  title: string,
  description: string,
  article = false,
): Metadata {
  const url = origin + path
  const images = [
    {
      url: origin + "/lucknow.webp",
      alt: "Illustrated skyline of Lucknow in daylight",
    },
  ]
  return {
    title: title.includes("Naza Market") ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      images,
      siteName: "Naza Market",
      type: article ? "article" : "website",
      locale: path === "/hindi" ? "hi_IN" : "en_IN",
    },
    twitter: { card: "summary_large_image", title, description, images },
  }
}

export function Schema({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  )
}

export function Trail({ path, title }: { path: string; title: string }) {
  const links = [
    { path: "/", name: "Home" },
    ...(path.startsWith("/shops/") ? [{ path: "/shops", name: "Shops" }] : []),
    { path, name: title },
  ]
  return (
    <>
      <Schema
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: links.map(({ path, name }, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name,
            item: origin + path,
          })),
        }}
      />
      <div role="navigation" aria-label="Breadcrumb" className="trail wrap">
        {links.map((link) =>
          link.path === path ? (
            <span
              key={link.path}
              lang={path === "/hindi" ? "hi" : "en"}
              aria-current="page"
            >
              {link.name}
            </span>
          ) : (
            <a key={link.path} href={link.path}>
              {link.name}
            </a>
          ),
        )}
      </div>
    </>
  )
}
