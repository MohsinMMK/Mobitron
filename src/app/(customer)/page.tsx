import type { Metadata } from "next";

import { LandingPage } from "@/components/public/LandingPage";

export const metadata: Metadata = {
  title: "Doorstep phone repair in Hyderabad",
  description:
    "Choose the phone problem, get a quote, and approve before a Mobitron repair begins.",
};

export default function HomePage() {
  return <LandingPage />;
}
