import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CSV Lead Importer · GrowEasy",
  description: "Upload any lead CSV and let AI map it straight into GrowEasy CRM format.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
