import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { Button, Field, Input, Shell, Textarea } from "@/components/ui";
import { joinRoom } from "@/features/rooms/actions";

export default async function JoinByToken({ params }: { params: { token: string } }) {
  const { data: { user } } = await supabaseServer().auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/join/${params.token}`)}`);
  async function action(fd: FormData) { "use server"; await joinRoom(fd); }
  return (
    <Shell title="Ваша карточка">
      <form action={action} className="space-y-5">
        <input type="hidden" name="token" value={params.token} />
        <Field label="Имя"><Input name="displayName" required maxLength={60} /></Field>
        <Field label="Пожелания"><Textarea name="wishes" /></Field>
        <Field label="Интересы"><Textarea name="interests" /></Field>
        <Field label="Хобби"><Input name="hobbies" /></Field>
        <Field label="Любимые категории подарков"><Input name="favoriteCategories" /></Field>
        <Field label="Чего не дарить"><Textarea name="unwanted" /></Field>
        <Field label="Идеи подарков"><Textarea name="giftIdeas" /></Field>
        <Field label="Дополнительно"><Textarea name="extra" /></Field>
        <Button type="submit">Присоединиться</Button>
      </form>
    </Shell>
  );
}
