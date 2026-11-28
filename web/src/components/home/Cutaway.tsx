"use client";

import { useEffect } from "react";
import { startCutaway } from "./cutaway-engine";

/* Starts the "Inside the lining" scroll cutaway (cutaway-engine.js, the static
   site's cutaway.js) on the server-rendered [data-cutaway] section.
   labels: the diagram labels, translated on the server. */
export default function Cutaway({ labels }: { labels: Record<string, string> }) {
  useEffect(() => {
    const root = document.querySelector("[data-cutaway]");
    return startCutaway(root, (s: string) => labels[s] ?? s);
  }, [labels]);
  return null;
}
