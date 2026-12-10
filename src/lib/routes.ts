// Where the resume builder lives. Every "open the builder" link goes through
// here, so moving the builder to its own page is a one-line change.
export const BUILDER_PATH = "/builder";

export function builderHref(resumeId?: string | null): string {
  return resumeId ? `${BUILDER_PATH}?resumeId=${resumeId}` : BUILDER_PATH;
}
