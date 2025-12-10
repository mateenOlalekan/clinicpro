import type { Metadata } from "next";
import { Jost } from "next/font/google";
import "./globals.css";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
});

// ✅ metadata must be exported (not const)
export const metadata: Metadata = {
  title: "NextKanban - Modern Drag & Drop Workflow",
  description:
    "A beautiful, responsive Kanban board built with Next.js 15 and modern web technologies",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${jost.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
