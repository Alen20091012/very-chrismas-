"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Button, Field, Input, Textarea } from "@/components/ui";
import { roomSchema, type RoomInput } from "./schemas";
import { createRoom } from "./actions";

export function CreateRoomForm() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<RoomInput>({ resolver: zodResolver(roomSchema), defaultValues: { currency: "RUB", maxParticipants: 8 } });
  const [result, setResult] = useState<{ roomId?: string; inviteUrl?: string; error?: string }>();

  if (result?.inviteUrl) return (
    <div className="space-y-4 rounded-3xl bg-champagne p-6 text-wine shadow-card">
      <p className="font-serif text-2xl">Комната создана</p>
      <p className="text-sm">Ссылка показывается один раз. Скопируйте её сейчас.</p>
      <input readOnly value={result.inviteUrl} onFocus={(e) => e.currentTarget.select()} className="w-full rounded-xl border border-gold px-3 py-2 text-sm" />
      <a href={`/rooms/${result.roomId}/admin`} className="inline-block rounded-full bg-xmas px-6 py-3 text-champagne">Панель организатора</a>
    </div>
  );
  return (
    <form onSubmit={handleSubmit(async (v) => setResult(await createRoom(v)))} className="space-y-5">
      <Field label="Название комнаты" error={errors.name?.message}><Input {...register("name")} /></Field>
      <Field label="Ваше имя" error={errors.organizerName?.message}><Input {...register("organizerName")} /></Field>
      <Field label="Описание"><Textarea {...register("description")} /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Бюджет" error={errors.budget?.message}><Input type="number" {...register("budget")} /></Field>
        <Field label="Валюта"><select {...register("currency")} className="w-full rounded-xl border border-gold/50 bg-champagne px-4 py-3 text-wine">
          {["RUB", "USD", "EUR", "KZT", "BYN", "UAH"].map((c) => <option key={c}>{c}</option>)}</select></Field>
      </div>
      <Field label="Количество участников" error={errors.maxParticipants?.message}><Input type="number" {...register("maxParticipants")} /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Регистрация до" error={errors.registrationDeadline?.message}><Input type="date" {...register("registrationDeadline")} /></Field>
        <Field label="Дата обмена" error={errors.exchangeDate?.message}><Input type="date" {...register("exchangeDate")} /></Field>
      </div>
      <Field label="Правила"><Textarea {...register("rules")} /></Field>
      {result?.error && <p className="text-[#ff9a9e]">{result.error}</p>}
      <Button type="submit" disabled={isSubmitting}>Создать комнату</Button>
    </form>
  );
}
