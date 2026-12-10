import type { Metadata } from "next";
import { TemplatesGallery } from "./TemplatesGallery";

export const metadata: Metadata = {
  title: "Sample Resumes for Freshers & Experienced Professionals",
  description:
    "Filled-in sample resumes for freshers and experienced professionals, with optional passport-size photo. Pick one, replace the details with yours and download a free PDF.",
  alternates: {
    canonical: "/templates/examples",
  },
};

export default function TemplatesPage() {
  return <TemplatesGallery />;
}
