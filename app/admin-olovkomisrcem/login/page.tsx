import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { LoginClient } from "./login-client";
import { getAdminUsername, hasAdminSessionCookie } from "@/lib/admin-auth";

export default async function AdminLoginPage() {
  const cookieStore = await cookies();

  if (hasAdminSessionCookie(cookieStore)) {
    redirect("/admin-olovkomisrcem");
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#fff8fb_0%,#f5faff_100%)]">
      <div className="container-shell py-8 sm:py-10">
        <section className="mx-auto max-w-[34rem] rounded-[34px] border border-white/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(250,252,255,0.94))] px-5 py-6 shadow-[0_28px_90px_-54px_rgba(32,50,79,0.28)] sm:px-8 sm:py-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
            Admin prijava
          </p>
          <h1 className="mt-2 text-[2rem] font-semibold tracking-[-0.06em] text-[#233750]">
            Olovkom i srcem
          </h1>
          <p className="mt-3 text-sm leading-7 text-[#6b7f9d]">
            Prijavi se korisničkim imenom i lozinkom da pristupiš admin panelu za porudžbine.
          </p>

          <LoginClient defaultUsername={getAdminUsername()} />
        </section>
      </div>
    </main>
  );
}
