// Use a distinct namespace for each deployment's generated assets.
export function portfolioReleasePrefix(revision = process.env.GITHUB_SHA ?? "local") {
  if (revision !== "local" && !/^[0-9a-f]{40}$/.test(revision)) {
    throw new Error("The portfolio release ID must be a Git SHA or local")
  }
  return `/site-build/${revision}`
}
