import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CivicVoice AI",
  description:
    "Multi-agent AI voice assistant for research, memory, and smart-city outage response."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
