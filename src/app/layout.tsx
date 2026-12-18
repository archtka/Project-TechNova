import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TechNova — Platform Pelaporan Kerusakan Jalan",
    template: "%s | TechNova",
  },
  description:
    "TechNova hadir sebagai solusi masyarakat untuk melaporkan kerusakan jalan secara cepat, akurat, dan transparan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
