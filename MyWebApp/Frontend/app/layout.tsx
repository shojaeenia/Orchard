import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "NewCms | Digital Solutions", description: "A bilingual product and customer experience platform." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="fa" dir="rtl"><body>{children}</body></html>; }
