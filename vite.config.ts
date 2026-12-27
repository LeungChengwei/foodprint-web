import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import "./prepare.mjs";
export default defineConfig({ plugins: [react()], base: "./" });
