import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tours Betel & El Trébol · SPC Región 1 (Alaska & Maipú)",
  description:
    "Tablero minimalista estilo Airtable para gestionar los turnos de Tour a Betel, El Trébol y transporte de los grupos invitados a Alaska y Maipú (Región 1).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f8f9fb] text-[#111827] font-sans">
        {children}
      </body>
    </html>
  );
}
