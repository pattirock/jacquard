import type { NextConfig } from "next";

// No transpilePackages on purpose: the playground consumes the compiled output of
// @pmateos/ui (its "exports" point to dist/), exactly like an external project would.
const nextConfig: NextConfig = {};

export default nextConfig;
