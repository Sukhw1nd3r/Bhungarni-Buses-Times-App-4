import BusSchedule from "@/components/BusSchedule";
import Navbar from "@/components/Navbar";
import InstallPrompt from "@/components/InstallPrompt";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Bhungarni Transit",
  url: "https://bhungarnitransit.web.app",
  description:
    "Live bus schedule from Bhungarni to Hoshiarpur & Phagwara. Check departure times and estimated arrivals for all bus operators on Punjab village routes.",
  applicationCategory: "TravelApplication",
  operatingSystem: "Any",
  author: {
    "@type": "Person",
    name: "Sukhwinder Singh",
  },
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "INR",
  },
  areaServed: {
    "@type": "Place",
    name: "Hoshiarpur District, Punjab, India",
  },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="mx-auto flex min-h-dvh max-w-lg flex-col safe-bottom">
        <Navbar />

        {/* Bus Schedule */}
        <div className="flex-1 px-4 pb-24 pt-5">
          <BusSchedule />
        </div>

        <InstallPrompt />
      </main>
    </>
  );
}
