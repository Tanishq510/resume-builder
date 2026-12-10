import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Build your resume",
  description:
    "Write your resume with a live preview, pick from 17 ATS-friendly templates and download a PDF. Free, no sign-up.",
  alternates: { canonical: "/builder" },
};

export default function BuilderLayout({ children }: { children: React.ReactNode }) {
  return children;
}
