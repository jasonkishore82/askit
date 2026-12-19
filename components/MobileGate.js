"use client";

import { useEffect } from "react";
import Brand from "@/components/Brand";

const KEY = "askit.mobileOk";

// On narrow screens askit shows a "not supported" notice. For testing,
// "Continue anyway" hides it for the rest of the browser session.
export default function MobileGate() {
  useEffect(() => {
    if (sessionStorage.getItem(KEY) === "1") {
      document.documentElement.classList.add("mobile-ok");
    }
  }, []);

  function continueAnyway() {
    sessionStorage.setItem(KEY, "1");
    document.documentElement.classList.add("mobile-ok");
  }

  return (
    <div className="mobile-block">
      <Brand height={40} />
      <p>askit isn&apos;t supported on mobile yet. Please open it on a computer.</p>
      <button type="button" className="btn btn-secondary" onClick={continueAnyway}>
        Continue anyway
      </button>
    </div>
  );
}
