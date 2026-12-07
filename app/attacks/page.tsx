import type { Metadata } from "next";
import { AppShell, paths } from "@/components/shared";
import report from "@/evidence/break-revora.json";

export const metadata: Metadata = { title: "Break Revora", description: "Reproducible challenges to Revora’s reserve, refund and withdrawal controls." };
const repo = "https://github.com/sopskistar/Revora/blob/main/";

export default function BreakRevora() {
  const matched = report.results.filter(({ result }) => result === "matched").length;
  return <AppShell screen="attacks" title="Break Revora" introduction="We challenged Revora's refund reserves, settlement accounting and withdrawal authorization. Inspect recorded local and isolated-fork tests of Revora’s financial safeguards.">
    <section className="evidence-plate" aria-labelledby="evidence-run-heading">
      <div>
        <p className="evidence-kicker">Defensive verification run</p>
        <h2 id="evidence-run-heading">{matched} of {report.results.length} outcomes matched</h2>
        <p>Funded orders, rejected actions and post-action reconciliation. {report.balanceNote}</p>
      </div>
      <div className="evidence-provenance">
        <span><time dateTime={report.generatedAt}>{report.generatedAt.slice(0, 10)} UTC</time> · Foundry</span>
        <span>Build <code title={report.build}>{report.build.slice(0, 12)}</code></span>
        <a href={`${repo}evidence/break-revora.json`}>Machine-readable results</a>
      </div>
    </section>
    <div className="evidence-split">
      <section className="evidence-cases" aria-labelledby="casebook-heading">
        <h2 id="casebook-heading">The casebook</h2>
        {report.results.map((row) => <article key={row.id} id={row.id} className="evidence-case">
          <div className="evidence-meta"><span>{row.layer}</span><span>{row.environment}</span></div>
          <h3><a href={`#${row.id}`}>{row.title}</a></h3>
          <p><strong>Attempt</strong> {row.objective}</p>
          <p className="evidence-result"><strong>{row.result === "matched" ? "Observed" : row.result === "unexpected" ? "Unexpected outcome" : "Unverified"}</strong> {row.actual}</p>
          <details>
            <summary>Open technical evidence</summary>
            <dl className="detail-list">
              <div><dt>Financial state</dt><dd>{row.state}</dd></div>
              <div><dt>Rule under test</dt><dd>{row.layer}</dd></div>
              <div><dt>Expected outcome</dt><dd>{row.expected}</dd></div>
              <div><dt>Evidence integrity</dt><dd>{row.result === "matched" ? "Matched recorded execution. The verifier replays this assertion and checks source digests." : "Needs investigation."}</dd></div>
              <div><dt>Run scope</dt><dd>{row.environment}{row.forkBlock ? ` · pinned block ${row.forkBlock.toLocaleString("en-US")}` : " · disposable contract fixture"}. No public transaction hash.</dd></div>
            </dl>
            <h4>Reproduce in Foundry</h4>
            <pre><code>{row.reproduction}</code></pre>
            <h4>Protection and test source</h4>
            <ul className="evidence-sources">{row.sources.map((source) => <li key={source}><a href={`${repo}${source}`}>{source}</a></li>)}</ul>
          </details>
        </article>)}
      </section>
      <aside className="evidence-aside" aria-labelledby="evidence-scope-heading">
        <h2 id="evidence-scope-heading">Where it ran</h2>
        <dl>
          <dt>Local Foundry</dt><dd>Disposable orders and deliberately controlled processor responses.</dd>
          <dt>Isolated X Layer fork</dt><dd>Real Cerebr code executed in a local EVM from a pinned mainnet snapshot.</dd>
          <dt>Mainnet simulation</dt><dd>A read-only call can reject without creating a transaction or an explorer receipt.</dd>
          <dt>Confirmed X Layer mainnet</dt><dd>Broadcast operations are linked from the settlement evidence.</dd>
        </dl>
        <p>These scenarios cover specific financial and authorization rules. Revora has no independent audit.</p>
        <div className="evidence-sources"><a href={`${repo}ATTACKS.md`}>Read the evidence report</a><a href={paths.demo}>Replay a mainnet settlement</a><a href={paths.settlements}>Open live settlements</a></div>
      </aside>
    </div>
  </AppShell>;
}
