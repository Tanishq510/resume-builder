import type { Metadata } from "next";
import { TemplatesGallery } from "./TemplatesGallery";

export const metadata: Metadata = {
  title: "Resume Templates for Freshers & Experienced Professionals",
  description:
    "Free, ATS-friendly resume templates organised for freshers and experienced professionals — with optional passport-size photo. Pick one and start editing instantly.",
  alternates: {
    canonical: "/templates",
  },
};

export default function TemplatesPage() {
  return <TemplatesGallery />;
}
