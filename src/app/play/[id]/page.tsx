import type { Metadata } from "next";
import { DesktopClient } from "@/components/desktop/desktop-client";

export const metadata: Metadata = {
  title: "Your day · Day One",
  description:
    "Work one compressed day inside a simulated desktop: chat, inbox, tasks, tools and live business metrics.",
};

export default async function Page({ params }: PageProps<"/play/[id]">) {
  const { id } = await params;
  return <DesktopClient sessionId={id} />;
}
