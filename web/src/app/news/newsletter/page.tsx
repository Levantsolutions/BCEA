import type { Metadata } from "next";
import { NewsletterClient } from "./NewsletterClient";

export const metadata: Metadata = {
  title: "School Newsletter & Archive",
  description:
    "Subscribe to the monthly BC Egyptian Academy School Newsletter and browse past issues for Surrey families, Grade 11 BC Arabic Credit students, adult learners, and community sponsors.",
};

export default function NewsletterPage() {
  return <NewsletterClient />;
}
