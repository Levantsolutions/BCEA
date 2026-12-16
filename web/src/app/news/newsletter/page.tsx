import type { Metadata } from "next";
import { NewsletterClient } from "./NewsletterClient";

export const metadata: Metadata = {
  title: "Newsletter Hub & Archive",
  description:
    "Subscribe to the BC Egyptian Academy weekly Surrey Family Bulletin — segmented for K–12 parents, high school credit students, adult learners and community sponsors.",
};

export default function NewsletterPage() {
  return <NewsletterClient />;
}
