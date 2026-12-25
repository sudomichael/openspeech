import type { NextConfig } from "next";

// Isolation lets the browser use several processor cores when Kokoro reads a visitor's own sentence. Browsers without
// "credentialless" ignore it and use one core. The worker script needs the same header.
const isolated = [
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Embedder-Policy", value: "credentialless" },
];

const nextConfig: NextConfig = {
  headers: async () => [
    ...["/models/kokoro-82m", "/voices/kokoro", "/compare", "/compare/:slug"].map((source) => ({ source, headers: isolated })),
    { source: "/third-party/kokoro/:file*", headers: [isolated[1]] },
  ],
};

export default nextConfig;
