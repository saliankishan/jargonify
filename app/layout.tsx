import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Jargonify — Say it the complicated way", description: "Turn everyday sentences into gloriously over-engineered technical language." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
