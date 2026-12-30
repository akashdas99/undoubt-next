import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@workspace/ui", "@workspace/validations"],
  cacheComponents: true,
  partialPrefetching: true,
  // An app/@name folder would be a parallel route slot, hence the rewrite
  async rewrites() {
    return [{ source: "/@:userName", destination: "/user/:userName" }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: process.env.NEXT_PUBLIC_CDNHOST!,
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
