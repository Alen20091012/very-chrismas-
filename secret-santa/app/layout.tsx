import type { Metadata } from "next";
import { Cormorant, Golos_Text } from "next/font/google";
import "../styles/globals.css";

const serif = Cormorant({ subsets: ["latin", "cyrillic"], weight: ["400", "500", "600", "700"], variable: "--font-serif" });
const sans = Golos_Text({ subsets: ["latin", "cyrillic"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Тайный Санта — театральная студия Ъ",
  description: "Новогодний обмен подарками труппы студии Ъ. Жеребьёвка, при которой даже организатор не знает, кто кому дарит.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${serif.variable} ${sans.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
