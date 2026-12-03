import { forwardRef } from "react";
const base = "w-full rounded-xl border border-gold/50 bg-champagne px-4 py-3 text-wine placeholder:text-wine/40";
export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>((p, r) => <input ref={r} {...p} className={base} />);
Input.displayName = "Input";
export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>((p, r) => <textarea ref={r} rows={3} {...p} className={base} />);
Textarea.displayName = "Textarea";
export const Field = ({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) => (
  <label className="block"><span className="mb-1.5 block text-sm text-champagne/80">{label}</span>{children}
    {error && <span className="mt-1 block text-sm text-[#ff9a9e]">{error}</span>}</label>
);
export const Button = (p: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button {...p} className={`rounded-full bg-xmas px-8 py-3.5 font-medium text-champagne shadow-card hover:brightness-110 disabled:opacity-50 ${p.className ?? ""}`} />
);
export const Shell = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <main className="min-h-screen bg-[radial-gradient(120%_90%_at_50%_0%,#7a1a1f_0%,#5A1014_60%,#2A0A0C_100%)] px-5 py-12">
    <div className="mx-auto max-w-xl"><a href="/" className="font-serif text-xl text-gold">Secret Santa</a>
      <h1 className="mb-8 mt-4 font-serif text-4xl text-champagne md:text-5xl">{title}</h1>{children}</div>
  </main>
);
