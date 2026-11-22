import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { DEFAULT_API_URL } from "./scripts/api-url.mjs";

// Additional export target only. The Lovable preview keeps TanStack Start.
const apiUrl = process.env.VITE_LOOTZY_API_URL || DEFAULT_API_URL;

// Uploaded images live on the published Lovable site; static hosts have no /__l5e path.
const absoluteAssetUrls = {
  name: "absolute-asset-urls",
  enforce: "pre" as const,
  transform(code: string, id: string) {
    if (!id.endsWith(".asset.json")) return null;
    const asset = JSON.parse(code) as { url?: string };
    if (asset.url?.startsWith("/")) asset.url = new URL(asset.url, apiUrl).href;
    return { code: JSON.stringify(asset), map: null };
  },
};

export default defineConfig({
  base: "./",
  // Static hosts have no /api endpoint: use this project's published Cloud API.
  define: { "import.meta.env.VITE_LOOTZY_API_URL": JSON.stringify(apiUrl) },
  plugins: [absoluteAssetUrls, react(), tailwindcss(), {
    name: "static-index",
    enforce: "post",
    generateBundle(_options, bundle) {
      const page = bundle["hosting.html"];
      if (page?.type === "asset") page.fileName = "index.html";
    },
  }],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: { outDir: "dist", emptyOutDir: true, rollupOptions: { input: fileURLToPath(new URL("./hosting.html", import.meta.url)) } },
});