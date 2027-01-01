import type { Metadata } from "next";

export const metadata: Metadata = { title: "緊急の電話番号｜くらしノート" };

export default function EmergencyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
