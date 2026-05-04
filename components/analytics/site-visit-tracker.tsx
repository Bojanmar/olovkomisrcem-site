"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function shouldTrackPath(pathname: string) {
  return !(
    pathname.startsWith("/admin-olovkomisrcem") ||
    pathname.startsWith("/review-pdf") ||
    pathname.startsWith("/review-workbook") ||
    pathname.startsWith("/pdf-pristup")
  );
}

export function SiteVisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || !shouldTrackPath(pathname)) {
      return;
    }

    const sessionKey = "olovkomisrcem-site-visit-tracked";

    if (window.sessionStorage.getItem(sessionKey) === "1") {
      return;
    }

    window.sessionStorage.setItem(sessionKey, "1");

    fetch("/api/visit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      keepalive: true,
    }).catch(() => {
      window.sessionStorage.removeItem(sessionKey);
    });
  }, [pathname]);

  return null;
}
