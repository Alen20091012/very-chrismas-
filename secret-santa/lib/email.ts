import "server-only";
import { Resend } from "resend";
import { emailLayout } from "@/emails/layout";

const resend = () => new Resend(process.env.RESEND_API_KEY!);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

export function sendDrawComplete(to: string, roomName: string, roomId: string) {
  return resend().emails.send({
    from: process.env.EMAIL_FROM!, to, subject: "Жеребьёвка завершена",
    html: emailLayout("Жеребьёвка завершена", `В комнате «${esc(roomName)}» всё готово. Откройте свой кабинет, чтобы узнать, кому вы дарите подарок.`,
      { href: `${process.env.NEXT_PUBLIC_SITE_URL}/rooms/${roomId}/me`, label: "Открыть кабинет" }),
  });
}
