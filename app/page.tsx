import { Brand } from "@/components/shared";
import { repository } from "@/web/chain";

function Arrow() {
  return <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.5" /></svg>;
}

function SettlementDiagram() {
  return <figure className="mechanism" aria-labelledby="mechanism-caption">
    <figcaption id="mechanism-caption">How one payment settles</figcaption>
    <div className="mechanism-map">
      <div className="mechanism-node origin"><strong>Buyer payment</strong><span>Committed agreement</span></div>
      <svg className="mechanism-path" viewBox="0 0 1000 172" preserveAspectRatio="none" aria-hidden="true">
        <path d="M500 0v50q0 35-35 35H285q-35 0-35 35v52M500 50q0 35 35 35h180q35 0 35 35v52" />
        <path className="reserve-path" d="M500 50q0 35 35 35h180q35 0 35 35v52" />
      </svg>
      <div className="mechanism-outcomes">
        <div className="mechanism-node"><strong>Participant earnings</strong><span>Withdraw within the safe limit</span></div>
        <div className="mechanism-node held"><strong>Refund reserve</strong><span>Return funds with merchant approval</span></div>
      </div>
    </div>
  </figure>;
}

export default function Home() {
  return <>
    <a href="#main" className="skip">Skip to content</a>
    <header className="landing-header wide">
      <Brand />
      <nav aria-label="Primary">
        <a href="#how">Mechanism</a><a href="/inspect/">Explorer</a><a href="/proof/">Proof</a><a href="/developers/">Developers</a>
      </nav>
      <a href="/workspace/" className="button">Open workspace <Arrow /></a>
    </header>
    <main id="main">
      <section className="hero wide">
        <div className="hero-type"><h1>Revenue flows<br />both ways.</h1></div>
        <div className="hero-message">
          <p>Refund-aware settlement for creator marketplaces, affiliate networks, and digital commerce.</p>
          <a href="/workspace/" className="inline-link">Create an agreement <Arrow /></a>
        </div>
        <SettlementDiagram />
      </section>
      <section className="wide editorial" id="how">
        <h2>Keep refunds funded after earnings are paid.</h2>
        <div><p>When a sale is refunded after the proceeds have been distributed, the marketplace may have to recover commissions or cover the gap itself.</p>
          <p>Revora puts each payment in a vault with a committed split and refund cap. Participants can take the portion they’ve earned that leaves the reserve covered. The merchant can approve and execute eligible refunds from that reserve.</p>
          <a href="/inspect/" className="inline-link">Inspect a settlement <Arrow /></a>
        </div>
      </section>
      <section className="wide editorial">
        <h2>Trace every withdrawal back to its limits.</h2>
        <div><p>The X Layer vault checks the participant’s available earnings and the reserve remaining after withdrawal. TapeOut’s Cerebr circuit combines those checks during withdrawal. Solidity enforces both limits independently.</p>
          <a href="/proof/" className="inline-link">Verify the circuit and deployment <Arrow /></a>
        </div>
      </section>
    </main>
    <footer className="landing-footer wide"><Brand /><p>Share the revenue. Share the refund responsibility.</p><a href={repository}>GitHub repository</a></footer>
  </>;
}
