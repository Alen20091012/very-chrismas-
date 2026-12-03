import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { Shell } from "@/components/ui";
import { CreateRoomForm } from "@/features/rooms/CreateRoomForm";

export default async function NewRoom() {
  const { data: { user } } = await supabaseServer().auth.getUser();
  if (!user) redirect("/login?next=/rooms/new");
  return <Shell title="Новая комната"><CreateRoomForm /></Shell>;
}
