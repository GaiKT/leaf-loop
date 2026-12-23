import { Mitr } from "next/font/google";

// Shared by the root layout and global-error, which renders its own document.
export const mitr = Mitr({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-thai",
  display: "swap",
});
