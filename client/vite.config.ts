import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import path from "path"

const startupBanner = (): Plugin => ({
  name: "packet-picnic-startup-banner",

  configureServer(server) {
    server.httpServer?.once("listening", () => {
      const address = server.httpServer?.address()

      if (!address || typeof address === "string") return

      const port = address.port

      console.log("\n")
      console.log("\x1b[36m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m")
      console.log("\x1b[1m\x1b[32m  🧺 PACKET PICNIC CLIENT\x1b[0m")
      console.log("\x1b[36m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m")
      console.log(`  \x1b[32m●\x1b[0m Status    : \x1b[32mRunning\x1b[0m`)
      console.log(
        `  \x1b[32m●\x1b[0m URL       : \x1b[31mhttp://localhost:${port}\x1b[0m`
      )
      console.log(`  \x1b[32m●\x1b[0m Port      : \x1b[33m${port}\x1b[0m`)
      console.log("\x1b[36m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m")
    })
  },
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "")

  return {
    plugins: [react(), tailwindcss(), startupBanner()],

    logLevel: "silent",

    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },

    server: {
      port: 5173,
      strictPort: true,

      proxy: {
        "/api": {
          target: env.VITE_API_URL,
          changeOrigin: true,
        },
      },
    },
  }
})