import { pageMeta, Trail } from "../seo"
export const metadata = pageMeta(
  "/privacy",
  "Privacy policy",
  "How Naza Market handles email, listing drafts, calculators, advertising and cookies.",
)
export default function PrivacyPage() {
  return (
    <main className="reader">
      <Trail path="/privacy" title="Privacy policy" />
      <article>
        <h1>Privacy Policy</h1>
        <p className="standfirst">
          This policy describes privacy and advertising on nazamarket.in.
        </p>
        <h2>Contact</h2>
        <p>
          If you email us, we receive the information you include and your
          contact details so we can respond. Contact us at{" "}
          <a href="mailto:info@nazamarket.in">info@nazamarket.in</a>. The
          calculators and listing draft work in your browser. Opening a draft
          passes the entered details to your email application. Review them
          before you send. Submit only public business details you have
          permission to share.
        </p>
        <h2>Advertising and cookies</h2>
        <p>
          We use Google AdSense. Google and its partners may use cookies or
          similar technologies and information about your visits to this and
          other sites to serve and measure ads, including personalized ads. They
          may process information such as your IP address and device or browser
          information.
        </p>
        <p>
          Learn{" "}
          <a href="https://policies.google.com/technologies/partner-sites">
            how Google uses information
          </a>
          .
        </p>
        <p>
          Manage personalized Google ads in{" "}
          <a href="https://myadcenter.google.com/">My Ad Center</a> and cookies
          in your browser settings.
        </p>
        <h2>Technical data</h2>
        <p>
          Hosting and service providers may process technical information, such
          as IP addresses and requested pages, to deliver and secure the site.
        </p>
      </article>
    </main>
  )
}
