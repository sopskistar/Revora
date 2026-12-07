"use client";

import { useRef, useState } from "react";

const videoId = "bVLE7p7pc_A";
const watchUrl = `https://youtu.be/${videoId}`;
const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=0&playsinline=1&rel=0`;

export function DemoPlayer() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [showPlayer, setShowPlayer] = useState(false);

  return <>
    <button className="button secondary" type="button" ref={trigger} onClick={() => {
      dialog.current?.showModal();
      setOpen(true);
    }}>Watch Demo <span aria-hidden="true">▶</span></button>
    <dialog className="demo-dialog" ref={dialog} aria-labelledby="demo-heading" onClose={() => {
      setOpen(false);
      setShowPlayer(false);
      trigger.current?.focus();
    }}>
      <div className="demo-dialog-bar">
        <h2 id="demo-heading">Revora product demo</h2>
        <form method="dialog"><button className="button secondary" type="submit" autoFocus>Close</button></form>
      </div>
      {open && <>
        <div className="demo-screen">
          {showPlayer
            ? <iframe src={embedUrl} title="Revora narrated demonstration on YouTube"
                allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                ref={(frame) => { frame?.focus(); }} />
            : <button className="button" type="button" onClick={() => setShowPlayer(true)}>Load YouTube player</button>}
        </div>
        <a className="inline-link" href={watchUrl}>Watch on YouTube</a>
      </>}
    </dialog>
  </>;
}
