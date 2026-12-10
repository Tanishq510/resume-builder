import type { TemplateId } from "@/lib/templates";

// The public catalogue behind /templates and /templates/[slug]: one entry per
// layout, with the words each template's own page needs. Every fact here
// describes how the layout actually renders (previewVariants / pdfVariants),
// so keep the two in step when a layout changes.

export type CollectionId =
  | "professional"
  | "classic"
  | "minimalist"
  | "modern"
  | "one-page"
  | "students";

export const collections: { id: CollectionId; label: string }[] = [
  { id: "professional", label: "Professional" },
  { id: "classic", label: "Classic" },
  { id: "minimalist", label: "Minimalist" },
  { id: "modern", label: "Modern" },
  { id: "one-page", label: "One page" },
  { id: "students", label: "Students and first jobs" },
];

export type TypeFace = "Sans-serif" | "Serif";
export type Colour = "Black and white" | "Colour accent";

export interface CatalogTip {
  title: string;
  body: string;
}

export interface CatalogEntry {
  id: TemplateId;
  slug: string;
  name: string;
  /** One line under the card title. */
  descriptor: string;
  collections: CollectionId[];
  typeface: TypeFace;
  /** What the type actually is, for the details table. */
  font: string;
  header: string;
  headings: string;
  colour: Colour;
  colourDetail: string;
  length: string;
  bestFor: string;
  /** Two or three sentences for the top of the template's page. */
  intro: string;
  tips: CatalogTip[];
}

export const catalog: CatalogEntry[] = [
  {
    id: "modern",
    slug: "modern-ats-resume-template",
    name: "Modern",
    descriptor: "Centered header, bold capital headings",
    collections: ["modern", "professional"],
    typeface: "Sans-serif",
    font: "Helvetica / Arial",
    header: "Centered, with a rule underneath",
    headings: "Small bold capitals",
    colour: "Black and white",
    colourDetail: "Black and grey",
    length: "One page for most people",
    bestFor: "Almost any job, if you are not sure where to start",
    intro:
      "Modern is the safe default: a centered name, small bold section headings and plenty of room for bullet points. Nothing in it competes with your words, which is exactly what an applicant tracking system and a busy recruiter both want.",
    tips: [
      { title: "Keep the header to one line of contact details", body: "Email, phone, city and one link fit on a single centered line. A second line pushes your first job below the fold." },
      { title: "Let the bullets do the work", body: "This layout has no colour to lean on, so strong verbs and numbers are what make it stand out." },
    ],
  },
  {
    id: "classic",
    slug: "classic-ats-resume-template",
    name: "Classic",
    descriptor: "Serif type with underlined headings",
    collections: ["classic"],
    typeface: "Serif",
    font: "Times New Roman",
    header: "Centered, with a heavy rule underneath",
    headings: "Bold capitals, underlined",
    colour: "Black and white",
    colourDetail: "Black only",
    length: "One or two pages",
    bestFor: "Law, finance, government and other traditional fields",
    intro:
      "Classic looks like the resume a hiring partner expects to see: Times New Roman, a centered name and underlined headings. It reads as careful and serious without trying to be clever.",
    tips: [
      { title: "Use italics for places and dates only", body: "The template already sets dates and locations in italics. Keep everything else upright so the page stays calm." },
      { title: "Spell out your degree", body: "Traditional fields read degrees closely. Write the full name, then the school, then honours." },
    ],
  },
  {
    id: "minimal",
    slug: "minimal-ats-resume-template",
    name: "Minimal",
    descriptor: "Light name, no rules, extra white space",
    collections: ["minimalist", "modern"],
    typeface: "Sans-serif",
    font: "Helvetica / Arial",
    header: "Left-aligned, no rule",
    headings: "Plain bold words",
    colour: "Black and white",
    colourDetail: "Black and soft grey",
    length: "One page",
    bestFor: "Design, product and marketing roles that value restraint",
    intro:
      "Minimal drops every line and border and lets white space separate the sections. It suits people whose experience is short and strong, and anyone applying where taste is part of the job.",
    tips: [
      { title: "Keep sections short", body: "Without rules between them, long sections run together. Three or four bullets per role keeps the rhythm." },
      { title: "Put your portfolio link first", body: "The contact line is quiet in this layout, so lead it with the link you most want clicked." },
    ],
  },
  {
    id: "compact",
    slug: "compact-one-page-ats-resume-template",
    name: "Compact",
    descriptor: "Tight spacing to fit more on one page",
    collections: ["one-page", "minimalist"],
    typeface: "Sans-serif",
    font: "Helvetica / Arial",
    header: "Centered, with a rule underneath",
    headings: "Small bold capitals",
    colour: "Black and white",
    colourDetail: "Black and grey",
    length: "One page, even with several roles",
    bestFor: "Several jobs to fit on a single page",
    intro:
      "Compact uses smaller type and tighter spacing so five or six roles still fit on one page. It is the layout to reach for when the content is right but the page count is not.",
    tips: [
      { title: "Cut before you shrink", body: "If it still runs over, drop the oldest role's bullets to one or two lines rather than squeezing further." },
      { title: "Keep bullets to one line where you can", body: "At this size a bullet that wraps by one word wastes a whole line. Trim it." },
    ],
  },
  {
    id: "executive",
    slug: "executive-ats-resume-template",
    name: "Executive",
    descriptor: "Navy rules, serif headings, left header",
    collections: ["professional", "classic"],
    typeface: "Serif",
    font: "Georgia / Times",
    header: "Left-aligned, with a thick navy rule",
    headings: "Navy capitals, underlined",
    colour: "Colour accent",
    colourDetail: "Navy",
    length: "One or two pages",
    bestFor: "Managers, directors and senior specialists",
    intro:
      "Executive adds a single navy accent to a serif layout, enough to look considered without looking designed. The job title sits in capitals under your name, which helps when the title itself is the headline.",
    tips: [
      { title: "Open with a results summary", body: "Senior readers skim the top third. Use the summary for two or three outcomes you are known for." },
      { title: "Group early roles", body: "Roles older than ten years can share one entry with a single line each." },
    ],
  },
  {
    id: "graduate",
    slug: "graduate-ats-resume-template",
    name: "Graduate",
    descriptor: "Blue headings, built for a first job",
    collections: ["students", "modern"],
    typeface: "Sans-serif",
    font: "Helvetica / Arial",
    header: "Left-aligned, name in blue",
    headings: "Blue capitals, underlined",
    colour: "Colour accent",
    colourDetail: "Blue",
    length: "One page",
    bestFor: "Students, new graduates and internship applications",
    intro:
      "Graduate gives a short resume confidence: a blue name, clear headings and space that projects and coursework can fill. Move Education and Projects above Experience in the Design tab if they are your strongest sections.",
    tips: [
      { title: "Treat projects like jobs", body: "Give each project a name, what you built and one number, such as users, speed or a grade." },
      { title: "Put Education first while you are studying", body: "Change the section order in the Design tab; the template keeps its look." },
    ],
  },
  {
    id: "professional",
    slug: "professional-ats-resume-template",
    name: "Professional",
    descriptor: "Navy serif headings over a clean sans body",
    collections: ["professional", "classic"],
    typeface: "Serif",
    font: "Georgia headings, Helvetica body",
    header: "Centered, with a navy rule",
    headings: "Navy serif words, underlined in grey",
    colour: "Colour accent",
    colourDetail: "Navy",
    length: "One or two pages",
    bestFor: "Corporate roles in consulting, banking, operations and HR",
    intro:
      "Professional pairs a serif name and headings with an easy-to-read sans-serif body. The navy accent and spaced-out job title give it a polished, corporate feel that still parses as plain text.",
    tips: [
      { title: "Write your title the way the posting does", body: "The spaced capitals draw the eye to your job title, so match the wording of the role you want." },
      { title: "Lead each role with scope", body: "Start the first bullet with the size of what you ran: team, budget or region." },
    ],
  },
  {
    id: "traditional",
    slug: "traditional-ats-resume-template",
    name: "Traditional",
    descriptor: "Serif type with headings on grey bands",
    collections: ["classic"],
    typeface: "Serif",
    font: "Times New Roman",
    header: "Centered, no rule",
    headings: "Bold capitals on a light grey band",
    colour: "Black and white",
    colourDetail: "Black with grey bands",
    length: "One or two pages",
    bestFor: "Education, healthcare, public sector and academic roles",
    intro:
      "Traditional marks each section with a light grey band, so a reader can find Education or Licences at a glance. The bands are a background shade behind real text, so parsers read the headings normally.",
    tips: [
      { title: "Add a Certifications section", body: "Licences and registrations are often checked first in these fields, and the grey bands make them easy to find." },
      { title: "Keep headings standard", body: "Experience, Education and Certifications are the words a parser and a reviewer both expect." },
    ],
  },
  {
    id: "chronological",
    slug: "chronological-ats-resume-template",
    name: "Chronological",
    descriptor: "Green headings and dates that stand out",
    collections: ["professional", "modern"],
    typeface: "Sans-serif",
    font: "Helvetica / Arial",
    header: "Left-aligned",
    headings: "Green capitals with a light green rule",
    colour: "Colour accent",
    colourDetail: "Green",
    length: "One or two pages",
    bestFor: "A steady career path you want to show year by year",
    intro:
      "Chronological puts your dates in soft green tags so a reader sees your progression before reading a word. It works best when your history is steady and each role builds on the last.",
    tips: [
      { title: "Use the same date format everywhere", body: "Month and year on every role, such as Jun 2022 – Present. Mixed formats are easy to spot in the tags." },
      { title: "Explain gaps in one line", body: "If there is a gap, a short entry such as Career break, travel and study reads better than empty space." },
    ],
  },
  {
    id: "technical",
    slug: "technical-ats-resume-template",
    name: "Technical",
    descriptor: "Teal monospace headings, tight spacing",
    collections: ["modern", "professional"],
    typeface: "Sans-serif",
    font: "Helvetica body, Courier headings",
    header: "Left-aligned, with a thin rule",
    headings: "Teal monospace capitals with a left rule",
    colour: "Colour accent",
    colourDetail: "Teal",
    length: "One page for most people",
    bestFor: "Software, data, IT and engineering roles",
    intro:
      "Technical borrows the look of code for its headings and keeps everything else plain and dense. Skills, projects and stacks fit comfortably, and the monospace headings make the page feel at home in engineering.",
    tips: [
      { title: "Group skills by type", body: "Languages, frameworks and tools on separate lines read faster than one long list." },
      { title: "Name the stack in each bullet", body: "Built X with Y, which cut Z. The technology words are what recruiters search for." },
    ],
  },
  {
    id: "centered",
    slug: "centered-ats-resume-template",
    name: "Centered",
    descriptor: "Spaced-out headings between two rules",
    collections: ["classic"],
    typeface: "Sans-serif",
    font: "Helvetica / Arial",
    header: "Centered, spaced-out job title",
    headings: "Spaced capitals between two thin rules",
    colour: "Black and white",
    colourDetail: "Black and grey",
    length: "One page",
    bestFor: "Hospitality, retail, administration and client-facing roles",
    intro:
      "Centered gives the page a symmetrical, formal look: the name, title and every heading sit in the middle, framed by thin rules. The job entries stay left-aligned, so the content is as easy to read as any other layout.",
    tips: [
      { title: "Keep your job title short", body: "The spaced capitals look best with two or three words, such as Front Office Manager." },
      { title: "Keep headings to one word where you can", body: "Short headings sit neatly between the rules." },
    ],
  },
  {
    id: "banner",
    slug: "banner-header-ats-resume-template",
    name: "Banner",
    descriptor: "Your name in white on a dark band",
    collections: ["modern"],
    typeface: "Sans-serif",
    font: "Helvetica / Arial",
    header: "Dark band across the top, white text",
    headings: "Bold capitals with a dark rule",
    colour: "Black and white",
    colourDetail: "Dark slate band",
    length: "One or two pages",
    bestFor: "Standing out in a stack of plain resumes",
    intro:
      "Banner puts your name and contact details in white on a dark band, the one bold move in an otherwise plain page. The band is a background colour behind real text, so your name and email stay readable to a parser.",
    tips: [
      { title: "Check it in black and white", body: "Some offices still print in greyscale. The band stays dark and the white text stays readable." },
      { title: "Keep the rest plain", body: "One bold element is the point. Let the sections below stay simple." },
    ],
  },
  {
    id: "monochrome",
    slug: "black-and-white-ats-resume-template",
    name: "Monochrome",
    descriptor: "Black only, a bold name and heavy rules",
    collections: ["minimalist"],
    typeface: "Sans-serif",
    font: "Helvetica / Arial",
    header: "Left-aligned, with a heavy black rule",
    headings: "Heavy black capitals, underlined",
    colour: "Black and white",
    colourDetail: "Pure black",
    length: "One or two pages",
    bestFor: "A confident, high-contrast look that prints perfectly",
    intro:
      "Monochrome uses nothing but black: a large capital name, thick rules and heavy headings. It looks deliberate on screen and prints exactly the same on any printer.",
    tips: [
      { title: "Your name is the headline", body: "It is set in large capitals, so make sure it is the name you want recruiters to use." },
      { title: "Use bold sparingly in bullets", body: "The headings are already heavy; extra bold in the body makes the page look crowded." },
    ],
  },
  {
    id: "universal",
    slug: "universal-ats-resume-template",
    name: "Universal",
    descriptor: "Neutral, with small grey headings",
    collections: ["professional", "minimalist"],
    typeface: "Sans-serif",
    font: "Helvetica / Arial",
    header: "Left-aligned, no rule",
    headings: "Small grey spaced capitals under a thin rule",
    colour: "Black and white",
    colourDetail: "Black and grey",
    length: "One or two pages",
    bestFor: "Applying to many different kinds of jobs at once",
    intro:
      "Universal is deliberately neutral, so it fits a bank, a start-up or a hospital equally well. Quiet grey headings under thin rules keep the structure clear without giving the page a strong personality.",
    tips: [
      { title: "Tailor the summary, not the layout", body: "When one resume goes to many kinds of jobs, rewrite the first two lines for each one." },
      { title: "Order sections by what each job asks for", body: "Swap Skills above Experience in the Design tab when a posting is skills-heavy." },
    ],
  },
  {
    id: "simple",
    slug: "simple-one-page-ats-resume-template",
    name: "Simple",
    descriptor: "Left-aligned and tight, fits one page",
    collections: ["one-page", "students"],
    typeface: "Sans-serif",
    font: "Helvetica / Arial",
    header: "Left-aligned, with a thin rule",
    headings: "Plain bold words",
    colour: "Black and white",
    colourDetail: "Black and grey",
    length: "One page",
    bestFor: "Part-time jobs, early careers and quick applications",
    intro:
      "Simple is a one-page layout with nothing to configure: left-aligned, tightly spaced and plain. It is the fastest way from a blank page to an application you can send today.",
    tips: [
      { title: "Fill in the sections you have", body: "Empty sections never appear on the page, so skip anything that does not apply yet." },
      { title: "Add a short summary", body: "Two lines on what you are looking for helps when your experience is short." },
    ],
  },
  {
    id: "clean",
    slug: "clean-ats-resume-template",
    name: "Clean",
    descriptor: "Serif type, no rules, lots of white space",
    collections: ["minimalist", "classic"],
    typeface: "Serif",
    font: "Georgia / Times",
    header: "Left-aligned, job title in italics",
    headings: "Grey, widely spaced capitals",
    colour: "Black and white",
    colourDetail: "Black and grey",
    length: "One or two pages",
    bestFor: "Writing, publishing, research and nonprofit roles",
    intro:
      "Clean is a quiet serif layout with generous margins and no rules at all. Widely spaced headings and italic dates give it a literary feel that suits roles where writing is part of the work.",
    tips: [
      { title: "Write full sentences in your summary", body: "This layout rewards good prose. Use the summary to sound like yourself." },
      { title: "Leave the white space alone", body: "If the page runs long, cut words rather than switching to a denser layout." },
    ],
  },
  {
    id: "spacious",
    slug: "two-page-ats-resume-template",
    name: "Spacious",
    descriptor: "Larger type for a two-page resume",
    collections: ["professional"],
    typeface: "Sans-serif",
    font: "Helvetica / Arial",
    header: "Left-aligned, large name, thin rule",
    headings: "Bold capitals",
    colour: "Black and white",
    colourDetail: "Black and grey",
    length: "Two pages",
    bestFor: "Ten or more years of experience",
    intro:
      "Spacious sets everything a size larger with room between sections, so a long career reads easily across two pages. It is made for experience you should not have to squeeze.",
    tips: [
      { title: "Put the best page first", body: "Most readers decide on page one. Your last two roles and the summary should fill it." },
      { title: "Repeat your name on page two", body: "If you print it, add your name to the top of the second page by hand-checking the PDF." },
    ],
  },
];

export const catalogById = Object.fromEntries(catalog.map((c) => [c.id, c])) as Record<
  TemplateId,
  CatalogEntry
>;

export function findBySlug(slug: string): CatalogEntry | undefined {
  return catalog.find((c) => c.slug === slug);
}

/** Templates that share the most collections with this one, best first. */
export function similarTo(entry: CatalogEntry, count = 3): CatalogEntry[] {
  return catalog
    .filter((c) => c.id !== entry.id)
    .map((c) => ({
      c,
      score:
        c.collections.filter((x) => entry.collections.includes(x)).length * 2 +
        (c.typeface === entry.typeface ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((x) => x.c);
}

export const guide: { who: string; ids: TemplateId[] }[] = [
  { who: "A first job, an internship or a short history", ids: ["graduate", "simple"] },
  { who: "Several roles that need to fit on one page", ids: ["compact", "simple"] },
  { who: "Senior, management or leadership roles", ids: ["executive", "professional"] },
  { who: "Software, data, IT or engineering", ids: ["technical", "modern"] },
  { who: "Law, finance, government and other traditional fields", ids: ["classic", "traditional"] },
  { who: "A long career that needs two pages", ids: ["spacious", "universal"] },
  { who: "Something that stands out but stays safe", ids: ["banner", "monochrome"] },
  { who: "Not sure yet", ids: ["modern"] },
];

export const atsPoints: CatalogTip[] = [
  {
    title: "One column, top to bottom",
    body: "Tracking systems read a page in order. Every template here keeps a single column, so your experience never gets mixed up with a sidebar.",
  },
  {
    title: "Headings a parser recognises",
    body: "Summary, Experience, Education and Skills. You can rename them, but the plain words are the safest choice.",
  },
  {
    title: "Real text in the PDF",
    body: "The download is text, not a picture of text, so it can be searched, copied and parsed.",
  },
  {
    title: "The job ad's own words",
    body: "Use the skills and titles from the posting. The words you choose matter more than the template you pick.",
  },
];

export const galleryFaq: { q: string; a: string }[] = [
  {
    q: "What makes a resume template ATS-friendly?",
    a: "A single column, standard section headings, and a PDF made of real text rather than an image. Every template here has all three. After that, matching the words in the job posting matters more than the design.",
  },
  {
    q: "Are these resume templates really free?",
    a: "Yes. You can fill in any template and download a PDF without paying or making an account. An account is only needed to save resumes online and to see your resume score.",
  },
  {
    q: "Do I need Microsoft Word or Google Docs?",
    a: "No. You edit the template in your browser, on a phone or a computer, and download a PDF. You can also save a copy to Google Drive or export Markdown.",
  },
  {
    q: "Should my resume be one page or two?",
    a: "One page suits most people with under ten years of experience. If you have more, two full pages are fine; Spacious is made for that. Compact and Simple help when you are just over one page.",
  },
  {
    q: "Can I add a photo?",
    a: "Yes, in Personal details. For jobs in the US, UK and Canada, leave it off: photos are usually discouraged there. In many other countries they are expected.",
  },
  {
    q: "Can I change the template after I start?",
    a: "Yes. Your content stays exactly as it is when you switch templates in the Design tab, so you can try several in a few seconds.",
  },
];

export function templateFaq(entry: CatalogEntry): { q: string; a: string }[] {
  return [
    {
      q: `Is the ${entry.name} resume template free?`,
      a: "Yes. Fill it in and download a PDF without paying or making an account. An account is only needed to save resumes online and to see your resume score.",
    },
    {
      q: `Will an applicant tracking system read the ${entry.name} template?`,
      a: `It is one column with standard section headings, and the PDF keeps real, selectable text, so tracking systems can read it in order. No template can promise how an employer's system will rank you; the words you use matter more.`,
    },
    {
      q: "Can I switch to another template later?",
      a: "Yes. Your content stays when you change the template in the Design tab, so you can compare layouts without retyping anything.",
    },
  ];
}
