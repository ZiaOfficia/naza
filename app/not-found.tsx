export const metadata = { title: "Page not found", robots: { index: false } }
export default function Missing() {
  return (
    <main className="reader">
      <article>
        <p className="rubric">404 / Page not found</p>
        <h1>Looking for a shop?</h1>
        <p>
          This address doesn’t lead to a page. Search by shop name, brand or
          building in Lalbagh.
        </p>
        <div className="actions">
          <a href="/shops" className="browse">
            Find a shop
          </a>
          <a href="/">Naza Market home</a>
        </div>
      </article>
    </main>
  )
}
