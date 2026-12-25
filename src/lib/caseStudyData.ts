import { T } from "@/i18n/translations";
import type { WorkItem } from "@/components/case/WorkShowcase";

// THE CASE STUDY TEMPLATE. Every project page follows this order, and the page (src/app/case-studies/[slug]/page.tsx) draws it:
//
//   1. Snapshot   title that states the outcome, lede, facts, hero          REQUIRED  (facts: Client, Role, Scope, Timeline, Tools, Status)
//   2. Problem    brief (what they needed), did (what I did), constraint?   REQUIRED
//   3. Process    4 to 6 steps: title, one-line lead, short text, tags      REQUIRED  (an optional board shows the stages as pictures)
//   4. Decisions  3 cards: what mattered and the trade-off                  optional
//   5. The work   the actual pages or screens                               REQUIRED  (a website: `work`, pages scrolling on a laptop with an
//                                                                                     optional phone; an app: the board inside `process`)
//   6. Result     1 to 3 real numbers, then a quote or video                REQUIRED
//   7. Reflection 2 or 3 sentences: what I would do next or learned         optional
//   8. More work  links to the other case studies (automatic)
//
// Every claim is from the project record or the client's own words; nothing is added that was not recorded, and a missing
// optional section is better than an invented one. To add a project: add an entry below, then its slug to
// src/lib/caseStudies.ts. The build prints anything a page is missing (see missingSections).
// DLP Africa and Baton keep their own pages for now but follow the same order.
export type CaseMetric = { prefix?: string; value?: number; suffix?: string; text?: string; label: string };
export type CaseShot = { src: string; width: number; height: number; caption: string };

export type CaseStudy = {
  slug: string;
  client: string;
  industry: string;
  title: string;
  lede: string;
  facts: [string, string][];
  brief: string;
  did: string;
  constraint?: string;
  decisions?: { title: string; body: string }[];
  reflection?: string;
  metric: CaseMetric;
  extraMetrics?: CaseMetric[];
  quote?: { text: string; by: string; role: string };
  video?: { src: string; poster: string; by: string; role: string; length?: string };
  // One sentence that states the outcome in plain words, from recorded facts only. Shown above the numbers in the result.
  outcome?: string;
  site?: string;
  hero:
    | { kind: "site"; src: string; width: number; height: number; alt: string }
    | { kind: "design"; src: string; size: number; alt: string; panel: string }
    | { kind: "devices"; laptop: { src: string; alt: string }; phones: { src: string; alt: string }[] };
  // Still pictures of an app or product, shown with the work (for example the screens of a web app).
  stills?: { src: string; width: number; height: number; alt: string; caption: string }[];
  // The work out in the world: a room picture, shown full width at the end of the story. The cover is the other of the pair, set in FeaturedWork.tsx (made in Practice/portfolio-shots/rooms.py)
  rooms?: { src: string; width: number; height: number; alt: string }[];
  // Pictures and one film shown inside the opened story, in order. `half` puts two side by side.
  gallery?: { src: string; width: number; height: number; alt: string; caption?: string; half?: boolean; film?: string }[];
  // One or two sentences that close the result, for projects without a written quote or video.
  closing?: string;
  shots: CaseShot[];
  shotsTitle: string;
  shotsIntro: string;
  // The work for a website project: pick a page, watch it scroll on a laptop (see WorkShowcase). Replaces `shots` when present.
  work?: { title: string; intro: string; items: WorkItem[] };
  // The process: 4 to 6 steps. Each has a short title, a one-line takeaway (lead), a few sentences (text) and tags to scan.
  // For app work, the optional board shows each screen as ideation, wireframe and high fidelity.
  process?: { title: string; intro: string; steps: { title: string; lead?: string; text: string; tags?: string[] }[]; board?: { kind: "post-event" | "pending-requests" | "artist-details"; name: string; note: string; src: string; width: number; height: number; alt: string }[] };
  description: string;
};

const en = (key: string) => T[key]?.en ?? "";

const REQUIRED_FACTS = ["Client", "Role", "Scope", "Timeline", "Tools", "Status"];

// What a case study still needs to meet the template. It is printed when the site builds, never shown to visitors.
export function missingSections(c: CaseStudy): string[] {
  const missing: string[] = [];
  const keys = new Set(c.facts.map(([k]) => k));
  for (const k of REQUIRED_FACTS) if (!keys.has(k)) missing.push(`fact: ${k}`);
  if (!c.process?.steps.length) missing.push("process");
  else if (c.process.steps.length < 4 || c.process.steps.length > 6) missing.push(`process: ${c.process.steps.length} steps, aim for 4 to 6`);
  if (!c.shots.length && !c.work?.items.length && !c.process?.board?.length) missing.push("the work (work, shots or a process board)");
  return missing;
}

export const CASE_STUDY_DATA: CaseStudy[] = [
  {
    slug: "dlp-africa",
    client: "DLP Africa",
    industry: "Telecommunications · Ghana",
    title: "DLP Africa: 12 pages in 4 weeks.",
    lede: "DLP Africa, a telecommunications company in Ghana, asked me to redesign, rebuild and migrate 12 pages of their website without breaking what the old one had earned. This is how it went, from the first call to a handover their team can run on their own.",
    facts: [
      ["Client", "DLP Africa"],
      ["Role", "Design and Framer development"],
      ["Scope", "Redesign and build, 12 pages"],
      ["Timeline", "4 weeks, kickoff to live"],
      ["Tools", "Figma, Framer, GA4"],
      ["Status", "Live"],
    ],
    brief: "DLP Africa already had customers using its site, so the job was bigger than making it look better.",
    did: en("cases.dlp.did"),
    constraint: "The new site had to support custom forms the default tools could not handle, and replace the old one without breaking the links people already used.",
    decisions: [
      { title: "A CMS for seven products", body: "Product content lives in the CMS, so adding or changing a product is an edit rather than a rebuild." },
      { title: "One form per page, all measured", body: "Custom forms replaced the default ones. Each page has its own, and GA4 is wired to every one." },
      { title: "Nothing lost in the move", body: "A new site only helps if the old one's links keep working. Redirects, a URL-by-URL check against what the company had before, and re-indexing on Google meant the switch did not break anything." },
    ],
    metric: { value: 12, label: "pages redesigned and built" },
    extraMetrics: [
      { value: 7, label: "products running from the CMS" },
      { value: 4, label: "weeks from kickoff to live" },
    ],
    outcome: "Live in four weeks, and run by DLP's own team.",
    closing: "The website went live in four weeks with a walkthrough video and a handover document, so DLP Africa's team, technical or not, can look after it themselves.",
    site: "https://dlp.africa/",
    rooms: [
      { src: "/projects/rooms/dlp-sofa.webp", width: 1360, height: 1020, alt: "The DLP Africa products page on a phone, left on a teal velvet sofa" },
    ],
    hero: {
      kind: "devices",
      laptop: { src: "/projects/dlp/device/desktop-home.webp", alt: "The DLP Africa home page on a laptop, navigation bar included: phone, chat and payment systems built in Africa, for Africa" },
      phones: [
        { src: "/projects/dlp/device/mobile-home.webp", alt: "The DLP Africa home page on a phone" },
        { src: "/projects/dlp/device/mobile-products.webp", alt: "The DLP Africa products page on a phone" },
      ],
    },
    shots: [],
    shotsTitle: "",
    shotsIntro: "",
    work: {
      title: "A products page, and one page for each.",
      intro: "Pick a page and watch it scroll from the navigation bar to the footer, with the same page at phone width beside it.",
      items: [
        { id: "products", name: "Products", note: "Lists every product from the CMS, each with its own page behind it.", full: { src: "/projects/dlp/products.webp", width: 1400, height: 4532 }, mobile: { src: "/projects/dlp/device/mobile-products.webp" } },
        { id: "fish-africa", name: "Fish Africa", full: { src: "/projects/dlp/fish-africa.webp", width: 1400, height: 6567 }, mobile: { src: "/projects/dlp/device/mobile-fish-africa.webp" } },
        { id: "spider-crm", name: "Spider CRM", full: { src: "/projects/dlp/spider-crm.webp", width: 1400, height: 6359 }, mobile: { src: "/projects/dlp/device/mobile-spider-crm.webp" } },
        { id: "digital-receptionist", name: "Digital Receptionist", full: { src: "/projects/dlp/digital-receptionist.webp", width: 1400, height: 6223 }, mobile: { src: "/projects/dlp/device/mobile-digital-receptionist.webp" } },
        { id: "call-centre", name: "Call Centre", full: { src: "/projects/dlp/call-centre.webp", width: 1400, height: 6555 }, mobile: { src: "/projects/dlp/device/mobile-call-centre.webp" } },
        { id: "konvo", name: "Konvo", full: { src: "/projects/dlp/konvo.webp", width: 1400, height: 6618 }, mobile: { src: "/projects/dlp/device/mobile-konvo.webp" } },
        { id: "sip-trunk", name: "SIP Trunk", full: { src: "/projects/dlp/sip-trunk.webp", width: 1400, height: 6505 }, mobile: { src: "/projects/dlp/device/mobile-sip-trunk.webp" } },
        { id: "wabbit", name: "Wabbit", full: { src: "/projects/dlp/wabbit.webp", width: 1400, height: 6747 }, mobile: { src: "/projects/dlp/device/mobile-wabbit.webp" } },
      ],
    },
    process: {
      title: "Six stages, from kickoff to handover.",
      intro: "DLP Africa already has customers, so the order mattered: design first, build second, and nothing shipped until the old links were safe.",
      steps: [
        {
          title: "Kickoff and design in Figma",
          lead: "Start from what the DLP team needed.",
          text: "The project began with a kickoff call. Before any page was drawn, the company's design system was mapped out: colours, type, spacing and the components every page would share. The 12 pages were designed on top of it and reviewed by the DLP team before anything was built.",
          tags: ["Kickoff call", "Design system", "12 pages", "Team review"],
        },
        {
          title: "Build in Framer",
          lead: "A CMS that runs seven products.",
          text: "The build took 1 to 2 weeks, the longest of the design-and-code stages, because the site runs on a robust CMS for seven products. Product content lives in the CMS, so it is managed there instead of page by page.",
          tags: ["Framer", "CMS", "Seven products"],
        },
        {
          title: "Custom forms and GA4",
          lead: "One form per page, each one tracked.",
          text: "Framer's default form could not do the integration DLP needed, so a custom form was built and GA4 wired to it. Every page has its own unique form, each tracked in GA4.",
          tags: ["Custom forms", "GA4"],
        },
        {
          title: "QA",
          lead: "The slowest stage, on purpose.",
          text: "DLP Africa already has customers, so this stage could not be rushed. The whole site was checked for responsiveness and for everything working properly, so nothing customers rely on broke.",
          tags: ["Responsive", "Full-site check"],
        },
        {
          title: "Redirects and re-indexing",
          lead: "Nothing lost in the move.",
          text: "The old website was pointed at the new one without breaking anything, and every URL was checked against what the company had before. The site was then indexed again on Google.",
          tags: ["Redirects", "URL check", "Google"],
        },
        {
          title: "Handover",
          lead: "A team that can run it without me.",
          text: "The project closed with a walkthrough video made for non-technical teams and a handover document, so DLP's own people can run the site without needing me.",
          tags: ["Walkthrough video", "Handover document"],
        },
      ],
    },
    description: "How I redesigned and built 12 pages of DLP Africa's website: Figma design system, Framer build with a CMS for seven products, custom forms wired to GA4, full QA, redirects and Google re-indexing, then a clean handover. Live in four weeks.",
  },
  {
    slug: "baton",
    client: "Baton",
    industry: "Product · my own",
    title: "Baton: let clients edit their own site.",
    lede: "Baton is a visual editor I designed and built from scratch. A developer connects a site once, and the client can change its words, photos and links themselves, with drafts, publishing and rollback. This is how it went, from the first idea to a live product.",
    facts: [
      ["Client", "Baton, my own product"],
      ["Role", "Founder, design and engineering"],
      ["Scope", "Web app (SaaS) and its website"],
      ["Timeline", "Started October 2026"],
      ["Tools", "Next.js, Supabase, Resend"],
      ["Status", "Live, with a free plan"],
    ],
    brief: "A finished website is only half a delivery: the people who own it often cannot change a sentence on it without asking someone technical.",
    did: "Designed and built a tool where a client can safely edit their live site, a developer stays in control of what is possible, and nobody has to learn code or wait on a ticket.",
    constraint: "It had to work on the sites that already exist, not only on ones built for it.",
    decisions: [
      { title: "Two ways to save an edit", body: "For WordPress, Baton writes the change into the post itself, so nothing extra loads on the page. For other sites, one small script applies the published edits live. The developer sees which route a site uses." },
      { title: "Built to be handed over", body: "Ownership moves from developer to client in one invite. The client gets full control, the developer keeps access to help, and the activity log shows who changed what." },
      { title: "Setup that explains itself", body: "A four-step guide (site added, install, invite the client, first publish) with the right instructions for the platform it detected, and a check that confirms the script is live." },
    ],
    metric: { value: 3, label: "roles: owner, developer, editor" },
    extraMetrics: [
      { value: 22, label: "automated security checks" },
      { value: 4, label: "steps from a new site to a first edit" },
    ],
    outcome: "Live at batonedit.com, with a free plan, a pricing page, documentation and a changelog.",
    closing: "I use it on this site too. If you build sites for clients, or you own one you cannot edit, I would like to hear how it fits.",
    site: "https://batonedit.com/",
    hero: { kind: "site", src: "/projects/baton/hero.webp", width: 1400, height: 875, alt: "Baton's home page: Edit your website yourself, with the editor shown underneath" },
    shots: [],
    shotsTitle: "",
    shotsIntro: "",
    stills: [
      { src: "/projects/baton/editor.webp", width: 1280, height: 800, alt: "Baton's editor: a live website on the left, with the toolbar above and the Click anything to edit panel on the right", caption: "Click anything on the page to edit it." },
      { src: "/projects/baton/text.webp", width: 1142, height: 714, alt: "Editing a headline in Baton: the text changes on the page as it is typed, with colour choices from the site's own palette", caption: "Text changes on the page as it is typed." },
      { src: "/projects/baton/phone.webp", width: 1142, height: 714, alt: "Baton's phone preview: the same page at phone width, with a button selected and its link chosen from a list of the site's pages", caption: "Check the phone view before anyone else sees it." },
      { src: "/projects/baton/account.webp", width: 1142, height: 714, alt: "Baton's sign-up page for an invited client, with their email address already filled in", caption: "An invited client lands on a sign-up with their email already filled in." },
    ],
    work: {
      title: "A product site to match.",
      intro: "Baton's own website, designed and built too. Pick a page and watch it scroll from the navigation bar to the footer.",
      items: [
        { id: "home", name: "Home", full: { src: "/projects/baton/home.webp", width: 1400, height: 10563 } },
        { id: "pricing", name: "Pricing", full: { src: "/projects/baton/pricing.webp", width: 1400, height: 3743 } },
        { id: "docs", name: "Docs", full: { src: "/projects/baton/docs.webp", width: 1400, height: 6429 } },
        { id: "changelog", name: "Changelog", full: { src: "/projects/baton/changelog.webp", width: 1400, height: 7159 } },
      ],
    },
    process: {
      title: "Six stages, from the problem to a live product.",
      intro: "I build websites for clients, and the handover usually ends the same way: the client is afraid to touch their own site. I decided to build the missing piece myself.",
      steps: [
        {
          title: "Name and brand",
          lead: "From Handover to Baton.",
          text: "It began as a working name, Handover. I renamed it Baton, the thing passed on in a relay, and drew the identity myself: a lowercase b whose stem hands over into a circle, flat colours only (ink, signal orange and paper) and a bold wordmark.",
          tags: ["Name", "Identity", "Flat colour"],
        },
        {
          title: "Detect the stack",
          lead: "Paste an address and Baton works out the rest.",
          text: "A developer pastes a site address and Baton works out what it is built with, such as WordPress, Shopify, Webflow or Next.js, and which way edits can be saved. The page then loads in the editor from a separate address, so the real site can be edited safely.",
          tags: ["WordPress", "Shopify", "Webflow", "Next.js"],
        },
        {
          title: "The in-page editor",
          lead: "Click it on the page, change it in a panel.",
          text: "The client clicks text, a picture, a button or an icon on their own page and changes it in a side panel. Text updates as they type, buttons get a separate label and link, and a list of everything on the page reaches text hidden inside tabs and accordions.",
          tags: ["Text", "Images", "Buttons", "Icons"],
        },
        {
          title: "Draft, publish, roll back",
          lead: "A mistake can be undone.",
          text: "Edits are saved as a draft first and can be previewed on desktop and phone. Publishing creates a numbered version. Every version is kept, so a mistake can be rolled back instead of fixed by hand.",
          tags: ["Drafts", "Previews", "Versions", "Rollback"],
        },
        {
          title: "Handing over",
          lead: "From developer to client in one invite.",
          text: "The developer invites the client by email. The client becomes the owner and the developer steps down to developer. Three roles (owner, developer and editor) decide who can change what, and each invite is locked to the email address it was sent to.",
          tags: ["Invites", "Three roles"],
        },
        {
          title: "Security and setup",
          lead: "Hardened before anyone else used it.",
          text: "Before anyone else used it I hardened it: edited HTML is cleaned on the server, the editor refuses private network addresses, passwords are hashed, and accounts can use two-step login and email confirmation. When a tester could not find the install step, I added a guided setup that checks the site is connected.",
          tags: ["Clean HTML", "Hashed passwords", "Two-step login", "Guided setup"],
        },
      ],
    },
    description: "How I designed and built Baton, my own product: a visual editor that lets clients change the words, photos and links on their live website. Stack detection, draft and publish with rollback, roles, security and a guided setup.",
  },
  {
    slug: "the-initial",
    client: "The Initial",
    industry: "Creative agency",
    title: "The Initial: one landing page, 5+ new clients.",
    lede: "The Initial Agency needed a landing page that brings in clients, not just one that looks good. I turned their Figma design into a fast Framer site, then added a page of social proof.",
    facts: [
      ["Client", "The Initial Agency"],
      ["Role", "Figma to Framer development"],
      ["Scope", "Landing page and a social proof page"],
      ["Timeline", "2025"],
      ["Tools", "Figma, Framer"],
      ["Status", "Live"],
    ],
    brief: en("cases.initial.brief"),
    did: en("cases.initial.did"),
    metric: { value: 5, suffix: "+", label: en("cases.initial.metricLabel") },
    outcome: "One landing page brought in 5+ new clients.",
    quote: { text: en("testimonials.t2"), by: "Johnno Van Den Brink", role: "The Initial Agency" },
    site: "https://the-initial.com/",
    rooms: [
      { src: "/projects/rooms/initial-chair.webp", width: 1360, height: 1020, alt: "The Initial's home page on a phone, on a dark leather chair" },
    ],
    hero: { kind: "devices", laptop: { src: "/projects/case/the-initial/hero-home-desktop.webp", alt: "The Initial's home page on a laptop, navigation bar included: a dark, minimal landing page with a call to action and four proof points" }, phones: [{ src: "/projects/case/the-initial/hero-home-mobile.webp", alt: "The same page on a phone" }] },
    shotsTitle: "",
    shotsIntro: "",
    shots: [],
    work: {
      title: "The live site.",
      intro: "Pick a page to see its opening screen, navigation bar included, on a laptop and a phone.",
      items: [
        { id: "home", name: "Home", full: { src: "/projects/case/the-initial/hero-home-desktop.webp", width: 2880, height: 1800 }, mobile: { src: "/projects/case/the-initial/hero-home-mobile.webp" } },
        { id: "agencies", name: "Agencies page", full: { src: "/projects/case/the-initial/hero-agencies-desktop.webp", width: 2880, height: 1800 }, mobile: { src: "/projects/case/the-initial/hero-agencies-mobile.webp" } },
      ],
    },
    process: {
      title: "From Figma to a page that brings in clients.",
      intro: "The agency already had a design. The work was to build it faithfully, make it move, and add the proof that turns visitors into enquiries.",
      steps: [
        {
          title: "From Figma to Framer",
          lead: "Their design, built to the pixel.",
          text: "The agency's Figma design became a fast Framer site that follows the file closely, so what they designed is what visitors see.",
          tags: ["Figma", "Framer", "Pixel-accurate"],
        },
        {
          title: "Interactions and a CMS",
          lead: "Made to move, and set up to be edited.",
          text: "Custom interactions went on top of the layout, and a CMS keeps the content in one place.",
          tags: ["Custom interactions", "CMS"],
        },
        {
          title: "A page of social proof",
          lead: "Evidence for the people the page is meant to win.",
          text: "An additional page was added to carry social proof alongside the landing page.",
          tags: ["Social proof", "Extra page"],
        },
        {
          title: "What came of it",
          lead: "5+ new clients from one landing page.",
          text: "The founder reports finding 5+ new clients through the page, and getting compliments on the design.",
          tags: ["5+ clients", "Client feedback"],
        },
      ],
    },
    description: "How I turned The Initial's Figma design into a fast Framer landing page with custom interactions and a CMS, and added a page of social proof. It has brought in 5+ new clients.",
  },
  {
    slug: "leadopo",
    client: "Leadopo",
    industry: "Lead generation SaaS",
    title: "Leadopo: fixed in every language.",
    lede: "Leadopo's site styles kept breaking across its different language versions. I audited the whole Framer build, found what was causing it and fixed it at the source.",
    facts: [
      ["Client", "Leadopo"],
      ["Role", "Framer audit and fix"],
      ["Scope", "Full build audit and fix"],
      ["Timeline", "2026"],
      ["Tools", "Framer"],
      ["Status", "Live"],
    ],
    brief: en("cases.leadopo.brief"),
    did: en("cases.leadopo.did"),
    metric: { text: en("cases.leadopo.metric"), label: en("cases.leadopo.metricLabel") },
    outcome: "Every language version displays correctly again.",
    quote: { text: en("testimonials.t4"), by: "Michal Kouril", role: "Leadopo" },
    site: "https://www.leadopo.com/",
    rooms: [
      { src: "/projects/rooms/leadopo-bench.webp", width: 1360, height: 1020, alt: "Leadopo's home page on two phones, one in English and one in Czech, on a pale wooden bench" },
    ],
    hero: { kind: "devices", laptop: { src: "/projects/case/leadopo/hero-english-desktop.webp", alt: "Leadopo's English home page on a laptop, navigation bar included: We generate converting leads, on a bright blue background" }, phones: [{ src: "/projects/case/leadopo/hero-english-mobile.webp", alt: "The same page on a phone" }] },
    shotsTitle: "",
    shotsIntro: "",
    shots: [],
    work: {
      title: "The same site, in two languages.",
      intro: "Pick a page to see its opening screen, navigation bar included, on a laptop and a phone.",
      items: [
        { id: "english", name: "English", full: { src: "/projects/case/leadopo/hero-english-desktop.webp", width: 2880, height: 1800 }, mobile: { src: "/projects/case/leadopo/hero-english-mobile.webp" } },
        { id: "czech", name: "Czech", full: { src: "/projects/case/leadopo/hero-czech-desktop.webp", width: 2880, height: 1800 }, mobile: { src: "/projects/case/leadopo/hero-czech-mobile.webp" } },
        { id: "hubspot", name: "HubSpot page", full: { src: "/projects/case/leadopo/hero-hubspot-desktop.webp", width: 2880, height: 1800 }, mobile: { src: "/projects/case/leadopo/hero-hubspot-mobile.webp" } },
      ],
    },
    process: {
      title: "Find the cause, fix it once.",
      intro: "The site looked right in one language and broke in others. Patching pages would not have lasted, so the work started with the whole build.",
      steps: [
        {
          title: "The problem",
          lead: "Styles kept breaking in the other languages.",
          text: "Leadopo's Framer site is published in several languages, and the styles broke across the language versions.",
          tags: ["Framer", "Languages"],
        },
        {
          title: "Audit the whole build",
          lead: "Look at everything, not just the broken page.",
          text: "The whole Framer setup was audited, rather than only the page that looked wrong.",
          tags: ["Full audit", "Framer setup"],
        },
        {
          title: "Find the cause",
          lead: "Work out why it kept happening.",
          text: "The audit found what was causing the styles to break across the language versions.",
          tags: ["Root cause"],
        },
        {
          title: "Fix it at the source",
          lead: "Fixed in the right place.",
          text: "The fix went to the source of the problem, so every language version displays correctly again.",
          tags: ["Fix at the source", "Every language"],
        },
      ],
    },
    description: "How I audited Leadopo's Framer build, found why styles kept breaking across its language versions and fixed it at the source, so every version displays correctly again.",
  },
  {
    slug: "bookedez",
    client: "BookedEZ",
    industry: "Events marketplace",
    title: "BookedEZ: $10K+ paid out in under a month.",
    lede: "BookedEZ is an event booking platform connecting organizers, vendors and attendees. It needed one designer to own the product, and I designed the full dark-mode mobile app from 2023 to 2025.",
    facts: [
      ["Client", "BookedEZ LLC"],
      ["Role", "Product designer"],
      ["Scope", "Full dark-mode mobile app"],
      ["Timeline", "2023 to 2025"],
      ["Tools", "Figma"],
      ["Status", "Live on stores"],
    ],
    brief: en("cases.bookedez.brief"),
    did: en("cases.bookedez.did"),
    metric: { prefix: "$", value: 10, suffix: "K+", label: "paid out to artists and organizers in under a month" },
    extraMetrics: [{ value: 100, suffix: "+", label: "downloads in the first month" }],
    video: { src: "/davonte-wheeler.mp4", poster: "/davonte-wheeler-poster.jpg", by: "Davonte Wheeler", role: "CEO · BookedEZ LLC", length: "1:40" },
    outcome: "Within a month, the app was in people's hands and money was moving through it.",
    rooms: [
      { src: "/projects/rooms/bookedez-arm.webp", width: 1360, height: 1020, alt: "An artist's page in BookedEZ on a phone, on the wooden arm between two theatre seats" },
    ],
    hero: { kind: "design", src: "/projects/design/bookedez.jpg", size: 2000, alt: "BookedEZ's dark-mode mobile app: profiles, membership tiers and the booking flow", panel: "#18181a" },
    shots: [],
    shotsTitle: "",
    shotsIntro: "",
    process: {
      title: "One app, two jobs.",
      intro: "BookedEZ is a two-sided marketplace: organizers book artists for their events, and artists book themselves into events. This is how the app was put together, read straight from the design file, in the order the work builds on itself.",
      steps: [
        {
          title: "The system first",
          lead: "One shared kit sits behind every screen.",
          text: "Named colour and text styles, a mobile grid and shared pieces: header, status bar, tab menu, modals and cards. The product stays consistent as it grows.",
          tags: ["Style guide", "Layout grid", "Components"],
        },
        {
          title: "One sign-up, two accounts",
          lead: "Shared welcome and login, then the road splits.",
          text: "Account creation divides into an organizer account and an artist account. Each asks only what that role needs.",
          tags: ["Onboarding", "Login", "Two roles"],
        },
        {
          title: "The organizer's flow",
          lead: "Find an artist, post an event, review requests.",
          text: "Organizers bookmark artists, send a request to a saved one and see who asks to play. An event history and a notification when an artist responds mean no chasing.",
          tags: ["Browse", "Bookmark", "Post event", "History"],
        },
        {
          title: "The artist's flow",
          lead: "Request an event, or accept an offer.",
          text: "Submitted requests, pending bookings and recent bookings are three separate lists, so an artist always knows which stage a booking is at.",
          tags: ["Open events", "Requests", "Bookings"],
        },
        {
          title: "Shared screens, and the ones people forget",
          lead: "Messages, profile, and every empty or money screen.",
          text: "Messages and notifications work the same for both roles, and profile shows a bio and portfolio with membership and payout settings underneath. Empty notifications, an empty message box, a search with no results and adding a card are designed too, because those are the moments a new user decides whether to trust the app with money.",
          tags: ["Messages", "Profile", "Empty states", "Payment card", "Payouts"],
        },
        {
          title: "Handover, then two years of updates",
          lead: "Built for developers, and kept improving 2023 to 2025.",
          text: "Sections are marked ready for development, with redline specs for shared parts like the status bar and tab menu, plus separate sections for animations and push notifications. Later work sits in its own update sections. The app went live on the stores, and $10K+ was paid out to artists and organizers in under a month.",
          tags: ["Ready for dev", "Redlines", "Animations", "Updates"],
        },
      ],
      board: [
        { kind: "post-event", name: "Post event", note: "The organizer describes the event once: name, place, date, offer, a banner image and the details.", src: "/projects/case/bookedez/post-event.webp", width: 750, height: 2042, alt: "BookedEZ's Post event screen: event name, location, date, offer, description and image upload" },
        { kind: "pending-requests", name: "Pending requests", note: "Every artist who asks to play lands in one list under the event, one tap from their request.", src: "/projects/case/bookedez/pending-requests.webp", width: 750, height: 1728, alt: "BookedEZ's Pending requests screen: an Art Gallery Opening with 26 artist requests" },
        { kind: "artist-details", name: "Artist details", note: "Availability, rate, bio, socials and music in one view, with Book now at the bottom.", src: "/projects/case/bookedez/artist-details.webp", width: 750, height: 1788, alt: "BookedEZ's Artist details screen: availability, rate per event, bio, social links and a Book now button" },
      ],
    },
    description: "How I designed BookedEZ's full dark-mode mobile app (profiles, membership tiers and the booking flow). $10K+ was paid out to artists and organizers in under a month, with 100+ downloads in the first month.",
  },
  {
    slug: "triadra",
    client: "Triadra",
    industry: "B2B SaaS · Security and compliance · Concept",
    title: "Triadra: a brand for the moment a deal goes quiet.",
    lede: "Triadra is a concept AI tool that drafts vendor security questionnaires from a company's own policies and evidence, with a source attached to every answer. I set myself the brief: an identity a security lead would trust on first sight, that still feels fast enough for the sales team who has to send the answers.",
    facts: [
      ["Client", "Triadra (concept brand, my own brief)"],
      ["Role", "Brand identity and website"],
      ["Scope", "Logo system, colour, typography, icons, guidelines, motion, website"],
      ["Timeline", "2026"],
      ["Tools", "Framer, Astro, Geist"],
      ["Status", "Concept, website live"],
    ],
    brief: "A 200-question security spreadsheet arrives the week a contract should be signed. Sales can't answer it, security answers it by hand, and the deal waits. The brand had to look like the answer to that week: calm, exact and quick.",
    did: "I found one idea that could carry a logo, a product and a website: every security review asks three things, what your policies say, what your evidence shows and how you answer. The mark is a shield cut into three facets, one for each, and the gaps between them stay open on purpose, because in this product every answer has to show where it came from. Colour, type, icons, motion and the website all follow from that idea.",
    constraint: "It had to read as security software without looking like every other shield, and a security lead had to trust it on first sight.",
    decisions: [
      { title: "A shield with its seams showing", body: "Three equal facets from an equilateral triangle, point down. One corner radius at 11% of the width and a gap of 5.5% at every size, so the mark holds from a favicon to a banner." },
      { title: "Blue for trust, one green for done", body: "Signal Blue #2340F5 carries the logo, buttons and key moments. Clear #5EE6B0 is only for approved, passed and done, and used sparingly, so green always means something." },
      { title: "Mono for what a reviewer copies", body: "Geist for words, Geist Mono for anything a reviewer might copy: question IDs, file paths, data. Never for paragraphs." },
    ],
    reflection: "The website does the selling before anyone books a demo, by showing the product working: a review you can click through, with the source behind each answer. If this were a real client, the next step would be to test the identity with security leads and sales teams.",
    metric: { value: 3, label: "facets, one for policies, evidence and answers" },
    extraMetrics: [
      { value: 5, label: "colours, with one green reserved for done" },
      { value: 8, label: "product icons on the same 24px grid as the mark" },
    ],
    outcome: "A complete identity, product screens and a live website, all from one idea.",
    closing: "Triadra is a concept: no client, no sales figures. It shows how one idea can run through a logo, a colour system, a type system, product icons, a trust page, a 15-second logo film and a website.",
    site: "https://triadra.framer.ai/",
    rooms: [
      { src: "/projects/rooms/triadra-close.webp", width: 1360, height: 1020, alt: "The Triadra website on a laptop, close up: Security reviews, answered" },
    ],
    hero: { kind: "design", src: "/projects/design/triadra.jpg", size: 2000, alt: "The Triadra website on a laptop: Security reviews, answered, with a live review of 240 questions below", panel: "#2340f5" },
    shots: [],
    shotsTitle: "",
    shotsIntro: "",
    process: {
      title: "One idea, then everything that follows from it.",
      intro: "The order mattered: find the idea first, draw the mark from it, then let colour, type, icons and the website inherit it.",
      steps: [
        {
          title: "Find the problem to brand",
          lead: "The week a contract should be signed.",
          text: "A 200-question spreadsheet arrives, sales can't answer it and security answers it by hand while the deal waits. That moment set the tone: quiet, exact and fast.",
          tags: ["Brief", "Tone"],
        },
        {
          title: "Three facets, one shield",
          lead: "Policies, evidence, answers.",
          text: "Every security review asks the same three things, so the mark is a shield in three facets. The gaps stay open on purpose: in this product every answer shows where it came from, and the mark shows its seams too.",
          tags: ["Mark", "Concept"],
        },
        {
          title: "Draw it on a grid",
          lead: "Rules that hold at every size.",
          text: "An equilateral triangle sets the shield, lines from the centre to each midpoint cut three equal facets, outer corners share one radius and the gap between facets is 5.5% of the width. The logo comes in white, ink, blue and green versions, with clear space and minimum sizes written down.",
          tags: ["Construction", "Logo system", "Guidelines"],
        },
        {
          title: "Colour and type",
          lead: "Blue for trust, one green for done.",
          text: "Five colours: Signal Blue, Ink, Mist, Clear and Slate, each with a job. Geist and Geist Mono for type, with mono kept for anything a reviewer might copy.",
          tags: ["Signal Blue", "Clear", "Geist", "Geist Mono"],
        },
        {
          title: "Icons and product",
          lead: "The same joins as the mark.",
          text: "Eight icons built on a 24px grid with the mark's rounded joins: upload, cited answer, approved, needs review, answer library, stale evidence, owner and trust page. They sit inside product screens where sales drops in a questionnaire, security checks the source and buyers find answers on a trust page.",
          tags: ["Icon set", "Product screens", "Trust page"],
        },
        {
          title: "Website, applications and motion",
          lead: "The site shows the product working.",
          text: "The website answers one buyer question per section and lets visitors click through a real review before booking a demo. The identity was also applied to stationery, a phone, social profiles and a 15-second logo film in which the questions collapse into the shield.",
          tags: ["Website", "Stationery", "Social", "Logo film"],
        },
      ],
    },
    description: "A concept brand for an AI security-questionnaire tool: a shield cut into three facets, a five-colour system with one green for done, Geist type, an icon set, product screens, a website and a logo film.",
  },
  {
    slug: "duefold",
    client: "Duefold",
    industry: "AI collections agent · Marketing site and Framer template",
    title: "Duefold: a brand and site for an agent that gets you paid.",
    lede: "Duefold is an AI collections agent that chases unpaid invoices for small businesses by email, text and phone, in the owner's voice. I built its brand kit and its marketing site, first in Astro, then rebuilt section by section in Framer as a template.",
    facts: [
      ["Client", "Duefold (concept product)"],
      ["Role", "Brand identity, web design and build"],
      ["Scope", "Brand kit, 14-section site, 9 extra pages, CMS blog, template listing"],
      ["Timeline", "December 2026"],
      ["Tools", "Astro, Framer, Cloudflare"],
      ["Status", "Live, template listing in preparation"],
    ],
    brief: "A product that talks about money needs to feel calm and exact, and it has to say one thing fast: get paid on time and never chase an invoice again. The site had to carry that line and show the agent at work.",
    did: "I built a dark green brand with a single lime accent, the fold, that appears once per screen and on paid states. Coral is kept for late and needs-you states only. The site follows a clear marketing structure: hero with a live dashboard mock, about, audiences, comparison, feature tabs, how it works, a savings calculator, testimonials, pricing, security, blog, FAQ and a final call to action.",
    constraint: "No gradients, no eyebrow labels above headings, and no invented proof: stats, testimonials and prices are placeholder copy and are marked that way.",
    decisions: [
      { title: "Lime for one action per screen", body: "The fold in the logo is always lime, and the same lime marks the one action on a screen and every paid state. Coral appears only when something is late or needs you." },
      { title: "Real textures and moody human photos", body: "Hero and section backgrounds use fluted glass and silk textures, and photos show owners mid-work in low light, tinted green." },
      { title: "Built twice, on purpose", body: "The Astro build came first so the design could be fast and exact. The Framer rebuild then turned it into a template other people can edit, with breakpoints, a CMS blog and interactions wired in." },
    ],
    reflection: "The customer proof is still placeholder copy. With a real customer, the first thing to replace would be the testimonials and the stats, because the structure around them is ready.",
    metric: { value: 14, label: "sections, from hero to footer" },
    extraMetrics: [
      { value: 3, label: "breakpoints: desktop, tablet and phone" },
      { value: 9, label: "extra pages, from pricing to changelog" },
    ],
    outcome: "A live site, a published Framer version and a set of six marketplace listing images.",
    closing: "Duefold is a concept product. The site runs on Cloudflare, and the Framer rebuild is published with a working pricing toggle, ROI sliders, a scroll story and a CMS blog.",
    site: "https://duefold.framer.ai/",
    rooms: [
      { src: "/projects/rooms/duefold-invoices.webp", width: 1360, height: 1020, alt: "Two unpaid invoices on a kitchen table, with the Duefold website open behind them" },
    ],
    hero: { kind: "design", src: "/projects/design/duefold.jpg", size: 1600, alt: "The Duefold site on a laptop and a phone: Get paid on time, never chase an invoice again", panel: "#0b1f18" },
    shots: [],
    shotsTitle: "",
    shotsIntro: "",
    process: {
      title: "Brand first, then Astro, then Framer.",
      intro: "The brand kit set the rules, the Astro site proved them, and the Framer rebuild made them editable.",
      steps: [
        {
          title: "The brand kit",
          lead: "Colour, type and one rule for the logo.",
          text: "Black and Ledger for dark surfaces, Lime #C8F169 as the accent, Coral #FF7A59 for late states and Paper #E9EBE5 for light sections. Inter Display Medium for headlines, tracked tight, and Inter for body. The fold in the logo is always lime and never recoloured, outlined or rotated.",
          tags: ["Logo", "Colour", "Type", "Tokens"],
        },
        {
          title: "Structure and copy",
          lead: "One line, then a clear page order.",
          text: "The line is Get paid on time. Never chase an invoice again. The page runs hero, about, audiences, comparison, features, how it works, calculator, testimonials, pricing, security, blog, FAQ and call to action. Proof, prices and legal text are placeholders.",
          tags: ["Positioning", "14 sections"],
        },
        {
          title: "Build in Astro",
          lead: "Fast and exact first.",
          text: "Plain CSS from the brand tokens, small React islands for the interactive parts and a speed pass with self-hosted fonts and WebP images. It is deployed on Cloudflare.",
          tags: ["Astro", "Cloudflare", "Performance"],
        },
        {
          title: "Rebuild in Framer",
          lead: "Section by section, with review at each step.",
          text: "All 14 sections were rebuilt in Framer with colour and text styles, components with variants, a ROI calculator as a code component, scroll and appear motion, and tablet and phone breakpoints with a mobile menu.",
          tags: ["Framer", "Components", "Breakpoints", "Motion"],
        },
        {
          title: "Pages and CMS",
          lead: "Nine more pages in the same style.",
          text: "A CMS blog with a detail page, then blog index, pricing, about, contact, how it works, use cases, changelog, privacy and terms, all built from the same sections.",
          tags: ["CMS", "Pricing", "Use cases", "Changelog"],
        },
        {
          title: "Listing assets",
          lead: "Ready to show.",
          text: "Six listing images at 1600 by 1200: cover, homepage, responsive, sections, blog and what is included. The demo video, categories and support terms are filled in at submission.",
          tags: ["Marketplace", "Listing images"],
        },
      ],
    },
    description: "A brand kit and marketing site for Duefold, an AI collections agent: dark green with one lime accent, a 14-section site built in Astro and rebuilt in Framer with a CMS blog, nine extra pages and listing images.",
  },
  {
    slug: "again",
    client: "Again",
    industry: "Strength training · Brand, app and website",
    title: "Again: a strength brand where every letter is heavier than the last.",
    lede: "Again is a concept brand for people who lift. I designed the logo, a typeface, an app for phone and watch, a film and a live website, all from one idea: do the same lift again, and add a little.",
    facts: [
      ["Client", "Again (concept brand)"],
      ["Role", "Brand, type, app, motion and web design"],
      ["Scope", "Logo, typeface, app prototype, film, website, guidelines"],
      ["Timeline", "December 2026"],
      ["Tools", "Claude Code, Astro, Cloudflare"],
      ["Status", "Website live, app is a prototype"],
    ],
    brief: "Strength training has one simple rule: do the same lift again, and add a little. I wanted a brand that shows that rule instead of explaining it, and that still works when your hands are on a bar.",
    did: "I put the rule into the name, then built everything from it. Each letter of the logo is about 1.4 times heavier than the one before. The symbol is two arrows: last time underneath, this time on top. The same shapes became a typeface, an app, a film, gym kit and a website.",
    constraint: "No fades, no shadows, and the arrows always point up. The plate colours only appear next to a weight.",
    decisions: [
      { title: "I threw out the first logo", body: "It was round and friendly, and it could have sold oat milk. I started again from a heavy bar." },
      { title: "Colour is weight", body: "Red, blue, yellow and green are the 25, 20, 15 and 10 kilo competition plates. In the app, the screen takes the colour of the heaviest plate on the bar, so you can tell how hard the day is from across the room." },
      { title: "The watch counts, not your thumb", body: "Nobody can tap a phone with both hands on a bar. In the design the watch counts the reps, the phone stays on the floor, and next time the app asks for 2.5 kilos more." },
    ],
    reflection: "The next step is to test the app with people who lift, mid-set, and to clear the name before any real use.",
    metric: { text: "1.4x", label: "heavier, letter after letter" },
    extraMetrics: [
      { value: 5, label: "weights in the typeface, Warm-up to Max" },
      { value: 25, label: "pages of brand guidelines" },
    ],
    outcome: "A complete brand with its own typeface, a clickable app prototype, a film and a live website.",
    closing: "Again is a concept. The app is not in any store, the watch counting is designed but not built, and none of the kit is for sale. Photography is from Unsplash, with the logo added by me.",
    site: "https://again-website.samuel-cb7.workers.dev",
    hero: { kind: "site", src: "/projects/home/again.webp", width: 1880, height: 1116, alt: "The Again wordmark painted in red on a gym wall above a row of kettlebells" },
    gallery: [
      { src: "/projects/again/breakdown.webp", width: 1440, height: 926, alt: "The Again symbol and wordmark on a grid, with angles and stem widths marked", caption: "The logo on its grid. Every cut is 45 degrees." },
      { src: "/projects/again/plates.webp", width: 1440, height: 977, alt: "Four colour blocks marked 25, 20, 15 and 10, sized like weight plates", caption: "The colours are the plates.", half: true },
      { src: "/projects/again/kettlebell.webp", width: 1440, height: 960, alt: "A person holding a kettlebell with the Again wordmark, wearing the watch app", caption: "The logo on iron, the app on the wrist.", half: true },
      { src: "/projects/again/app.webp", width: 1440, height: 874, alt: "Four app screens: today's lifts, progress, personal bests and a new best", caption: "Today, progress, bests and a new best." },
      { src: "/projects/again/film.webp", width: 1440, height: 810, alt: "The Again brand film", caption: "The brand film, 23 seconds.", film: "https://again-website.samuel-cb7.workers.dev/film/again.mp4" },
      { src: "/projects/again/posters.webp", width: 1440, height: 960, alt: "A person walking past a brick wall covered in Again posters in the plate colours", caption: "Street posters. The number gets wider as the load grows." },
      { src: "/projects/again/kit.webp", width: 1440, height: 771, alt: "An Again tote bag and a white Again T-shirt", caption: "A tote and a tee." },
    ],
    shots: [{ src: "/projects/again/app.webp", width: 1440, height: 874, caption: "The app" }],
    shotsTitle: "",
    shotsIntro: "",
    process: {
      title: "One rule, carried through everything.",
      intro: "Each step had to come from the same idea: same lift, a bit more.",
      steps: [
        { title: "Four logo ideas", lead: "Two were dropped, two were joined into one.", text: "Overload became the wordmark and Double up became the symbol.", tags: ["Logo"] },
        { title: "The typeface", lead: "Drawn on the logo's shapes. Type any word and the last letter takes the most weight.", text: "Five named weights and everything in between.", tags: ["Type"] },
        { title: "The app", lead: "One big number and one big button, on phone and watch.", text: "Tabs for today, progress and bests, plus widgets and the Dynamic Island.", tags: ["Product design"] },
        { title: "The film", lead: "The logo makes every cut.", text: "The arrows and letters move the pictures.", tags: ["Motion"] },
        { title: "The website", lead: "Type your last squat and every page uses your number.", text: "Built in Astro and live on Cloudflare.", tags: ["Astro", "Cloudflare"] },
        { title: "The guidelines", lead: "The rules in 25 pages, so someone else can use it.", text: "Logo, colour, type, voice, photos, app and motion.", tags: ["Guidelines"] },
      ],
    },
    description: "A concept brand for strength training: a wordmark where every letter is heavier than the last, a custom typeface, an app prototype for phone and watch, a film, a live website and guidelines.",
  },
  {
    slug: "unmown",
    client: "Unmown",
    industry: "Wildflower meadows · Brand, packaging, film and website",
    title: "Unmown: a nature brand where the gaps are grass.",
    lede: "Unmown is a concept brand that turns mown lawns into wildflower meadows. I designed the name, logo, seed packets, a film and a live website, all from one idea: leave it alone.",
    facts: [
      ["Client", "Unmown (concept brand)"],
      ["Role", "Naming, brand, packaging, motion and web design"],
      ["Scope", "Logo, colours, seed packets, van, jacket and sign, film, website"],
      ["Timeline", "December 2026"],
      ["Tools", "Claude Code, Astro, Cloudflare"],
      ["Status", "Website live as a concept"],
    ],
    brief: "A lawn is mostly grass, cut short every week. A meadow is what grows when you stop. I wanted a brand for people who are tired of mowing: gardens, schools, anyone with a patch of grass. It had to say that doing less is the whole point.",
    did: "I cut the grass out of the letters. The logo is heavy and simple, and the gaps in it are seven blades, each a little taller than the last, so the word grows as you read it. The seed packets, van, jacket, sign, film and website all use the same dark shapes and clean gaps.",
    constraint: "Every flower on the packets is cut from the same dark ground, the way the grass is cut from the logo.",
    decisions: [
      { title: "Yellow, because green was taken", body: "The meadow and rewilding brands I looked at already used dark green, purple, and black with orange. Buttercup yellow stood apart from them, and it still belongs in a field." },
      { title: "Two symbols went in the bin", body: "I searched the trademark registers by picture, and two early symbols looked too close to marks that already existed. So I went back to the word. The u and the n share a middle and make one leaf, and it reads the same upside down." },
      { title: "The film lost its beat", body: "The first version had music made from garden recordings. I took it out. Now you hear birds and a little long grass, which suits a brand about leaving things alone." },
    ],
    reflection: "The next step is a proper legal check of the name before any real use.",
    metric: { value: 7, label: "blades of grass in the logo" },
    extraMetrics: [
      { value: 3, label: "seed packets, one for each plant" },
      { value: 28, label: "seconds of film" },
    ],
    outcome: "A complete brand with a logo, packaging, a film and a live website.",
    closing: "Unmown is a concept. It is not a real company, and the seeds are not for sale. Photos and the website video are from Unsplash and Pexels, and I added the logo to them.",
    site: "https://unmown-website.samuel-cb7.workers.dev",
    hero: { kind: "site", src: "/projects/home/unmown.webp", width: 1880, height: 1116, alt: "A yellow and white van with the Unmown wordmark on its side" },
    gallery: [
      { src: "/projects/unmown/drawing.webp", width: 1440, height: 960, alt: "The Unmown wordmark on a grid, with its seven yellow blades of grass measured from 146 to 170 units", caption: "Seven blades, each four units taller than the last." },
      { src: "/projects/unmown/field.webp", width: 1440, height: 960, alt: "The Unmown symbol cut into a green field, seen from above", caption: "The symbol, cut into a field.", half: true },
      { src: "/projects/unmown/jacket.webp", width: 1440, height: 960, alt: "The back of a dark green hooded jacket with the Unmown symbol in yellow", caption: "The same leaf on a work jacket.", half: true },
      { src: "/projects/unmown/film.webp", width: 1440, height: 810, alt: "The Unmown brand film", caption: "The brand film, 28 seconds. Turn the sound on for the birds.", film: "/projects/unmown/film.mp4" },
      { src: "/projects/unmown/packets.webp", width: 1440, height: 960, alt: "Three seed packets on wooden planks: meadow buttercup in yellow, yellow rattle in green and meadow cranesbill in white", caption: "Three packets. The top changes colour with the plant." },
      { src: "/projects/unmown/packet.webp", width: 1440, height: 960, alt: "A hand holding the meadow buttercup seed packet", caption: "Meadow buttercup, in the hand.", half: true },
      { src: "/projects/unmown/sign.webp", width: 1440, height: 960, alt: "A yellow sign on an old wooden post in long grass: Leave the edges long this year", caption: "A sign for the edge of the field.", half: true },
      { src: "/projects/unmown/site.webp", width: 1440, height: 900, alt: "The opening of the Unmown website: Leave it alone, over a video of buttercups in long grass", caption: "The website opens on a real field, moving." },
      { src: "/projects/unmown/site-lawn.webp", width: 1440, height: 960, alt: "The Unmown symbol opening a mown lawn onto a meadow full of flowers", caption: "Scroll, and the logo opens the lawn.", half: true },
      { src: "/projects/unmown/site-end.webp", width: 1440, height: 960, alt: "The end of the website: Nothing to do for 251 days, above the Unmown wordmark", caption: "The last screen counts the days until the next visit.", half: true },
    ],
    shots: [{ src: "/projects/unmown/packets.webp", width: 1440, height: 960, caption: "The seed packets" }],
    shotsTitle: "",
    shotsIntro: "",
    process: {
      title: "One idea, left to grow.",
      intro: "Nothing was coloured or mocked up until the logo was right.",
      steps: [
        { title: "Five logos", lead: "Drawn in black before I chose a colour or a font. I kept one.", text: "The one that stayed has grass cut out of heavy, simple letters.", tags: ["Logo"] },
        { title: "The symbol", lead: "Redrawn until a trademark picture search showed nothing close.", text: "The u and the n became one leaf.", tags: ["Symbol", "Trademark search"] },
        { title: "Colour and type", lead: "Mostly buttercup, with Alegreya. It has the naira sign and every Yoruba letter.", text: "The colours are named after what grows in a meadow and the ground under it.", tags: ["Colour", "Type"] },
        { title: "Real things", lead: "A field, a van, a jacket, a sign and three seed packets.", text: "Built on real photos, so the logo had to survive cloth, metal and grass.", tags: ["Packaging", "Mockups"] },
        { title: "The film", lead: "The logo is drawn, mown into a lawn, then put to work.", text: "28 seconds, with birds and long grass.", tags: ["Motion"] },
        { title: "The website", lead: "I threw out the first version, which was mostly coloured panels. Real photos and a real field took their place.", text: "Built in Astro and live on Cloudflare.", tags: ["Astro", "Cloudflare"] },
      ],
    },
    description: "A concept nature brand that turns mown lawns into wildflower meadows: a wordmark with seven blades of grass cut out of it, seed packets, a van, jacket and sign, a 28-second film and a live website.",
  },
  {
    slug: "before-rain",
    client: "Before Rain",
    industry: "Roof care · Brand and film",
    title: "Before Rain: a roof company where the name is the house.",
    lede: "Before Rain is a concept brand that looks after roofs, gutters and damp before the rainy season starts. I designed the name, logo, colours, voice and a short film, all from one idea: fix it while it is still dry.",
    facts: [
      ["Client", "Before Rain (concept brand)"],
      ["Role", "Naming, brand, copy and motion design"],
      ["Scope", "Logo, symbol, colours, type, voice, van, shirt, card and banner, film"],
      ["Timeline", "December 2026"],
      ["Tools", "Claude Code, HTML canvas"],
      ["Status", "Finished as a concept"],
    ],
    brief: "Most people think about the roof when water is already in the room. By then it is an emergency. I wanted a brand for the quiet months before that, one that turns up early and says so in its name.",
    did: "I made the name into the house. BEFORE is the roof and RAIN is the walls, so the logo explains the job before you read a word of copy. The same house sits on the van, the shirt, a letterbox card and a banner, and in the film the rain stops where the letters start.",
    constraint: "Only straight lines, and every gap between the letters is the same width.",
    decisions: [
      { title: "Steep strokes, even weight", body: "Sloping strokes can easily look lighter than upright ones. I measured the roof strokes straight across, so the roof looks as heavy as the walls." },
      { title: "A green that comes from rain", body: "Old copper roofs turn this green after years of weather. The colour names come from the same place: Verdigris, Downpipe, Rainwater and New copper." },
      { title: "It tells you before the ceiling does", body: "The voice is short, friendly and a little early. The card through the door says: Your gutters are full. We noticed from the street." },
    ],
    reflection: "The next step is a website that asks when your roof was last checked, and a proper legal check of the name before any real use.",
    metric: { value: 10, label: "letters that build one house" },
    extraMetrics: [
      { value: 1, label: "gap width, used all the way through" },
      { value: 17, label: "seconds of film" },
    ],
    outcome: "A complete brand with a logo, a symbol, a voice, four real-world uses and a film.",
    closing: "Before Rain is a concept, not a real company. Photos are from Unsplash, by Baptiste Buisson, Mathias Reding, Haberdoedas and Fredrik B, and I added the brand to them.",
    hero: { kind: "site", src: "/projects/home/before-rain-wide.webp", width: 1880, height: 1116, alt: "A green van with the Before Rain logo on its side" },
    gallery: [
      { src: "/projects/before-rain/drawing.webp", width: 1440, height: 960, alt: "Outline drawing of the Before Rain logo with its points and guide lines", caption: "BEFORE is the roof. RAIN is the walls." },
      { src: "/projects/before-rain/shirt.webp", width: 1440, height: 960, alt: "A roofer seen from behind, with the Before Rain logo on a dark green shirt", caption: "The logo on the shirt.", half: true },
      { src: "/projects/before-rain/card.webp", width: 1440, height: 960, alt: "A green card hanging out of a letterbox: Your gutters are full", caption: "A card that arrives before the leak.", half: true },
      { src: "/projects/before-rain/film.webp", width: 1440, height: 810, alt: "The Before Rain film", caption: "The film, 17 seconds. Turn the sound on for the rain.", film: "/projects/before-rain/film.mp4" },
      { src: "/projects/before-rain/sign.webp", width: 1440, height: 960, alt: "A green Before Rain banner on scaffolding around a red house", caption: "A banner in the shape of what it is fixing." },
      { src: "/projects/before-rain/symbol.webp", width: 1440, height: 960, alt: "The Before Rain symbol, the letters B and R leaning together as a house, at several sizes", caption: "B and R make the same house for small places.", half: true },
      { src: "/projects/before-rain/colours.webp", width: 1440, height: 960, alt: "The four colours stacked as roofs: Verdigris, Downpipe, Rainwater and New copper", caption: "Four colours, named after the roof.", half: true },
    ],
    shots: [{ src: "/projects/before-rain/sign.webp", width: 1440, height: 960, caption: "The banner" }],
    shotsTitle: "",
    shotsIntro: "",
    process: {
      title: "Logo first, then everything else.",
      intro: "Nothing was coloured or mocked up until the logo was right.",
      steps: [
        { title: "Four logos", lead: "Drawn in black before I chose a colour or a font. I kept one.", text: "The one that stayed needs no explaining, because the word is already a house.", tags: ["Logo"] },
        { title: "The symbol", lead: "B and R lean together and make the same house in two letters.", text: "A second drawing with wider gaps keeps it clear at very small sizes. A first trademark picture search showed nothing close.", tags: ["Symbol", "Trademark search"] },
        { title: "Colour and type", lead: "Copper green, with Archivo set narrow and heavy for headlines.", text: "It has the naira sign and every Yoruba letter.", tags: ["Colour", "Type"] },
        { title: "Real things", lead: "A van, a roofer's shirt, a letterbox card and a scaffolding banner.", text: "Built on real photos, so the logo had to survive cloth, metal and weather.", tags: ["Mockups"] },
        { title: "The film", lead: "It rains, the letters go up one by one, and the rain has nowhere to go.", text: "You hear rain on the roof, then the same rain from inside, then one drop at a time.", tags: ["Motion", "Sound"] },
      ],
    },
    description: "A concept brand for roof care where the name is the house: BEFORE is the roof and RAIN is the walls. Logo, symbol, colours, voice, a van, shirt, letterbox card and banner, and a 17-second film.",
  },
  {
    slug: "butterside",
    client: "Butterside",
    industry: "Insurance · Brand, voice and film",
    title: "Butterside: insurance for days that land butter side down.",
    lede: "Butterside is a concept insurance brand that talks like a person. I designed the name, logo, colours, voice and a short film, all from one thing everybody knows about toast.",
    facts: [
      ["Client", "Butterside (concept brand)"],
      ["Role", "Naming, brand, copy and motion design"],
      ["Scope", "Logo, symbol, colours, type, voice, billboard, claim screen, booklet and plate, film"],
      ["Timeline", "December 2026"],
      ["Tools", "Claude Code, HTML canvas"],
      ["Status", "Finished as a concept"],
    ],
    brief: "People meet their insurance company on a bad day, and then they meet its language. I wanted a brand that sounds like a friend. It had to be light enough to remember and careful enough to trust.",
    did: "I made the B a slice of toast with a pat of butter on it. Its two round lobes are the shape bread makes when it rises over the tin, and every other letter gets the same soft corners. The toast carries the joke, so the words can stay plain and kind.",
    constraint: "It jokes about toast, never about your claim.",
    decisions: [
      { title: "Tipped over by 14 degrees", body: "Standing straight, the slice looked too close to a registered trademark. So I tipped it, like toast on its way over the edge. The butter stays level, and the symbol got better." },
      { title: "The joke stops at the claim", body: "The cracked phone says: It landed butter side down. The next line is serious. Tell us what happened in your own words, and we'll sort it." },
      { title: "Butter does most of the work", body: "Yellow fills almost everything, then crust brown and milk white. Jam red is there for one small thing at a time." },
    ],
    reflection: "The next step is the claim itself, designed from the first sentence to the payout, and a proper legal check of the name before any real use.",
    metric: { value: 14, label: "degrees, so the toast is always about to fall" },
    extraMetrics: [
      { value: 4, label: "logos drawn, one kept" },
      { value: 17, label: "seconds of film" },
    ],
    outcome: "A complete brand with a logo, a symbol, a voice, four real-world uses and a film.",
    closing: "Butterside is a concept. It is not a real company, and no insurance is for sale. Photos are from Unsplash, by Charlie Deets, Fotografia Lui Vlad, Marisela Leon and Jazmin Quaynor, and I added the brand to them.",
    hero: { kind: "site", src: "/projects/home/butterside-wide.webp", width: 1880, height: 1116, alt: "A yellow Butterside billboard: Some days land butter side down" },
    gallery: [
      { src: "/projects/butterside/fall.webp", width: 1440, height: 960, alt: "Drawing of a white slice of toast falling off a table on a brown background and landing butter side down", caption: "The whole idea in one picture." },
      { src: "/projects/butterside/phone.webp", width: 1440, height: 960, alt: "A cracked phone showing the Butterside claim screen: It landed butter side down", caption: "A claim starts with one sentence.", half: true },
      { src: "/projects/butterside/booklet.webp", width: 1440, height: 960, alt: "A hand holding a yellow booklet: Your home cover, in plain words", caption: "The policy booklet.", half: true },
      { src: "/projects/butterside/film.webp", width: 1440, height: 810, alt: "The Butterside film", caption: "The film, 17 seconds. Turn the sound on for the landing.", film: "/projects/butterside/film.mp4" },
      { src: "/projects/butterside/plate.webp", width: 1440, height: 960, alt: "Toast with butter on a plate that says This one landed butter side up", caption: "This one landed butter side up." },
      { src: "/projects/butterside/symbol.webp", width: 1440, height: 960, alt: "The Butterside symbol tipped 14 degrees, shown at several sizes", caption: "The toast tips. The butter stays level.", half: true },
      { src: "/projects/butterside/colours.webp", width: 1440, height: 960, alt: "The four colours cut in the shape of toast: Butter, Milk, Crust and Jam", caption: "Butter, milk, crust and a little jam.", half: true },
    ],
    shots: [{ src: "/projects/butterside/plate.webp", width: 1440, height: 960, caption: "The plate" }],
    shotsTitle: "",
    shotsIntro: "",
    process: {
      title: "One slice, followed all the way down.",
      intro: "Nothing was coloured or mocked up until the logo was right.",
      steps: [
        { title: "Four logos", lead: "Drawn in black before I chose a colour or a font. I kept one.", text: "In the one that stayed, the B is a slice of toast on its side.", tags: ["Logo"] },
        { title: "The symbol", lead: "A trademark picture search changed it.", text: "The upright slice was too close to an existing mark, so it tipped over by 14 degrees.", tags: ["Symbol", "Trademark search"] },
        { title: "Colour and type", lead: "Mostly butter, with Lexend, a typeface made to be easy to read.", text: "Insurance is full of hard words, so the letters do not add to the trouble.", tags: ["Colour", "Type"] },
        { title: "Real things", lead: "A billboard, a cracked phone, a booklet and a plate.", text: "Built on real photos, each with one plain sentence on it.", tags: ["Copy", "Mockups"] },
        { title: "The film", lead: "Toast slides off a table, and you already know how it lands.", text: "Then the butter spreads, lifts it back up, and it turns out to be the B.", tags: ["Motion", "Sound"] },
      ],
    },
    description: "A concept insurance brand built on one line, some days land butter side down. A toast-shaped B, a plain and friendly voice, a billboard, claim screen, booklet and plate, and a 17-second film.",
  },
  {
    slug: "oyevane",
    client: "Oyevane",
    industry: "Fashion · Brand, 3D, film and website",
    title: "Oyevane: a fashion house built on one turn.",
    lede: "Oyevane is a concept fashion house from Lagos that makes gowns the way a gele is tied. I designed the name, logo, first collection, packaging, a film and a live website, all from one movement.",
    facts: [
      ["Client", "Oyevane (concept brand)"],
      ["Role", "Naming, brand, 3D, motion and web design"],
      ["Scope", "Logo, colours, type, six-piece collection, label, box and bag, film, website"],
      ["Timeline", "December 2026"],
      ["Tools", "Claude Code, Blender, Astro, Cloudflare"],
      ["Status", "Website live as a concept"],
    ],
    brief: "A gele is one flat piece of cloth. Somebody turns it around your head and it stands up by itself. I wanted to see if a whole fashion house could come out of that move, and if it could hold its own next to the big names.",
    did: "I made everything turn around one point. The gown has forty-four straight pleats until the hem goes once round the body. The logo is eight pleats seen from above. In the film, those pleats open like a shutter onto each new picture. The name comes from oyè, the Yoruba word for a title.",
    constraint: "On the clothes, coral is only ever one button or one stitch.",
    decisions: [
      { title: "Unequal on purpose", body: "The first round logos were plain swirls that could have belonged to anybody. So each pleat became a fifth wider than the one before, from 22 degrees to 78. It starts tight, where the cloth is gathered, and opens out." },
      { title: "Names that measure", body: "Straight, Quarter Turn, Half Turn, Full Turn. How far the hem travels gives each piece its name, so you can guess the shape before you see it." },
      { title: "The first website was flat", body: "It was neat, white and a little dull. I threw it out and gave every piece its own room, with its own colour and light. The buying panel takes its colour from the room." },
    ],
    reflection: "EYEVAN, an eyewear brand, has a name close to this one, so a proper legal check comes before any real use. After that I would cut one gown in real cloth and see if it turns the way the 3D one does.",
    metric: { value: 44, label: "pleats and one turn in the gown" },
    extraMetrics: [
      { value: 37, label: "round logos drawn, one kept" },
      { value: 6, label: "pieces in the collection, each in its own room" },
    ],
    outcome: "A complete fashion house with a logo, a collection, packaging, a film and a live website.",
    closing: "Oyevane is a concept. It is not a real company, and nothing is for sale. The gowns, label and box are 3D. Photos are from Unsplash, by Ambruaz, Ben Iwara, Stefan Vibes, Patrick Robert Doyle, Michael Dolejš and Olga Kovalski. I added the brand to them and changed some of the clothes to cobalt. The website names the photographers of its other pictures.",
    site: "https://oyevane-website.samuel-cb7.workers.dev",
    hero: { kind: "site", src: "/projects/home/oyevane.webp", width: 1880, height: 1116, alt: "A woman in a blue patterned gele and a cobalt coat leaning out of a yellow Lagos bus, with the Oyevane wordmark across the picture" },
    gallery: [
      { src: "/projects/oyevane/mark.webp", width: 1440, height: 960, alt: "The Oyevane round logo in cobalt, with the angle of each of its eight pleats marked from 22 to 78 degrees", caption: "Eight pleats, each a fifth wider than the last." },
      { src: "/projects/oyevane/label.webp", width: 1440, height: 960, alt: "A woven Oyevane label on cobalt cloth, held by one coral stitch", caption: "The label, held by one coral stitch.", half: true },
      { src: "/projects/oyevane/box.webp", width: 1440, height: 960, alt: "A cobalt Oyevane box, half open, with the pleated gown inside", caption: "The box is white inside.", half: true },
      { src: "/projects/oyevane/film.webp", width: 1440, height: 810, alt: "The Oyevane film: blue pleats opening onto a woman beside a yellow bus", caption: "The film, 24 seconds. It is silent on purpose.", film: "/projects/oyevane/film.mp4" },
      { src: "/projects/oyevane/gowns.webp", width: 1440, height: 960, alt: "The same cobalt gown five times, from straight pleats to a full turn", caption: "The neckline stays still and the hem goes round." },
      { src: "/projects/oyevane/bag.webp", width: 1440, height: 960, alt: "A glossy cobalt Oyevane bag carried through a dark street", caption: "The bag.", half: true },
      { src: "/projects/oyevane/bus-stop.webp", width: 1440, height: 960, alt: "An Oyevane poster with the gown, lit up at a bus stop at night", caption: "One dress, one word.", half: true },
      { src: "/projects/oyevane/colours.webp", width: 1440, height: 960, alt: "The five colours as one ring of pleats: Cobalt, White, Harmattan, Ink and Coral", caption: "Harmattan is the dust haze over Lagos in December.", half: true },
      { src: "/projects/oyevane/sign.webp", width: 1440, height: 960, alt: "A square cobalt Oyevane sign on the front of a shop", caption: "The sign over the shop.", half: true },
      { src: "/projects/oyevane/site-house.webp", width: 1440, height: 900, alt: "The house page of the Oyevane website: Everything here starts flat, beside a woman in a dress of thick cobalt pleats", caption: "The house page opens on cloth twisted like rope." },
      { src: "/projects/oyevane/site-dress.webp", width: 1440, height: 960, alt: "The Quarter Turn dress in a yellow room on the website, with a black buying panel", caption: "Drag the dress and you walk around it.", half: true },
      { src: "/projects/oyevane/site-collection.webp", width: 1440, height: 960, alt: "The collection page of the website: From straight to a full turn", caption: "The collection starts with a person, then the clothes.", half: true },
    ],
    shots: [{ src: "/projects/oyevane/gowns.webp", width: 1440, height: 960, caption: "The gown" }],
    shotsTitle: "",
    shotsIntro: "",
    process: {
      title: "One movement, kept all the way through.",
      intro: "The logo came first, before any colour or cloth.",
      steps: [
        { title: "The name in letters", lead: "Three round letters, and the opening in each one is tilted.", text: "It turns thirty degrees further every time, so the word is already moving when you read it.", tags: ["Logo"] },
        { title: "The round logo", lead: "Thirty-seven tries. I kept number 35.", text: "I drew two more after it, to be sure. They were not better.", tags: ["Symbol"] },
        { title: "Colour and type", lead: "Mostly cobalt, with Ysabeau, which has every Yoruba letter and tone mark.", text: "Its strokes go from thick to thin, the way the logo does.", tags: ["Colour", "Type"] },
        { title: "The clothes", lead: "A gown, a label and a box in 3D, then five more pieces.", text: "The same pleats every time. The turn is what changes.", tags: ["3D", "Packaging"] },
        { title: "The film", lead: "The logo opens, and each pleat carries you to the next picture.", text: "The gown, Lagos, the label, the box, the bag, the street.", tags: ["Motion"] },
        { title: "The website", lead: "On the home page the pictures move like cloth, and every pleat turns over to show the next one.", text: "Built in Astro and live on Cloudflare.", tags: ["Astro", "WebGL", "Cloudflare"] },
      ],
    },
    description: "A concept fashion house from Lagos built on one turn: a logo of eight pleats, a six-piece 3D collection, a label, box and bag, a 24-second film and a live website where you can walk around the clothes.",
  },
];

export const getCaseStudy = (slug: string) => CASE_STUDY_DATA.find((c) => c.slug === slug);
