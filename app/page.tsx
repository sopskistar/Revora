import { DemoPlayer } from "@/components/demo-player";
import { Brand } from "@/components/shared";
import { ProductShowcase, SettlementLedger } from "@/components/product-motion";
import { formatAmount, mainnetExplorer, repository } from "@/web/chain";
import verification from "@/evidence/xlayer-mainnet-verification.json";
import "./landing.css";

const evidence = verification[0];
const agreement = evidence.verifiedCases.find((item) => item.orderId === evidence.agreement.id && item.partialRefund);
if (!agreement?.partialRefund) throw new Error("Missing verified Agreement #1 evidence");
const canonical = agreement;
const partial = agreement.partialRefund;
const amount = (value: string) => formatAmount(BigInt(value));
const stages = [
  { title: "Payment", reserve: amount((BigInt(canonical.payment) - BigInt(partial.vault) + BigInt(partial.obligation)).toString()), refunded: "0", withdrawn: "0", allocations: canonical.originalEntitlements.map(amount) },
  { title: "First refund", reserve: amount(partial.obligation), refunded: amount((BigInt(canonical.payment) - BigInt(partial.vault)).toString()), withdrawn: "0", allocations: partial.adjusted.map(amount) },
  { title: "Settled", reserve: amount(canonical.reserve), refunded: amount(canonical.refunded), withdrawn: amount(canonical.withdrawn), allocations: canonical.adjustedEntitlements.map(amount) },
];
const total = (key: "payment" | "refunded" | "withdrawn" | "reserve") => formatAmount(evidence.verifiedCases.reduce((sum, item) => sum + BigInt(item[key]), 0n));

const reserveAgreement = evidence.verifiedCases.find(({ orderId }) => orderId === "5");
if (!reserveAgreement?.reserveAfterFirstWithdrawal) throw new Error("Missing verified Agreement #5 reserve checkpoint");
const checkpoint = reserveAgreement.reserveAfterFirstWithdrawal;
const reserveAmounts = {
  payment: amount(reserveAgreement.payment),
  firstWithdrawal: amount(checkpoint.withdrawn),
  remainingVault: amount(checkpoint.vault),
  protectedReserve: amount(checkpoint.reserve),
  refunded: amount(reserveAgreement.refunded),
  withdrawn: amount(reserveAgreement.withdrawn),
  finalVault: amount(reserveAgreement.vault),
};

function publicMedia(value?: string) {
  if (!value || value.includes("\\")) return undefined;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch { /* Incomplete release configuration keeps the demo hidden. */ }
}

const video = publicMedia(process.env.REVORA_DEMO_VIDEO_URL);
const poster = publicMedia(process.env.REVORA_DEMO_POSTER_URL);
const captions = publicMedia(process.env.REVORA_DEMO_CAPTIONS_URL);
const demo = process.env.REVORA_DEMO_APPROVED === "1" && video && poster ? { video, poster, captions } : undefined;

function RefundRecovery() {
  return <section className="wide landing-section refund-story" id="origin" aria-labelledby="refund-story-title">
    <div className="section-heading">
      <h2 id="refund-story-title">The hidden cost of shared revenue.</h2>
      <p>A sale can pay a merchant, creator, affiliate, and marketplace. If the buyer gets a refund after payout, the merchant or platform may have to cover it while recovering the others’ shares.</p>
    </div>
    <div className="refund-story-body">
      <div className="returnsplit">
        <p className="caption">Originally ReturnSplit</p>
        <blockquote>“When a sale is reversed, every commission should reverse correctly too.”</blockquote>
        <p>That idea became Revora. Commit the refund cap before checkout and protect those funds in the vault as participants withdraw earnings.</p>
      </div>
      <dl className="recovery-sources" aria-label="Documented refund recovery mechanisms">
        <div><dt><a href="https://docs.stripe.com/api/transfer_reversals">Stripe Connect <Arrow diagonal /></a></dt><dd>Some transfer reversals require funds in the recipient’s balance.</dd></div>
        <div><dt><a href="https://docs.adyen.com/marketplaces/split-transactions/split-refunds">Adyen <Arrow diagonal /></a></dt><dd>Without applicable split instructions or defaults, the refund can be booked to the platform’s liable balance.</dd></div>
        <div><dt><a href="https://simple-affiliate.com/blogs/faqs/faq-what-do-the-earnings-figures-on-the-affiliate-dashboard-mean#unpaid">Simple Affiliate <Arrow diagonal /></a></dt><dd>A reversed commission after payout can leave a negative balance that future commissions offset.</dd></div>
      </dl>
    </div>
  </section>;
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>;
}

export default function Home() {
  return <div className="landing">
    <a href="#main" className="skip">Skip to content</a>
    <header className="landing-header wide">
      <Brand />
      <nav aria-label="Primary">
        <a href="#how">How it works</a><a href="/demo/">Demo</a><a href="#product-screens">Product</a><a href="/settlements/">Settlements</a><a href="/proof/">Proof</a><a href="/attacks/">Break It</a>
      </nav>
      <a href="/workspace/" className="button">Launch App <Arrow diagonal /></a>
    </header>
    <main id="main">
      <section className="hero wide">
        <div className="hero-copy">
          <p className="hero-flag"><i /> Refund-aware revenue sharing</p>
          <h1>Split the revenue.<br /><em>Share the refund.</em></h1>
          <p className="hero-lead">When a sale has multiple earners, the merchant shouldn’t carry the whole refund. Revora protects refundable funds and adjusts everyone’s earnings when money goes back to the buyer.</p>
          <div className="hero-actions">
            <a href="/demo/" className="button">Try Demo <Arrow /></a>
            <a href="/settlements/" className="button secondary">Live Settlements <Arrow /></a>
            {demo && <DemoPlayer {...demo} />}
          </div>
          <p className="hero-proof"><a href="/inspect/?order=1">Agreement #1</a> · {amount(canonical.payment)} rUSD paid · {amount(canonical.refunded)} refunded · {amount(canonical.withdrawn)} withdrawn</p>
        </div>
        <SettlementLedger payment={amount(canonical.payment)} stages={stages} />
      </section>
      <div className="provenance-rail">
        <div className="wide">
          <span className="caption">Verified infrastructure</span>
          <a href="/settlements/"><span className="rail-icon" aria-hidden="true">×</span> X Layer mainnet</a>
          <a href="/proof/"><span className="rail-icon" aria-hidden="true">◈</span> TapeOut · Cerebr circuit {evidence.circuitId}</a>
          <a href="/inspect/?order=1">{canonical.tapeOutAuthorizations} authorizations on Agreement #1 <Arrow diagonal /></a>
        </div>
      </div>
      <RefundRecovery />
      <section className="wide landing-section refund-mechanism" id="how">
        <div className="section-heading"><p className="caption">Refund solvency</p><h2>Keep a refund funded after the sale.</h2><p>Commit the policy before checkout so every participant knows their share and exactly how refunds affect it.</p></div>
        <div className="feature-spread">
          <article className="feature-panel">
            <div className="feature-reserve">
              <p className="caption">Agreement #5 · {reserveAmounts.payment} rUSD paid</p>
              <div className="reserve-outline"><span>Left in vault after {reserveAmounts.firstWithdrawal} rUSD withdrawal</span><strong>{reserveAmounts.remainingVault} <small>rUSD</small></strong></div>
              <div className="reserve-breakdown reserve-proof-links"><a href={`${mainnetExplorer}/tx/${checkpoint.hash}`}>{reserveAmounts.protectedReserve} rUSD stayed protected <Arrow diagonal /></a></div>
            </div>
            <h3>Pay out without draining the reserve.</h3><p>The buyer then received an eligible {reserveAmounts.refunded} rUSD refund. The agreement settled with {reserveAmounts.withdrawn} rUSD withdrawn and {reserveAmounts.finalVault} left in the vault.</p>
            <a href="/settlements/#settlement-05" className="inline-link">See Agreement #5 <Arrow /></a>
          </article>
          <article className="feature-panel">
            <div className="feature-payout" aria-label="Agreement 1 revised entitlement after the first refund">
              <div className="caption">Agreement #1 · after first refund</div>
              <div><span>Original beneficiary total</span><strong>{amount(canonical.payment)} rUSD</strong></div>
              <div><span>Customer refund</span><strong>−{stages[1].refunded} rUSD</strong></div>
              <div><span>Adjusted beneficiary total</span><strong>{amount(partial.vault)} rUSD</strong></div>
            </div>
            <h3>Recalculate every share.</h3><p>The approved refunds ultimately returned {amount(canonical.refunded)} rUSD and participants withdrew {amount(canonical.withdrawn)} rUSD from the original {amount(canonical.payment)} rUSD payment.</p>
            <a href="/settlements/#settlement-02" className="inline-link">See Agreement #1 <Arrow /></a>
          </article>
        </div>
      </section>
      <ProductShowcase />
      <section className="wide landing-section mainnet-proof">
        <div className="section-heading"><p className="caption">Mainnet evidence</p><h2>Every amount reconciles.</h2><p>Five protocol validation scenarios cover standard payouts, refunds, and withdrawals while reserves stay protected.</p></div>
        <div className="proof-board">
          <div className="proof-balance" aria-label="Funded, refunded and withdrawn totals">
            <div><span>Funded</span><strong>{total("payment")} <small>rUSD</small></strong></div>
            <div><span>Refunded</span><strong>{total("refunded")} <small>rUSD</small></strong></div>
            <div><span>Withdrawn</span><strong>{total("withdrawn")} <small>rUSD</small></strong></div>
            <div><span>Outstanding reserves</span><strong>{total("reserve")} <small>rUSD</small></strong></div>
          </div>
          <dl className="proof-numbers">
            <div><dt>Completed settlements</dt><dd>{evidence.verifiedCases.length}</dd></div>
            <div><dt>Confirmed transactions</dt><dd>{evidence.transactionCount}</dd></div>
            <div><dt>TapeOut authorizations</dt><dd>{evidence.tapeOutAuthorizations}</dd></div>
            <div><dt>Network fees</dt><dd>{evidence.gasOkb} OKB</dd></div>
          </dl>
          <footer><p>rUSD is an unbacked test asset. These onchain records show protocol validation activity.</p><a href="/settlements/" className="inline-link">Browse verified receipts <Arrow /></a></footer>
        </div>
      </section>
      <section className="wide landing-section landing-technical">
        <div className="section-heading"><p className="caption">Withdrawal authorization</p><h2>Every payout has a limit.</h2></div>
        <div><p>Programmable refund-aware revenue settlement infrastructure powered by TapeOut and X Layer. Protect customer refunds, distribute revenue fairly, and prevent underfunded refund obligations.</p><p>Each order combines a committed refund liability with verifiable entitlements and an enforced withdrawal limit. TapeOut’s Cerebr circuit combines the entitlement and reserve checks. The X Layer vault independently enforces both and performs the accounting.</p><div className="button-row"><a href="/proof/" className="inline-link">Verify the proof <Arrow /></a><a href="/attacks/" className="inline-link">Break It <Arrow /></a></div></div>
      </section>
      <section className="wide landing-section landing-close">
        <div><h2>Share revenue with refund protection.</h2><p>For affiliate platforms, creator marketplaces, and digital-product stores.</p></div>
        <a href="/workspace/" className="button">Launch App <Arrow diagonal /></a>
      </section>
    </main>
    <footer className="landing-footer wide"><Brand /><div><a href="/developers/">Developers</a><a href="/settlements/">Live Settlements</a><a href={repository}>GitHub <Arrow diagonal /></a></div></footer>
  </div>;
}
