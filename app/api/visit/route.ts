import { NextResponse } from "next/server";

import { recordSiteVisit } from "@/lib/site-visits";

export async function POST() {
  try {
    await recordSiteVisit();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Site visit tracking failed", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
