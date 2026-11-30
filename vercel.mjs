import { deploymentEnv, routes } from "@vercel/config/v1";

const configuredApiUrl = process.env.VITE_API_BASE_URL?.trim();

if (!configuredApiUrl) {
  throw new Error(
    "VITE_API_BASE_URL must be configured for each Vercel deployment."
  );
}

const apiUrl = new URL(configuredApiUrl);
if (
  !["https:", "http:"].includes(apiUrl.protocol) ||
  apiUrl.pathname !== "/" ||
  apiUrl.search ||
  apiUrl.hash
) {
  throw new Error("VITE_API_BASE_URL must be an HTTP(S) origin without a path.");
}

export const config = {
  rewrites: [
    routes.rewrite(
      "/api/:path*",
      `${deploymentEnv("VITE_API_BASE_URL")}/api/:path*`,
    ),
    routes.rewrite("/(.*)", "/index.html"),
  ],
};
