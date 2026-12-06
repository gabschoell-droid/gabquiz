import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";

const SAVE_FILE = "save-panini.json";

// Middleware dev : permet au jeu d'ecrire sa sauvegarde dans public/save-panini.json
// (le navigateur ne peut pas ecrire sur disque tout seul). GET est servi par Vite
// depuis public/ ; seul le POST est intercepte ici.
function paniniSavePlugin() {
  return {
    name: "panini-save",
    configureServer(server) {
      const root = server.config.root;
      server.middlewares.use("/" + SAVE_FILE, (req, res, next) => {
        if (req.method !== "POST") { next(); return; }
        let body = "";
        req.setEncoding("utf8");
        req.on("data", (c) => { body += c; });
        req.on("end", () => {
          try {
            JSON.parse(body);
            fs.writeFileSync(path.join(root, "public", SAVE_FILE), body);
            res.statusCode = 200;
            res.end("OK");
          } catch (e) {
            res.statusCode = 400;
            res.end("INVALID");
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), paniniSavePlugin()],
});
