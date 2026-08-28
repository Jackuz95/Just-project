import type { Metadata } from "next";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";

export const metadata: Metadata = {
  title: "FleetView | All-in-One Logistics Tracker",
  description: "Daily and live tracking for your logistics fleet, in one dashboard.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen text-slate-900">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
