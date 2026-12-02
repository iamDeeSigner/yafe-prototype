"use client";

import dynamic from "next/dynamic";

// Development only. The import sits behind the NODE_ENV check, so production
// builds drop it entirely: nothing from Agentation ships to the live site.
const Agentation =
  process.env.NODE_ENV === "development"
    ? dynamic(() => import("agentation").then((mod) => mod.Agentation), { ssr: false })
    : null;

export function AgentationDevOnly() {
  if (!Agentation) return null;
  return <Agentation />;
}
