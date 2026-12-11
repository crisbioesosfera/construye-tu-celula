import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" para poder publicarlo en cualquier carpeta (p. ej. GitHub Pages o el aula virtual).
export default defineConfig({
  plugins: [react()],
  base: "./",
});
