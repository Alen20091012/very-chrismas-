"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Button, Field, Input, Shell } from "@/components/ui";

function Form() {
  const next = useSearchParams().get("next") ?? "/";
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email"));
    const { error } = await supabaseBrowser().auth.signInWithOtp({
      email, options: { emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    error ? setErr("Не удалось отправить письмо") : setSent(true);
  }
  if (sent) return <p className="text-champagne">Ссылка для входа отправлена. Откройте письмо на этом устройстве.</p>;
  return (
    <form onSubmit={submit} className="space-y-5">
      <Field label="Email" error={err}><Input name="email" type="email" required autoComplete="email" /></Field>
      <Button type="submit">Получить ссылку для входа</Button>
    </form>
  );
}
export default function Login() { return <Shell title="Вход по email"><Suspense><Form /></Suspense></Shell>; }
