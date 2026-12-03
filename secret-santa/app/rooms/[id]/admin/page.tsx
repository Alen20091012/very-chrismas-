import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { runDraw } from "@/features/draw/actions";
import { Button, Shell } from "@/components/ui";

export default async function Admin({ params }: { params: { id: string } }) {
  const supabase = supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/rooms/${params.id}/admin`);
  const { data: room } = await supabase.from("rooms").select("*").eq("id", params.id).eq("organizer_id", user.id).single();
  if (!room) return <Shell title="Нет доступа"><p className="text-champagne">Эта комната вам не принадлежит.</p></Shell>;
  const { data: ps } = await supabase.from("participants").select("id, display_name").eq("room_id", params.id);

  async function draw() { "use server"; await runDraw(params.id); }
  async function close() { "use server";
    await supabaseServer().from("rooms").update({ registration_open: false }).eq("id", params.id).eq("organizer_id", user!.id); }

  return (
    <Shell title={room.name}>
      <div className="space-y-6 text-champagne">
        <p>Участников: <b>{ps?.length ?? 0}</b> из {room.max_participants}. Статус: {room.status === "drawn" ? "жеребьёвка проведена" : room.registration_open ? "регистрация открыта" : "регистрация закрыта"}</p>
        <ul className="list-disc pl-5">{ps?.map((p) => <li key={p.id}>{p.display_name}</li>)}</ul>
        {room.status !== "drawn" && (
          <div className="flex flex-wrap gap-3">
            <form action={close}><Button type="submit" className="!bg-pine">Закрыть регистрацию</Button></form>
            <form action={draw}><Button type="submit" disabled={(ps?.length ?? 0) < 3}>Запустить жеребьёвку</Button></form>
          </div>
        )}
        <p className="text-sm text-champagne/60">Пары вам не показываются и недоступны через API.</p>
      </div>
    </Shell>
  );
}
