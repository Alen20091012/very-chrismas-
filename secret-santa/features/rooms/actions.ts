"use server";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { emailHash, newToken, rateLimit, sha256 } from "@/lib/security";
import { joinSchema, roomSchema, type RoomInput } from "./schemas";

export async function createRoom(input: RoomInput) {
  const parsed = roomSchema.safeParse(input);
  if (!parsed.success) return { error: "Проверьте поля формы" };
  const supabase = supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Войдите, чтобы создать комнату" };
  if (!rateLimit(`create:${user.id}`, 5, 3_600_000)) return { error: "Слишком много комнат за час" };

  const v = parsed.data;
  const { data: room, error } = await supabase.from("rooms").insert({
    organizer_id: user.id, name: v.name, organizer_name: v.organizerName, description: v.description || null,
    budget: v.budget, currency: v.currency, max_participants: v.maxParticipants,
    exchange_date: v.exchangeDate, registration_deadline: v.registrationDeadline, rules: v.rules || null,
  }).select("id").single();
  if (error || !room) return { error: "Не удалось создать комнату" };

  const token = newToken();
  const admin = supabaseAdmin();
  await admin.from("invitations").insert({
    room_id: room.id, token_hash: sha256(token),
    expires_at: new Date(v.registrationDeadline + "T23:59:59Z").toISOString(),
  });
  // Токен показывается один раз: в БД только его хэш.
  return { roomId: room.id, inviteUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/join/${token}` };
}

export async function joinRoom(formData: FormData) {
  const parsed = joinSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Проверьте поля формы" };
  const supabase = supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return { error: "Сначала подтвердите email" };
  if (!rateLimit(`join:${user.id}`, 10)) return { error: "Слишком много попыток" };

  const v = parsed.data;
  const admin = supabaseAdmin();
  const { data: inv } = await admin.from("invitations").select("id, room_id, single_use, used_at, expires_at")
    .eq("token_hash", sha256(v.token)).maybeSingle();
  if (!inv || new Date(inv.expires_at) < new Date() || (inv.single_use && inv.used_at)) return { error: "Приглашение недействительно" };

  const { data: room } = await admin.from("rooms").select("id, status, registration_open, max_participants").eq("id", inv.room_id).single();
  if (!room || room.status !== "open" || !room.registration_open) return { error: "Регистрация закрыта" };
  const { count } = await admin.from("participants").select("id", { count: "exact", head: true }).eq("room_id", room.id);
  if ((count ?? 0) >= room.max_participants) return { error: "Комната заполнена" };

  const { data: p, error } = await admin.from("participants").insert({
    room_id: room.id, user_id: user.id, display_name: v.displayName, email_hash: emailHash(user.email),
  }).select("id").single();
  if (error || !p) return { error: error?.code === "23505" ? "Вы уже в этой комнате" : "Не удалось присоединиться" };

  await admin.from("wishlists").insert({
    participant_id: p.id, wishes: v.wishes, interests: v.interests, hobbies: v.hobbies,
    favorite_categories: v.favoriteCategories, unwanted: v.unwanted, gift_ideas: v.giftIdeas, extra: v.extra,
  });
  if (inv.single_use) await admin.from("invitations").update({ used_at: new Date().toISOString() }).eq("id", inv.id);
  redirect(`/rooms/${room.id}/me`);
}
