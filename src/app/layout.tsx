import type { Metadata, Viewport } from "next";
import { mitr } from "./fonts";
import "./globals.css";
import "./motion.css";

export const metadata: Metadata = {
  title: "Leaf Loop",
  description: "วางแผนเพาะ ย้ายปลูก และเก็บเกี่ยวผักไฮโดรโปนิกส์ให้มีผักออกทุกสัปดาห์",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Leaf Loop" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f1f5e6",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" data-theme="farm" className={mitr.variable}>
      <body className="min-h-dvh antialiased" suppressHydrationWarning>{children}</body>
    </html>
  );
}
