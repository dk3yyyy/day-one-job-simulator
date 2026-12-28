import type { Metadata } from "next";
import ResultsClient from "@/components/results/ResultsClient";

export const metadata: Metadata = {
  title: "Results — Day One",
  description:
    "Business impact and a recruiter-ready decision timeline from one simulated workday.",
};

export default async function ResultsPage({ params }: PageProps<"/results/[id]">) {
  const { id } = await params;
  return <ResultsClient sessionId={id} />;
}
