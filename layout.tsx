import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "عثمان | حاسبة تسعير العبايات", description: "حاسبة تكاليف وتسعير وربحية العبايات" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
