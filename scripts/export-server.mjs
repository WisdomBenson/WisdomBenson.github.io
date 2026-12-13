import { readFile } from "node:fs/promises"
import { createServer } from "node:http"
import { resolve, extname, sep } from "node:path"
import { fileURLToPath } from "node:url"

const out = fileURLToPath(new URL("../out", import.meta.url))
const contentTypes = {
  ".html": "text/html", ".css": "text/css", ".js": "application/javascript",
  ".mjs": "application/javascript", ".wasm": "application/wasm", ".json": "application/json",
  ".txt": "text/plain", ".woff2": "font/woff2", ".pdf": "application/pdf", ".webp": "image/webp", ".png": "image/png", ".jpeg": "image/jpeg",
}
export const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname
  const path = resolve(out, "." + pathname + (pathname.endsWith("/") ? "index.html" : ""))
  if (!path.startsWith(out + sep)) {
    response.writeHead(404).end()
    return
  }
  try {
    const body = await readFile(path)
    response.writeHead(200, { "Content-Type": contentTypes[extname(path)] ?? "application/octet-stream" }).end(body)
  } catch {
    if (request.headers.accept?.includes("text/html")) {
      try {
        const notFound = await readFile(resolve(out, "404.html"))
        response.writeHead(404, { "Content-Type": "text/html" }).end(notFound)
        return
      } catch {
        // If there is no exported recovery page, return an empty 404.
      }
    }
    response.writeHead(404).end()
  }
})
await new Promise((done, reject) => server.once("error", reject).listen(0, "127.0.0.1", done))
export const origin = "http://localhost:" + server.address().port
