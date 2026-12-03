"use server";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { sendDrawComplete } from "@/lib/email";
import { draw } from "./derange";

export async function runDraw(roomId: string) {
  const { data: { user } } = await supabaseServer().auth.getUser();
  if (!user) return { error: "Не авторизован" };
  const admin = supabaseAdmin();
  const { data: room } = await admin.from("rooms").select("id, organizer_id, status, name").eq("id", roomId).single();
  if (!room || room.organizer_id !== user.id) return { error: "Нет доступа" };
  if (room.status === "drawn") return { error: "Жеребьёвка уже проведена" };

  const { data: ps } = await admin.from("participants").select("id, user_id").eq("room_id", roomId);
  const { data: fp } = await admin.from("forbidden_pairs").select("a, b").eq("room_id", roomId);
  const pairs = draw((ps ?? []).map((p) => p.id), (fp ?? []).map((x) => [x.a, x.b] as [string, string]));
  if (!pairs) return { error: "Не удалось распределить: нужно минимум 3 участника и меньше ограничений" };

  const { error } = await admin.from("assignments").insert(pairs.map(([s, r]) => ({ room_id: roomId, santa_id: s, recipient_id: r })));
  if (error) return { error: "Ошибка записи результата" };
  await admin.from("rooms").update({ status: "drawn", registration_open: false }).eq("id", roomId);

  // Письма без имени получателя: только факт, что жеребьёвка прошла.
  for (const p of ps ?? []) {
    const { data } = await admin.auth.admin.getUserById(p.user_id);
    if (data.user?.email) await sendDrawComplete(data.user.email, room.name, roomId).catch(() => {});
  }
  revalidatePath(`/rooms/${roomId}/admin`);
  return { ok: true };
}
