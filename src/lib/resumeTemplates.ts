import { ResumeData } from "@/types/resume";
import { TemplateId } from "@/lib/templates";
import { SectionId } from "@/lib/sections";
import { HeadingKey } from "@/lib/sectionHeadings";
import { sampleResume } from "@/lib/sampleData";

// Ready-to-use resume templates for the /templates gallery.
//
// A template = a visual layout (TemplateId) + a section order + heading
// wording + realistic starter content for a specific career stage. This
// mirrors how the big resume sites organise templates (Zety, Novoresume,
// Resume.io, Naukri, Kickresume): by experience level first, because a
// fresher's resume and a 10-year professional's resume differ much more in
// *structure* than in styling.
//
// Freshers (0–1 yrs):  Career Objective → Education → Projects / Internships
//                      → Skills → Certifications → Achievements & activities
// Experienced:         Professional Summary → Experience → Skills / Core
//                      Competencies → Key Achievements → Education → Certs

export type TemplateCategory = "freshers" | "experienced";

export interface ResumeTemplate {
  id: string;
  name: string;
  category: TemplateCategory;
  layout: TemplateId;
  photo: boolean;
  bestFor: string;
  description: string;
  sectionOrder: SectionId[];
  headingOverrides: Partial<Record<HeadingKey, string>>;
  resume: ResumeData;
}

export const templateCategories: {
  id: TemplateCategory;
  label: string;
  tagline: string;
  tips: string[];
}[] = [
  {
    id: "freshers",
    label: "Freshers",
    tagline: "Students, recent graduates and first-job seekers (0–1 years).",
    tips: [
      "Lead with Education — it's your strongest credential right now.",
      "Use a short Career Objective instead of a summary.",
      "Projects and internships count as experience: quantify them.",
      "Keep it to one page.",
    ],
  },
  {
    id: "experienced",
    label: "Experienced",
    tagline: "Professionals with 2+ years, managers and senior leaders.",
    tips: [
      "Open with a 2–3 line summary of your impact and specialism.",
      "Put Work Experience first, most recent role on top.",
      "Start bullets with a verb and back them with numbers.",
      "One page up to ~8 years, two pages beyond that.",
    ],
  },
];

const FRESHER_ORDER: SectionId[] = [
  "education",
  "projects",
  "experience",
  "skills",
  "certificates",
  "achievements",
];

export const resumeTemplates: ResumeTemplate[] = [
  // ───────────────────────────── Freshers ─────────────────────────────
  {
    id: "fresher-tech",
    name: "Campus to Code",
    category: "freshers",
    layout: "graduate",
    photo: false,
    bestFor: "B.Tech / B.E. / BCA graduates applying for software roles",
    description:
      "Education and projects up top, internships next, tech stack grouped by category. Built for campus placements and off-campus applications.",
    sectionOrder: FRESHER_ORDER,
    headingOverrides: {
      summary: "Career Objective",
      experience: "Internships",
      projects: "Academic Projects",
      skills: "Technical Skills",
    },
    resume: {
      personalInfo: {
        fullName: "Ananya Sharma",
        jobTitle: "Software Engineer (Fresher)",
        email: "ananya.sharma@email.com",
        phone: "+91 98765 43210",
        location: "Pune, India",
        linkedin: "linkedin.com/in/ananyasharma",
        website: "github.com/ananyasharma",
        summary:
          "Computer Science graduate with hands-on experience building full-stack web apps in React and Node.js. Looking to join an engineering team as a Software Engineer where I can ship production code, learn from senior engineers and grow into backend systems.",
      },
      education: [
        {
          id: "e1",
          school: "Vishwakarma Institute of Technology",
          degree: "B.Tech",
          field: "Computer Engineering",
          location: "Pune",
          startDate: "2021",
          endDate: "2025",
          details: "CGPA: 8.7/10",
        },
        {
          id: "e2",
          school: "Delhi Public School",
          degree: "Class XII (CBSE)",
          field: "PCM",
          location: "Pune",
          startDate: "",
          endDate: "2021",
          details: "92.4%",
        },
      ],
      projects: [
        {
          id: "p1",
          name: "CampusCart — student marketplace",
          link: "github.com/ananyasharma/campuscart",
          bullets: [
            "Built a buy/sell platform for college students with React, Node.js, Express and MongoDB; 600+ registered users in the first semester",
            "Implemented JWT auth, image uploads to Cloudinary and real-time chat with Socket.io",
          ],
        },
        {
          id: "p2",
          name: "Attendance via Face Recognition",
          link: "github.com/ananyasharma/face-attend",
          bullets: [
            "Python + OpenCV system that marks classroom attendance from a single photo with 94% accuracy on a 60-student dataset",
          ],
        },
      ],
      experience: [
        {
          id: "x1",
          company: "Infosys",
          role: "Software Engineering Intern",
          location: "Pune",
          startDate: "Jun 2024",
          endDate: "Aug 2024",
          current: false,
          bullets: [
            "Developed 5 REST endpoints in Spring Boot for an internal HR portal used by 2,000+ employees",
            "Wrote JUnit tests that raised module coverage from 48% to 81%",
          ],
        },
      ],
      skills: [
        { id: "s1", name: "Languages", skills: ["Java", "JavaScript", "Python", "SQL"] },
        { id: "s2", name: "Frameworks", skills: ["React", "Node.js", "Express", "Spring Boot"] },
        { id: "s3", name: "Tools", skills: ["Git", "MongoDB", "MySQL", "Postman", "Docker"] },
      ],
      certificates: [
        {
          id: "c1",
          name: "AWS Certified Cloud Practitioner",
          issuer: "Amazon Web Services",
          date: "2024",
          link: "",
        },
      ],
      achievements: [
        "Finalist, Smart India Hackathon 2024 (top 5 of 120 teams in the problem statement)",
        "Solved 400+ problems on LeetCode; 3-star coder on CodeChef",
        "Technical Lead, college Coding Club — organised 6 workshops for 300+ students",
      ],
    },
  },
  {
    id: "fresher-photo",
    name: "Fresher Profile",
    category: "freshers",
    layout: "graduate",
    photo: true,
    bestFor: "Engineering & diploma freshers in India, the Gulf and Europe",
    description:
      "Same fresher-first structure with a passport-size photo in the header — the format many Indian, Middle-East and European employers still expect.",
    sectionOrder: [
      "education",
      "experience",
      "projects",
      "skills",
      "certificates",
      "achievements",
    ],
    headingOverrides: {
      summary: "Career Objective",
      experience: "Internships & Training",
      projects: "Academic Projects",
      achievements: "Extracurricular & Achievements",
    },
    resume: {
      personalInfo: {
        fullName: "Rohan Verma",
        jobTitle: "Graduate Engineer Trainee — Mechanical",
        email: "rohan.verma@email.com",
        phone: "+91 91234 56789",
        location: "Chennai, India",
        linkedin: "linkedin.com/in/rohanverma",
        website: "",
        summary:
          "Mechanical Engineering graduate with plant training in production and quality. Seeking a Graduate Engineer Trainee role in manufacturing where I can apply CAD, lean and quality tools to improve shop-floor efficiency.",
      },
      education: [
        {
          id: "e1",
          school: "SRM Institute of Science and Technology",
          degree: "B.E.",
          field: "Mechanical Engineering",
          location: "Chennai",
          startDate: "2021",
          endDate: "2025",
          details: "CGPA: 8.2/10",
        },
        {
          id: "e2",
          school: "Kendriya Vidyalaya",
          degree: "Class XII (CBSE)",
          field: "",
          location: "Chennai",
          startDate: "",
          endDate: "2021",
          details: "88%",
        },
      ],
      experience: [
        {
          id: "x1",
          company: "Ashok Leyland",
          role: "In-plant Trainee, Production",
          location: "Hosur",
          startDate: "May 2024",
          endDate: "Jul 2024",
          current: false,
          bullets: [
            "Mapped the axle assembly line and proposed a fixture change that cut changeover time by 12%",
            "Supported 5S and Kaizen audits across 3 production cells",
          ],
        },
        {
          id: "x2",
          company: "Bosch",
          role: "Quality Intern",
          location: "Bengaluru",
          startDate: "Dec 2023",
          endDate: "Jan 2024",
          current: false,
          bullets: [
            "Analysed 6 months of rejection data with Pareto and fishbone charts to identify top 3 defect causes",
          ],
        },
      ],
      projects: [
        {
          id: "p1",
          name: "Solar-powered Grass Cutter (Final-year project)",
          link: "",
          bullets: [
            "Designed in SolidWorks and fabricated a prototype with a team of 4; 30% lower running cost than petrol cutters",
          ],
        },
      ],
      skills: [
        { id: "s1", name: "Technical", skills: ["AutoCAD", "SolidWorks", "ANSYS", "GD&T"] },
        { id: "s2", name: "Quality & Lean", skills: ["5S", "Kaizen", "Six Sigma basics", "SPC"] },
        { id: "s3", name: "Soft skills", skills: ["Teamwork", "Communication", "Problem solving"] },
      ],
      certificates: [
        {
          id: "c1",
          name: "Six Sigma Yellow Belt",
          issuer: "KPMG",
          date: "2024",
          link: "",
        },
        {
          id: "c2",
          name: "SolidWorks Associate (CSWA)",
          issuer: "Dassault Systèmes",
          date: "2023",
          link: "",
        },
      ],
      achievements: [
        "Captain, SAE BAJA team — vehicle placed 14th of 80 nationally",
        "NSS volunteer — 120+ hours of community service",
      ],
    },
  },
  {
    id: "fresher-business",
    name: "Business Graduate",
    category: "freshers",
    layout: "modern",
    photo: false,
    bestFor: "MBA / BBA / B.Com freshers for marketing, sales & analyst roles",
    description:
      "Highlights internships and live projects with business outcomes. A clean, centred layout that recruiters at consulting and FMCG firms are used to.",
    sectionOrder: [
      "education",
      "experience",
      "projects",
      "skills",
      "certificates",
      "achievements",
    ],
    headingOverrides: {
      summary: "Career Objective",
      experience: "Internships",
      projects: "Live Projects",
      achievements: "Positions of Responsibility",
    },
    resume: {
      personalInfo: {
        fullName: "Priya Nair",
        jobTitle: "Management Trainee — Marketing",
        email: "priya.nair@email.com",
        phone: "+91 99887 66554",
        location: "Bengaluru, India",
        linkedin: "linkedin.com/in/priyanair",
        website: "",
        summary:
          "MBA (Marketing) graduate with internship experience in brand management and digital campaigns. Seeking a Management Trainee role where I can turn consumer insight into measurable growth.",
      },
      education: [
        {
          id: "e1",
          school: "Symbiosis Institute of Business Management",
          degree: "MBA",
          field: "Marketing",
          location: "Pune",
          startDate: "2023",
          endDate: "2025",
          details: "CGPA: 3.6/4",
        },
        {
          id: "e2",
          school: "Christ University",
          degree: "BBA",
          field: "",
          location: "Bengaluru",
          startDate: "2020",
          endDate: "2023",
          details: "First Class with Distinction",
        },
      ],
      experience: [
        {
          id: "x1",
          company: "Hindustan Unilever",
          role: "Summer Intern, Brand Marketing",
          location: "Mumbai",
          startDate: "Apr 2024",
          endDate: "Jun 2024",
          current: false,
          bullets: [
            "Ran a retailer survey across 150 outlets that reshaped the shelf strategy for a personal-care launch",
            "Built a competitor-pricing tracker in Excel adopted by the regional sales team",
          ],
        },
      ],
      projects: [
        {
          id: "p1",
          name: "Instagram growth campaign — local D2C brand",
          link: "",
          bullets: [
            "Planned and executed a 6-week content calendar; grew followers from 2.1k to 9.4k and drove INR 3.2L in tracked sales",
          ],
        },
      ],
      skills: [
        { id: "s1", name: "Marketing", skills: ["Market research", "Brand strategy", "SEO", "Meta Ads"] },
        { id: "s2", name: "Analytics", skills: ["Excel", "Power BI", "Google Analytics", "SPSS"] },
      ],
      certificates: [
        {
          id: "c1",
          name: "Google Digital Marketing & E-commerce",
          issuer: "Google / Coursera",
          date: "2024",
          link: "",
        },
      ],
      achievements: [
        "President, Marketing Club — led a team of 12, hosted 4 industry talks",
        "Winner, inter-college case competition (Tata Crucible campus round), 2024",
      ],
    },
  },
  {
    id: "fresher-academic",
    name: "Academic Classic",
    category: "freshers",
    layout: "classic",
    photo: false,
    bestFor: "Postgraduates, research and data roles, higher-studies applications",
    description:
      "Traditional serif layout that puts degrees, research and publications first — works for data/analytics jobs as well as university and scholarship applications.",
    sectionOrder: [
      "education",
      "projects",
      "skills",
      "experience",
      "certificates",
      "achievements",
    ],
    headingOverrides: {
      summary: "Objective",
      projects: "Research & Projects",
      experience: "Teaching & Internships",
      achievements: "Awards & Honours",
    },
    resume: {
      personalInfo: {
        fullName: "Arjun Mehta",
        jobTitle: "Data Analyst",
        email: "arjun.mehta@email.com",
        phone: "+91 90000 12345",
        location: "Hyderabad, India",
        linkedin: "linkedin.com/in/arjunmehta",
        website: "arjunmehta.github.io",
        summary:
          "M.Sc. Statistics graduate with research in time-series forecasting. Seeking a Data Analyst role to apply statistical modelling and Python to real business decisions.",
      },
      education: [
        {
          id: "e1",
          school: "University of Hyderabad",
          degree: "M.Sc.",
          field: "Statistics",
          location: "Hyderabad",
          startDate: "2023",
          endDate: "2025",
          details: "CGPA: 9.1/10 — Gold Medallist",
        },
        {
          id: "e2",
          school: "St. Xavier's College",
          degree: "B.Sc.",
          field: "Mathematics",
          location: "Mumbai",
          startDate: "2020",
          endDate: "2023",
          details: "",
        },
      ],
      projects: [
        {
          id: "p1",
          name: "Forecasting monsoon-driven crop prices (M.Sc. thesis)",
          link: "",
          bullets: [
            "Compared ARIMA, Prophet and LSTM models on 10 years of mandi data; LSTM reduced MAPE by 18% over baseline",
            "Paper accepted at the National Conference on Applied Statistics, 2025",
          ],
        },
        {
          id: "p2",
          name: "Customer churn dashboard",
          link: "github.com/arjunmehta/churn",
          bullets: [
            "Logistic-regression churn model and Power BI dashboard on a 50k-row telecom dataset (AUC 0.86)",
          ],
        },
      ],
      skills: [
        { id: "s1", name: "Programming", skills: ["Python", "R", "SQL"] },
        { id: "s2", name: "Libraries", skills: ["pandas", "scikit-learn", "statsmodels", "TensorFlow"] },
        { id: "s3", name: "Visualisation", skills: ["Power BI", "Tableau", "matplotlib"] },
      ],
      experience: [
        {
          id: "x1",
          company: "University of Hyderabad",
          role: "Teaching Assistant, Probability",
          location: "Hyderabad",
          startDate: "Aug 2024",
          endDate: "Apr 2025",
          current: false,
          bullets: ["Ran weekly tutorials for 45 undergraduate students"],
        },
      ],
      certificates: [
        {
          id: "c1",
          name: "Google Data Analytics Professional Certificate",
          issuer: "Google / Coursera",
          date: "2024",
          link: "",
        },
      ],
      achievements: [
        "INSPIRE Scholarship, Department of Science & Technology (2020–2025)",
        "Qualified GATE 2025 — Statistics (AIR 312)",
      ],
    },
  },

  // ──────────────────────────── Experienced ───────────────────────────
  {
    id: "exp-professional",
    name: "Professional",
    category: "experienced",
    layout: "modern",
    photo: false,
    bestFor: "Mid-level professionals (3–10 yrs) in tech and corporate roles",
    description:
      "The all-rounder: summary, experience with quantified bullets, grouped skills. Single-column and highly ATS-safe.",
    sectionOrder: [
      "experience",
      "skills",
      "projects",
      "education",
      "certificates",
      "achievements",
    ],
    headingOverrides: {
      summary: "Professional Summary",
      experience: "Work Experience",
    },
    resume: sampleResume,
  },
  {
    id: "exp-executive",
    name: "Executive Leader",
    category: "experienced",
    layout: "executive",
    photo: true,
    bestFor: "Directors, VPs and senior managers (12+ yrs)",
    description:
      "Leads with an executive summary and key achievements, then core competencies. Navy accents and a photo header for a boardroom-ready look.",
    sectionOrder: [
      "experience",
      "achievements",
      "skills",
      "education",
      "certificates",
      "projects",
    ],
    headingOverrides: {
      summary: "Executive Summary",
      experience: "Professional Experience",
      achievements: "Key Achievements",
      skills: "Core Competencies",
    },
    resume: {
      personalInfo: {
        fullName: "Vikram Rao",
        jobTitle: "Director of Sales — Enterprise SaaS",
        email: "vikram.rao@email.com",
        phone: "+91 98111 22334",
        location: "Mumbai, India",
        linkedin: "linkedin.com/in/vikramrao",
        website: "",
        summary:
          "Sales leader with 15 years building and scaling B2B revenue teams across India and APAC. Grew ARR from INR 40 Cr to INR 180 Cr in four years, built three regional teams from scratch and consistently delivered 110%+ of plan.",
      },
      experience: [
        {
          id: "x1",
          company: "Freshworks",
          role: "Director of Sales, APAC Enterprise",
          location: "Mumbai",
          startDate: "Apr 2021",
          endDate: "",
          current: true,
          bullets: [
            "Own a INR 180 Cr enterprise number and a 45-person org across India, Singapore and ANZ",
            "Launched a partner channel that now sources 30% of new pipeline",
            "Cut average sales cycle from 140 to 95 days by introducing MEDDICC qualification",
          ],
        },
        {
          id: "x2",
          company: "Oracle",
          role: "Regional Sales Manager, West India",
          location: "Mumbai",
          startDate: "Jun 2014",
          endDate: "Mar 2021",
          current: false,
          bullets: [
            "Grew regional cloud revenue 3.2× in five years; President's Club 2017, 2019, 2020",
            "Hired and coached 14 account executives, 5 of whom now lead teams",
          ],
        },
        {
          id: "x3",
          company: "Tata Consultancy Services",
          role: "Business Development Manager",
          location: "Pune",
          startDate: "Jul 2010",
          endDate: "May 2014",
          current: false,
          bullets: ["Closed TCS's first INR 25 Cr digital deal in the BFSI vertical"],
        },
      ],
      achievements: [
        "Delivered 112% of annual plan for 6 consecutive years",
        "Built APAC enterprise team from 8 to 45 people with 85% two-year retention",
        "Speaker, SaaSBOOMi 2024 — “Scaling enterprise sales in India”",
      ],
      skills: [
        {
          id: "s1",
          name: "",
          skills: [
            "Revenue strategy",
            "Enterprise sales",
            "Team building",
            "Channel partnerships",
            "Forecasting",
            "Salesforce",
            "Negotiation",
            "P&L ownership",
          ],
        },
      ],
      education: [
        {
          id: "e1",
          school: "IIM Ahmedabad",
          degree: "PGP",
          field: "Management",
          location: "Ahmedabad",
          startDate: "2008",
          endDate: "2010",
          details: "",
        },
        {
          id: "e2",
          school: "NIT Trichy",
          degree: "B.Tech",
          field: "Electronics",
          location: "Tiruchirappalli",
          startDate: "2004",
          endDate: "2008",
          details: "",
        },
      ],
      certificates: [],
      projects: [],
    },
  },
  {
    id: "exp-corporate",
    name: "Corporate Classic",
    category: "experienced",
    layout: "classic",
    photo: false,
    bestFor: "Finance, banking, legal and consulting professionals",
    description:
      "Conservative serif design favoured by banks, Big Four and law firms. Certifications sit high because they carry weight in these fields.",
    sectionOrder: [
      "experience",
      "certificates",
      "skills",
      "education",
      "achievements",
      "projects",
    ],
    headingOverrides: {
      summary: "Professional Summary",
      certificates: "Professional Qualifications",
    },
    resume: {
      personalInfo: {
        fullName: "Meera Iyer",
        jobTitle: "Finance Manager, Chartered Accountant",
        email: "meera.iyer@email.com",
        phone: "+91 98450 11223",
        location: "Bengaluru, India",
        linkedin: "linkedin.com/in/meeraiyer",
        website: "",
        summary:
          "Chartered Accountant with 8 years in financial planning, statutory audit and controllership. Led month-end close for a INR 1,200 Cr business and automated reporting that saved 60+ hours a month.",
      },
      experience: [
        {
          id: "x1",
          company: "Flipkart",
          role: "Finance Manager, FP&A",
          location: "Bengaluru",
          startDate: "Jan 2021",
          endDate: "",
          current: true,
          bullets: [
            "Own annual budgeting and monthly forecasting for a INR 1,200 Cr category P&L",
            "Built Power BI variance dashboards that replaced 14 manual Excel reports",
            "Identified INR 18 Cr of logistics cost leakage through unit-economics analysis",
          ],
        },
        {
          id: "x2",
          company: "Deloitte",
          role: "Audit Senior",
          location: "Chennai",
          startDate: "Aug 2016",
          endDate: "Dec 2020",
          current: false,
          bullets: [
            "Led statutory audits for 6 listed clients under Ind AS; managed teams of up to 5 associates",
            "Rated “Exceeds expectations” three years running",
          ],
        },
      ],
      certificates: [
        {
          id: "c1",
          name: "Chartered Accountant (CA)",
          issuer: "ICAI",
          date: "2016",
          link: "",
        },
        {
          id: "c2",
          name: "CFA Level II Candidate",
          issuer: "CFA Institute",
          date: "2024",
          link: "",
        },
      ],
      skills: [
        { id: "s1", name: "Finance", skills: ["FP&A", "Ind AS / IFRS", "Statutory audit", "GST", "Treasury"] },
        { id: "s2", name: "Tools", skills: ["SAP FICO", "Power BI", "Advanced Excel", "Tally"] },
      ],
      education: [
        {
          id: "e1",
          school: "Loyola College",
          degree: "B.Com",
          field: "",
          location: "Chennai",
          startDate: "2011",
          endDate: "2014",
          details: "",
        },
      ],
      achievements: ["All-India Rank 27, CA Final (May 2016)"],
      projects: [],
    },
  },
  {
    id: "exp-highlights",
    name: "Career Highlights",
    category: "experienced",
    layout: "compact",
    photo: false,
    bestFor: "Product, project and operations managers with a lot to fit",
    description:
      "Tighter spacing fits 8–12 years on one page. Puts measurable wins right after experience so they're seen in the 7-second scan.",
    sectionOrder: [
      "experience",
      "achievements",
      "skills",
      "education",
      "certificates",
      "projects",
    ],
    headingOverrides: {
      summary: "Summary",
      achievements: "Career Highlights",
    },
    resume: {
      personalInfo: {
        fullName: "Sameer Khan",
        jobTitle: "Senior Product Manager",
        email: "sameer.khan@email.com",
        phone: "+91 97654 32100",
        location: "Gurugram, India",
        linkedin: "linkedin.com/in/sameerkhan",
        website: "sameerkhan.in",
        summary:
          "Product manager with 9 years across fintech and consumer apps. Shipped products used by 20M+ people, with a focus on growth experiments, payments and data-informed roadmaps.",
      },
      experience: [
        {
          id: "x1",
          company: "PhonePe",
          role: "Senior Product Manager, Payments",
          location: "Bengaluru",
          startDate: "Mar 2022",
          endDate: "",
          current: true,
          bullets: [
            "Lead UPI Lite and autopay roadmap for 20M+ monthly users; team of 14 engineers and 2 designers",
            "Launched one-tap recurring payments, lifting subscription conversions by 27%",
            "Reduced failed-transaction support tickets by 35% through smarter retry flows",
          ],
        },
        {
          id: "x2",
          company: "MakeMyTrip",
          role: "Product Manager, Growth",
          location: "Gurugram",
          startDate: "Jul 2018",
          endDate: "Feb 2022",
          current: false,
          bullets: [
            "Ran 60+ A/B tests on the hotel funnel; cumulative +11% booking conversion",
            "Built the referral programme that drove 1.2M new installs in its first year",
          ],
        },
        {
          id: "x3",
          company: "Zomato",
          role: "Associate Product Manager",
          location: "Gurugram",
          startDate: "Jun 2016",
          endDate: "Jun 2018",
          current: false,
          bullets: ["Owned restaurant onboarding; cut time-to-live from 7 days to 48 hours"],
        },
      ],
      achievements: [
        "Took UPI Lite from 0 to 4M monthly active users in 10 months",
        "MakeMyTrip “Product Excellence” award, 2021",
      ],
      skills: [
        { id: "s1", name: "Product", skills: ["Roadmapping", "Experimentation", "User research", "PRDs"] },
        { id: "s2", name: "Data & tools", skills: ["SQL", "Amplitude", "Mixpanel", "Jira", "Figma"] },
      ],
      education: [
        {
          id: "e1",
          school: "Indian School of Business",
          degree: "PGP",
          field: "Management",
          location: "Hyderabad",
          startDate: "2015",
          endDate: "2016",
          details: "",
        },
        {
          id: "e2",
          school: "Delhi Technological University",
          degree: "B.Tech",
          field: "Computer Engineering",
          location: "Delhi",
          startDate: "2009",
          endDate: "2013",
          details: "",
        },
      ],
      certificates: [
        {
          id: "c1",
          name: "Certified Scrum Product Owner (CSPO)",
          issuer: "Scrum Alliance",
          date: "2019",
          link: "",
        },
      ],
      projects: [],
    },
  },
  {
    id: "exp-creative",
    name: "Modern Minimal",
    category: "experienced",
    layout: "minimal",
    photo: true,
    bestFor: "Designers, marketers and client-facing creative roles",
    description:
      "Light, airy layout with a photo and a Selected Work section — personality without the multi-column graphics that break ATS parsing.",
    sectionOrder: [
      "experience",
      "projects",
      "skills",
      "education",
      "achievements",
      "certificates",
    ],
    headingOverrides: {
      summary: "Profile",
      projects: "Selected Work",
      achievements: "Recognition",
    },
    resume: {
      personalInfo: {
        fullName: "Neha Kapoor",
        jobTitle: "Senior UX Designer",
        email: "neha.kapoor@email.com",
        phone: "+91 98200 55667",
        location: "Mumbai, India",
        linkedin: "linkedin.com/in/nehakapoor",
        website: "nehakapoor.design",
        summary:
          "Product designer with 7 years crafting mobile and web experiences for fintech and e-commerce. I pair research with rapid prototyping to ship designs that move metrics.",
      },
      experience: [
        {
          id: "x1",
          company: "CRED",
          role: "Senior Product Designer",
          location: "Bengaluru",
          startDate: "Feb 2022",
          endDate: "",
          current: true,
          bullets: [
            "Redesigned bill-payment flow, cutting drop-off by 22% across 8M monthly users",
            "Built and maintain the design system used by 30+ designers and engineers",
          ],
        },
        {
          id: "x2",
          company: "Myntra",
          role: "UX Designer",
          location: "Bengaluru",
          startDate: "Jun 2018",
          endDate: "Jan 2022",
          current: false,
          bullets: [
            "Led research and design for the size-recommendation feature; returns fell 9%",
            "Ran 40+ usability sessions and introduced a monthly research readout",
          ],
        },
      ],
      projects: [
        {
          id: "p1",
          name: "CRED design system",
          link: "nehakapoor.design/ds",
          bullets: ["120+ components in Figma with tokens synced to React Native"],
        },
        {
          id: "p2",
          name: "Myntra fit-finder case study",
          link: "nehakapoor.design/fit",
          bullets: ["End-to-end case study: research, concept testing and launch metrics"],
        },
      ],
      skills: [
        { id: "s1", name: "Design", skills: ["Interaction design", "Prototyping", "Design systems", "Usability testing"] },
        { id: "s2", name: "Tools", skills: ["Figma", "Framer", "Maze", "Adobe CC"] },
      ],
      education: [
        {
          id: "e1",
          school: "National Institute of Design",
          degree: "M.Des",
          field: "Interaction Design",
          location: "Ahmedabad",
          startDate: "2016",
          endDate: "2018",
          details: "",
        },
      ],
      achievements: ["Red Dot Design Award — Interface Design, 2023"],
      certificates: [],
    },
  },
];

export function getResumeTemplate(id: string): ResumeTemplate | undefined {
  return resumeTemplates.find((t) => t.id === id);
}
