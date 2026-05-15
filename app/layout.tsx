import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Música Eterna | Músicas personalizadas sob encomenda",
  description:
    "Transforme histórias reais em músicas personalizadas com letra, melodia e voz para homenagens emocionais."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
