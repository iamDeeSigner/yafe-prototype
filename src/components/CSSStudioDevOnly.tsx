"use client";

import { useEffect } from "react";

// Development only. Production builds drop the import entirely: nothing from
// CSS Studio ships to the live site.
export function CSSStudioDevOnly() {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      import("cssstudio").then((mod: { startStudio: () => void }) => mod.startStudio());
    }
  }, []);

  return null;
}
