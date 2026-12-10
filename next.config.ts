import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The builder used to live at /. Old links to a saved resume
      // (/?resumeId=…) still open it; the query string carries over.
      {
        source: "/",
        has: [{ type: "query", key: "resumeId" }],
        destination: "/builder",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "resume-builder-sandy-phi.vercel.app",
          },
        ],
        destination: "https://createfreeresume.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
