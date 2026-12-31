import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Crying Wrapped — Mi diario",
  description: "Un registro privado de episodios y recuerdos."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}