import { MessageCircle } from "lucide-react"

export default function ProductContact() {
  const message =
    "Hello, I’d like to list my products on Naza Market. My shop name is "
  return (
    <div className="product-invite">
      <b>Want to list your products?</b>
      <a
        href={"https://wa.me/919369125602?text=" + encodeURIComponent(message)}
        target="_blank"
        rel="noopener noreferrer"
      >
        <MessageCircle size={18} aria-hidden />
        WhatsApp +91 93691 25602
      </a>
    </div>
  )
}
