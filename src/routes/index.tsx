import { createFileRoute } from "@tanstack/react-router";
import App from "@/components/lootzy/app";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Lootzy — Ilova yangilanmoqda" },
    { name: "description", content: "Lootzy ilovasi yangilanmoqda." },
    { property: "og:title", content: "Lootzy — Ilova yangilanmoqda" },
    { property: "og:description", content: "Lootzy ilovasi yangilanmoqda." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: App,
});
