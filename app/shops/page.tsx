import { pageMeta, Trail } from "../seo"
import Directory from "../directory"
export const metadata = pageMeta(
  "/shops",
  "Laptop dealers and repair shops",
  "Browse 26 listings in and around Naza Market, Lalbagh. Filter by service, check phone numbers and addresses, and open directions to a shop.",
)
export default function List() {
  return (
    <main>
      <Trail path="/shops" title="Shops" />
      <Directory full />
      <div className="wrap disclosure">
        Check the building and floor as well as the unit number. DK Computer and
        J M D Infotech both list shop 3. One specifies Hi Tech Plaza, the other
        lists Naza Computer as a landmark. Map searches can show multiple
        results.
      </div>
    </main>
  )
}
