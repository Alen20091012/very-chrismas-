import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { Shell } from "@/components/ui";

const rows: [string, string][] = [["wishes", "Пожелания"], ["interests", "Интересы"], ["hobbies", "Хобби"],
  ["favorite_categories", "Любимые категории"], ["unwanted", "Не дарить"], ["gift_ideas", "Идеи подарков"], ["extra", "Дополнительно"]];

export default async function Me({ params }: { params: { id: string } }) {
  const supabase = supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/rooms/${params.id}/me`);
  const { data: room } = await supabase.from("rooms").select("name, budget, currency, exchange_date, status").eq("id", params.id).single();
  if (!room) return <Shell title="Комната не найдена"><p className="text-champagne">Вы не участник этой комнаты.</p></Shell>;
  if (room.status !== "drawn") return <Shell title={room.name}><p className="text-champagne">Жеребьёвка ещё не проведена. Мы напишем вам, когда всё будет готово.</p></Shell>;

  const { data } = await supabase.rpc("get_my_recipient", { r: params.id });
  const rec = data?.[0];
  const days = Math.max(0, Math.ceil((new Date(room.exchange_date).getTime() - Date.now()) / 86_400_000));
  return (
    <Shell title={rec ? `Вы дарите: ${rec.display_name}` : room.name}>
      <div className="space-y-6 rounded-3xl bg-champagne p-6 text-wine shadow-card">
        <p>Бюджет: <b>{room.budget} {room.currency}</b>. Вручение {room.exchange_date}, осталось дней: <b>{days}</b>.</p>
        {rows.map(([k, label]) => rec?.[k as keyof typeof rec] ? (
          <div key={k}><p className="font-serif text-xl text-gold">{label}</p><p className="whitespace-pre-line">{String(rec[k as keyof typeof rec])}</p></div>
        ) : null)}
        <p className="text-sm text-wine/70">Анонимный чат появится на Этапе 8.</p>
      </div>
    </Shell>
  );
}
