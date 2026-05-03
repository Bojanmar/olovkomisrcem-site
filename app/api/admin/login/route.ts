import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import {
  buildAdminSessionCookie,
  isAdminCredentialsValid,
} from "@/lib/admin-auth";

type LoginPayload = {
  username?: string;
  password?: string;
};

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as LoginPayload;
    const username = payload.username?.trim() || "";
    const password = payload.password || "";

    if (!isAdminCredentialsValid(username, password)) {
      return NextResponse.json(
        { ok: false, message: "Pogrešno korisničko ime ili lozinka." },
        { status: 401 },
      );
    }

    const cookieStore = await cookies();
    const sessionCookie = buildAdminSessionCookie();
    cookieStore.set(
      sessionCookie.name,
      sessionCookie.value,
      sessionCookie.options,
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin login failed", error);
    return NextResponse.json(
      { ok: false, message: "Prijava nije uspela." },
      { status: 500 },
    );
  }
}
