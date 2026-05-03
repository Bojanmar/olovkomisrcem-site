"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type LoginClientProps = {
  defaultUsername: string;
};

export function LoginClient({ defaultUsername }: LoginClientProps) {
  const router = useRouter();
  const [username, setUsername] = useState(defaultUsername);
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const payload = (await response.json()) as { ok: boolean; message?: string };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.message || "Prijava nije uspela.");
      }

      router.push("/admin-olovkomisrcem");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Prijava nije uspela.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <label className="block space-y-2">
        <span className="text-sm font-medium text-[#233750]">Korisničko ime</span>
        <input
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          className="min-h-12 w-full rounded-[18px] border border-[rgba(187,202,226,0.5)] bg-white px-4 text-sm text-[#233750] outline-none transition focus:border-[#df7e9f]"
          placeholder="admin"
          required
        />
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-medium text-[#233750]">Lozinka</span>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="min-h-12 w-full rounded-[18px] border border-[rgba(187,202,226,0.5)] bg-white px-4 text-sm text-[#233750] outline-none transition focus:border-[#df7e9f]"
          placeholder="Unesi lozinku"
          required
        />
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,#e88db1,#df7e9f)] px-6 text-sm font-semibold text-white shadow-[0_22px_38px_-24px_rgba(223,126,159,0.54)] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? "Prijavljujem..." : "Prijavi se"}
      </button>

      {message ? (
        <p className="rounded-[16px] border border-[rgba(180,35,24,0.12)] bg-[rgba(180,35,24,0.04)] px-4 py-3 text-sm leading-6 text-[#b42318]">
          {message}
        </p>
      ) : null}
    </form>
  );
}
