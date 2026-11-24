import type { Metadata } from "next";
import "./globals.css";
import ThemeProvider from "../components/ThemeProvider";
export const metadata: Metadata = { title: "NewCms | Digital Solutions", description: "A bilingual product and customer experience platform." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="fa" dir="rtl"><body><ThemeProvider>{children}</ThemeProvider></body></html>; }
