"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"

export default function HomeLogo() {
  const path = usePathname()
  return (
    <Link
      href="/"
      onNavigate={(event) => {
        if (path !== "/") return
        event.preventDefault()
        if (location.hash)
          history.replaceState(
            history.state,
            "",
            location.pathname + location.search,
          )
        window.scrollTo({
          top: 0,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        })
      }}
    >
      <img src="/brand.webp" alt="Naza Market home" width="1000" height="390" />
    </Link>
  )
}
