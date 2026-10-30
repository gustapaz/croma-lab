import { qwikVite } from "@builder.io/qwik/optimizer";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  base: "/croma-lab/",
  plugins: [
    qwikVite({
      csr: true,
    }),
  ],
});
