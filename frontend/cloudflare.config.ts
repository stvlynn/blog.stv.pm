import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "blog-stv-pm",
    compatibilityDate: "2026-11-27",
    domains: ["blog.stv.pm"],
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
  },
});
