import type { Metadata } from "next";

import { LandingPage } from "@/components/public/LandingPage";

export const metadata: Metadata = {
  title: "Devices, repairs, and business technology in Doha",
  description:
    "Shop devices, request expert repairs, and plan company technology projects with Mobitron in Doha.",
};

export default function HomePage() {
  return <LandingPage />;
}
