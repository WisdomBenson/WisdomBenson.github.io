import createMDX from "@next/mdx"
import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js"
import { portfolioReleasePrefix } from "./scripts/portfolio-release.mjs"

const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-math"],
    rehypePlugins: ["rehype-katex"],
  },
})

const configure = phase => withMDX({
  assetPrefix: phase === PHASE_DEVELOPMENT_SERVER ? undefined : portfolioReleasePrefix(),
  output: "export",
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
})

export default configure
