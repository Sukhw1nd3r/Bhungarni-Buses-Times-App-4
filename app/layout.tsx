import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Bhungarni Transit - Live Bus Schedule Bhungarni to Hoshiarpur & Phagwara",
    template: "%s | Bhungarni Transit",
  },
  description:
    "Check live bus timings from Bhungarni to Hoshiarpur, Phagwara, Attowal, Pandori Kad, Mukhliana, Rajpur, Hukran, Mona, Pandori Bibi, Davida Rehana. Saini Bus, Prashar, Doaba, Hera Chahal, Roadways, Gaurav, Kalgidhar, KTC schedules. Punjab bus timetable.",
  keywords: [
    "Bhungarni bus",
    "Bhungarni to Hoshiarpur bus",
    "Bhungarni to Phagwara bus",
    "Bhungarni bus time",
    "Bhungarni transit",
    "Hoshiarpur bus schedule",
    "Phagwara bus schedule",
    "Attowal bus",
    "Pandori Kad bus",
    "Mukhliana bus",
    "Rajpur bus",
    "Hukran bus",
    "Punjab village bus timing",
    "Saini Bus Bhungarni",
    "Doaba bus Hoshiarpur",
    "Prashar bus",
    "Hera Chahal bus",
    "Kalgidhar bus Phagwara",
    "KTC bus Phagwara",
    "PRTC bus Bhungarni",
    "Punjab bus timetable",
    "Bhungarni Hoshiarpur route",
    "bus schedule Punjab villages",
  ],
  authors: [{ name: "Sukhwinder Singh", url: "https://github.com/sukhix07" }],
  creator: "Sukhwinder Singh",
  publisher: "Bhungarni Transit",
  manifest: "/manifest.json",
  metadataBase: new URL("https://bhungarnitransit.web.app"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://bhungarnitransit.web.app",
    siteName: "Bhungarni Transit",
    title: "Bhungarni Transit - Live Bus Schedule Bhungarni to Hoshiarpur & Phagwara",
    description:
      "Check live bus timings from Bhungarni to Hoshiarpur & Phagwara. All bus operators, departure times, and estimated arrivals for Punjab village routes.",
  },
  twitter: {
    card: "summary",
    title: "Bhungarni Transit - Live Bus Schedule",
    description:
      "Live bus timings from Bhungarni to Hoshiarpur & Phagwara. Punjab village bus timetable.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Bhungarni Transit",
  },
  category: "transportation",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#4f46e5",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/icon.svg" />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
