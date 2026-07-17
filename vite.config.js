import { defineConfig } from "vite";

export default defineConfig({
  root: ".",
  // Caminhos relativos mantêm os assets funcionando tanto no subdiretório
  // padrão do GitHub Pages quanto em um domínio personalizado.
  base: "./",
  server: {
    port: 3000,
    open: true,
    host: true
  },
  build: {
    outDir: "dist",
    minify: "esbuild",
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        manualChunks: undefined
      }
    }
  }
});
