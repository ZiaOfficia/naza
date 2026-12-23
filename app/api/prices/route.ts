import { parts } from "../../parts"

export const dynamic = "force-static"
export const revalidate = 14400

async function check({ url, id }: (typeof parts)[number]) {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(6500),
      cache: "no-store",
    })
    if (!response.ok) return null
    const html = await response.text()
    for (const match of html.matchAll(
      /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi,
    )) {
      try {
        const { offers } = JSON.parse(match[1])
        for (const offer of [offers].flat()) {
          if (
            !offer?.url ||
            new URL(offer.url, url).searchParams.get("variant") !== id ||
            offer.priceCurrency !== "INR"
          )
            continue
          const price = Number(offer.price)
          if (!Number.isFinite(price) || price <= 0 || !offer.availability)
            continue
          return {
            id,
            price: offer.availability.endsWith("/InStock") ? price : null,
            time: Date.now(),
          }
        }
      } catch {
        continue
      }
    }
  } catch {
    return null
  }
  return null
}

export async function GET() {
  return Response.json(await Promise.all(parts.map(check)))
}
