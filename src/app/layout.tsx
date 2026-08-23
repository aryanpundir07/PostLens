import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "PostLens – Social Media Content Analyzer",
  description:
    "Extract text from documents and improve social media content with transparent, practical suggestions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
