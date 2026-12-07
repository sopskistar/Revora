"use client";

import { useRef, useState } from "react";

type DemoMedia = { video: string; poster: string; captions?: string };

export function DemoPlayer({ video, poster, captions }: DemoMedia) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  return <>
    <button className="button secondary" type="button" ref={trigger} onClick={() => {
      dialog.current?.showModal();
      setOpen(true);
    }}>Watch Demo <span aria-hidden="true">▶</span></button>
    <dialog className="demo-dialog" ref={dialog} aria-labelledby="demo-heading" onClose={() => {
      setOpen(false);
      trigger.current?.focus();
    }}>
      <div className="demo-dialog-bar">
        <h2 id="demo-heading">Revora product demo</h2>
        <form method="dialog"><button className="button secondary" type="submit" autoFocus>Close</button></form>
      </div>
      {open && <video controls playsInline preload="none" crossOrigin={captions ? "anonymous" : undefined} poster={poster} aria-label="Revora product demo">
        <source src={video} type="video/mp4" />
        {captions && <track kind="captions" src={captions} srcLang="en" label="English" />}
      </video>}
      {open && <a className="inline-link" href={video}>Open video directly</a>}
    </dialog>
  </>;
}
