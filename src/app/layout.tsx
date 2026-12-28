import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Day One — the job simulator for AI-native freshers",
  description:
    "Pick a role at a company, work one compressed day inside a simulated desktop, and see what your decisions did to the business.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
