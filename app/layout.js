import { Public_Sans, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";

const publicSans = Public_Sans({ subsets: ["latin"], variable: "--font-public" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", weight: ["500", "700", "800"] });

export const metadata = {
  title: "Pathwise — your AI career companion",
  description:
    "Discover tech career paths, measure your real skills, close your gaps with an adaptive AI roadmap, and get interview-ready.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${publicSans.variable} ${bricolage.variable}`}>
      <body>{children}</body>
    </html>
  );
}
