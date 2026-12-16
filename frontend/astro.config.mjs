import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  site: "https://lichaa02.github.io",
  base: "/awo-portfolio/",
  trailingSlash: "always",
  integrations: [react()],
  vite: { plugins: [tailwind()] },
  devToolbar: { enabled: false },
});
