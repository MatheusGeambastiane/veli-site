import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_VELI_CHECKOUT_PREVIEW: process.env.VERCEL_ENV === "preview" &&
      process.env.VERCEL_GIT_COMMIT_REF === "feat/checkout-jornada" ? "1" : "0",
  },
  reactCompiler: true,
  skipTrailingSlashRedirect: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "ijj-teste-bucket-novo-vel.s3.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "veli-production-data-media-635867291691-us-east-1.s3.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "veli-production-data-media-635867291691-us-east-1.s3.us-east-1.amazonaws.com",
      },
    ],
  },
};

export default nextConfig;
