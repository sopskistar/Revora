import { Brand } from "@/components/shared";
import { Example } from "@/components/solvency";
import { repository } from "@/web/chain";

export default function Home() {
  return <>
    <a href="#main" className="skip">Skip to content</a>
    <header className="landing-header wide">
      <Brand />
      <nav aria-label="Primary">
        <a href="#how">How it works</a><a href="/inspect/">Inspector</a><a href="/developers/">Developers</a>
      </nav>
      <a href="/workspace/" className="button secondary">Open workspace</a>
    </header>
    <main id="main" className="wide">
      <section className="hero">
        <div className="hero-copy"><h1>Revenue flows<br />both ways.</h1>
          <p>Reserve-backed revenue settlement for digital-product marketplaces.</p>
          <a href="/workspace/" className="button">Create an agreement</a></div>
        <Example />
      </section>
      <section className="story" id="how">
        <div><h2>Who pays when the sale reverses?</h2></div>
        <div><p>A merchant, affiliate, creator and marketplace share a $100 payment. If some have already withdrawn when the buyer requests a refund, the marketplace may have to cover the gap.</p>
          <p>Revora holds the committed refund cap inside the order vault. With a $40 cap, participants can collectively withdraw $60. A $20 refund uses $20 of the reserve, and the other $20 stays protected.</p>
          <p>The merchant decides whether to approve a request under the committed policy. A fully refundable order keeps the full payment reserved until protection ends.</p>
        </div>
      </section>
      <section className="story">
        <div><h2>Verify the rule and the money.</h2></div>
        <div><p>The settlement vault checks each withdrawal against participant earnings and the refund reserve. A genuine TapeOut circuit on X Layer evaluates those two conditions during withdrawal.</p>
          <div className="button-row"><a href="/inspect/" className="button secondary">Inspect an order</a><a href="/developers/" className="inline-link">Read the integration guide</a></div>
        </div>
      </section>
    </main>
    <footer className="landing-footer wide"><Brand /><p>Share the revenue. Share the refund responsibility.</p><a href={repository}>GitHub repository</a></footer>
  </>;
}
