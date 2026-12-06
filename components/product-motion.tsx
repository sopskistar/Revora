"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type LedgerStage = {
  title: string;
  reserve: string;
  refunded: string;
  withdrawn: string;
  allocations: string[];
};

const roles = ["Merchant", "Affiliate", "Creator", "Marketplace"];
const sectionId = "product-screens";
const showcaseMotion = "(min-width: 850px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)";

export function SettlementLedger({ payment, stages }: { payment: string; stages: LedgerStage[] }) {
  const [selected, setSelected] = useState(0);
  const stage = stages[selected];
  const initial = stages[0].allocations;
  const asPercent = (amount: string) => `${Number(amount) / Number(payment) * 100}%`;
  return <div className="ledger-illustration">
    <div className="ledger-backdrop" aria-hidden="true" />
    <section className="hero-ledger" aria-label="How one payment settles">
      <header className="hero-ledger-head">
        <div><span className="caption">Agreement #1</span><h2>Payment ledger</h2></div>
        <a href="/inspect/?order=1" className="ledger-verified"><i /> Verified onchain <span aria-hidden="true">↗</span></a>
      </header>
      <div className="ledger-tabs" aria-label="Settlement stages">
        {stages.map((step, index) => <button key={step.title} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>{step.title}</button>)}
      </div>
      <div className="ledger-flow" data-stage={selected}>
        <div className="ledger-tender"><span className="token-mark" aria-hidden="true">r</span><div><strong>{payment} rUSD</strong><span>Buyer payment</span></div></div>
        <div className="ledger-route" aria-hidden="true"><i /><i /></div>
        <div className="ledger-balances" aria-live="polite">
          <div><span>Protected reserve</span><strong>{stage.reserve}<small> rUSD</small></strong></div>
          <div><span>Refunded</span><strong>{stage.refunded}<small> rUSD</small></strong></div>
          <div><span>Withdrawn</span><strong>{stage.withdrawn}<small> rUSD</small></strong></div>
        </div>
        <div className="ledger-strip" aria-hidden="true" style={{ "--reserve-width": asPercent(stage.reserve), "--refund-width": asPercent(stage.refunded), "--withdrawn-width": asPercent(stage.withdrawn) } as CSSProperties}>
          <i /><i /><i />
        </div>
      </div>
      <div className="ledger-entitlements">
        <span className="caption">Beneficiary entitlements · rUSD</span>
        {roles.map((role, index) => <div className="ledger-entitlement" key={role}>
          <span>{role}</span><div className="ledger-amount-bar" aria-hidden="true"><i style={{ width: `${Number(stage.allocations[index]) / Number(initial[0]) * 100}%` }} /></div>
          <strong>{stage.allocations[index]}</strong>
        </div>)}
      </div>
    </section>
  </div>;
}

const screens = [
  { id: "merchant", title: "Merchant workspace", note: "Set the revenue split and refund policy before a buyer pays.", href: "/workspace/" },
  { id: "checkout", title: "Buyer checkout", note: "Review the payment terms and follow the confirmed receipt.", href: "/checkout/?order=1" },
  { id: "earnings", title: "Beneficiary earnings", note: "See adjusted earnings, protected funds, and prior payouts.", href: "/participants/?order=1" },
  { id: "refund", title: "Refund management", note: "Review the refund policy, remaining obligation, and settlement state.", href: "/workspace/?order=1#refund-controls" },
  { id: "settlements", title: "Live Settlements", note: "Trace five verified mainnet settlements to their individual receipts.", href: "/settlements/" },
  { id: "attacks", title: "Break Revora", note: "Inspect fourteen checks of refund reserves and withdrawal rules.", href: "/attacks/" },
  { id: "proof", title: "Protocol proof", note: "Follow the X Layer contract and Cerebr circuit verification.", href: "/proof/" },
];

export function ProductShowcase() {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const current = screens[active];

  useEffect(() => {
    const section = track.current;
    const panel = stage.current;
    if (!section || !panel) return;

    const motion = matchMedia(showcaseMotion);
    let nearViewport = false;
    let frame = 0;
    let top = 0;
    let travel = 0;
    const sync = () => {
      frame = 0;
      if (!motion.matches || !nearViewport || travel <= 0) return;
      const progress = (scrollY + 20 - top) / travel;
      const next = Math.max(0, Math.min(screens.length - 1, Math.round(progress * (screens.length - 1))));
      setActive(next);
    };
    const queue = () => {
      if (nearViewport && motion.matches && !frame) frame = requestAnimationFrame(sync);
    };
    const measure = () => {
      const bounds = section.getBoundingClientRect();
      top = bounds.top + scrollY;
      travel = bounds.height - panel.offsetHeight;
      queue();
    };
    const intersection = new IntersectionObserver(([entry]) => {
      nearViewport = entry.isIntersecting;
      if (nearViewport) measure();
    }, { rootMargin: "80px" });
    const resize = new ResizeObserver(measure);
    intersection.observe(section);
    resize.observe(section);
    resize.observe(panel);
    window.addEventListener("scroll", queue, { passive: true });
    motion.addEventListener("change", measure);
    return () => {
      intersection.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", queue);
      motion.removeEventListener("change", measure);
      cancelAnimationFrame(frame);
    };
  }, []);

  function select(index: number) {
    const next = (index + screens.length) % screens.length;
    setActive(next);
    if (!matchMedia(showcaseMotion).matches || !track.current || !stage.current) return;
    const distance = track.current.offsetHeight - stage.current.offsetHeight;
    window.scrollTo({ top: scrollY + track.current.getBoundingClientRect().top - 19 + next * distance / (screens.length - 1), behavior: "instant" });
  }

  return <section id={sectionId} className="showcase-track" ref={track} aria-labelledby="showcase-title">
    <div className="showcase-stage" ref={stage}>
      <div className="showcase-heading wide">
        <p className="caption">Inside Revora</p>
        <h2 id="showcase-title">One agreement, from checkout to payout.</h2>
      </div>
      <div className="screen-space" aria-hidden="true">
        {screens.map((screen, index) => {
          const offset = (index - active + screens.length + 3) % screens.length - 3;
          return <div className="screen-plane" key={screen.id} data-position={offset}>
            {/* Static local captures of the real application. Intrinsic dimensions keep the stage stable. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/showcase/${screen.id}.webp`} width="1200" height="780" loading={index < 2 || index === screens.length - 1 ? "eager" : "lazy"} fetchPriority={index === 0 ? "auto" : "low"} decoding="async" alt="" />
          </div>;
        })}
      </div>
      <div className="showcase-controls wide">
        <div className="showcase-controls-step">
          <button type="button" className="showcase-arrow" onClick={() => select(active - 1)} aria-label="Previous product screen">←</button>
          <span className="caption">{active + 1} / {screens.length}</span>
          <button type="button" className="showcase-arrow" onClick={() => select(active + 1)} aria-label="Next product screen">→</button>
        </div>
        <div className="showcase-description"><strong>{current.title}</strong><p>{current.note}</p></div>
        <a className="inline-link" href={current.href}>Open screen <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>;
}
