// Kevin's résumé: one source for /resume and the PDF (scripts/resume-pdf.mjs).
//
// Voice rules (it must not read as machine-written):
//   - Kevin's own words from the Dec 2026 interview wherever possible.
//   - No em dashes. No "leveraged", "spearheaded", "seamless", "robust",
//     "passionate", "cutting-edge", "drove", "empowered".
//   - Specific nouns over adjectives. Uneven bullet lengths are fine.
//
// `web: true` items show on the page only (the "Earlier work" toggle).
// The phone number is never in this file: the private PDF gets it from
// `node scripts/resume-pdf.mjs --phone ...` (it's a URL param on a local render).

export interface Bullet {
  text: string;
  /** Nested bullets, like the old VisualCV layout */
  sub?: string[];
}

export interface Block {
  /** Small bold subhead ("Buddy Manager", "Clients") */
  head?: string;
  /** Links the subhead on the web page */
  href?: string;
  /** A line under the subhead */
  lede?: string;
  paragraphs?: string[];
  bullets?: Bullet[];
}

export interface Role {
  title: string;
  dates: string;
  blocks: Block[];
}

export interface Job {
  company: string;
  /** Italic one-liner about the company */
  about?: string;
  /** Roles at this company, newest first; dates show on each role */
  roles: Role[];
  /** Page only (the "Earlier work" toggle) */
  web?: boolean;
}

export const RESUME = {
  name: "Kevin Power",
  headline: "Forward-Deployed Engineering & Agent Teams",
  location: "Richmond, VA",
  email: "kpow@kpow.com",
  site: "kpow.xyz",
  photo: "/images/kevin-power-headshot.jpg",
  pdf: "/kevin-power-resume.pdf",

  summary: [
    "I wrote code for 20 years. Once agents got good enough, I stopped. Now my agent teams do the typing on three products at Buddy, and I get more time with partners and the business side. I enjoy the people part: partner calls, live demos, working the booth.",
    "Before Buddy I was the jack of all trades at agencies, building for Walmart, Capital One, ESPN and a long list of others. At home I build robots, plane radars and game consoles with the same agents. Also, I am a donut connoisseur.",
  ],

  keySkills: [
    "Agent Team Management",
    "Partner Integrations",
    "Live Demos & Public Speaking",
    "Digital Product Strategy",
    "Technology Architecture & Design",
    "Documentation",
    "Hardware Prototyping",
  ],

  techSkills: [
    { label: "Agents", text: "Claude Code (Opus, Haiku), multi-agent teams, MCP servers" },
    { label: "Local models", text: "LM Studio, Qwen, Hermes (testing)" },
    { label: "Tools", text: "Slack, Jira, GitHub, Notion, HubSpot" },
    { label: "Web", text: "React, TypeScript, Node.js, Next.js, Postgres, MongoDB" },
    { label: "Hardware", text: "ESP32, LED matrices" },
    { label: "Also used", text: "Codex, Cursor, Replit" },
  ],

  interests: "Live Music, Travel, Ukuleles, Science Fiction, Comic Culture, Football (Soccer), Extreme Parenting, Donuts",

  jobs: [
    {
      company: "Buddy Technology",
      about: "Ship insurance fast. Buddy turns an insurer's product rules, pricing and workflows into data and deploys them anywhere partners sell.",
      roles: [
        {
          title: "Staff Engineer, Agentic Systems",
          dates: "June '25 - Current",
          blocks: [
            {
              paragraphs: [
                "When Buddy moved to agentic development, I took over the agent teams for all three of our products. I set the agents up in Claude Code, but day to day I work in a custom cockpit built for each product.",
              ],
            },
            {
              head: "Buddy Manager",
              lede: "Our partner portal. Policies, customers, the offer and product managers, every amendment type a product allows, and a living docs system I designed.",
              bullets: [
                { text: "Full agent team: dev, creative, orchestrators and a chief of staff. I worked with it on making better calls until I could graduate it to the top level of responsibility." },
                { text: "I work with the business side to define the ask, then review and approve what the agents ship." },
              ],
            },
            {
              head: "Buddy Service Desk",
              lede: "Our Jira portal for partner issues and feature requests. About a dozen hard tickets and 20+ easy ones a week.",
              bullets: [
                { text: "A cheap model triages each ticket and either answers it (usually with a docs link) or passes it to a better model." },
                { text: "I review them all and put an agent on each one. It works the ticket to close and drafts the replies. I approve, tweak and ship." },
                { text: "The agents have full access to Slack, Jira, GitHub, Notion and HubSpot, which is why the triage is so thorough." },
              ],
            },
            {
              head: "Product Onboarding (ION)",
              lede: "Bringing carrier products in and converting them to ION (Insurance Object Notation).",
              bullets: [
                { text: "10 converted with agents (7 done, 3 in flight). 20+ by hand before that." },
                { text: "The source docs come out of old insurance systems and they're all different, so for now it's me and one agent getting it done." },
                { text: "An agent team is cataloging the formats so we can automate this from state SERFF filings. More R&D than product right now." },
              ],
            },
          ],
        },
        {
          title: "Integration Engineering",
          dates: "Nov. '21 - June '25",
          blocks: [
            {
              bullets: [
                { text: "Ran every partner integration, from first contact (and helping close the deal) to launch and optimizing after." },
                { text: "Wrote the implementation plans and built proofs of concept and product designs for each partner." },
                { text: "Wrote and managed our product docs and the site they're published on." },
                { text: "Booth and demos at InsureTech Connect (Vegas) and InsurTech NY since 2022. I'm one of the first people Buddy puts at the booth." },
              ],
            },
          ],
        },
      ],
    },
    {
      company: "Risk Based Security",
      roles: [
        {
          title: "Product Manager, Director of Technology & Software Engineering",
          dates: "Oct. '20 - Nov. '21",
          blocks: [
            {
              bullets: [
                { text: "PM for two products: CyberRisk Analytics and The Platform (vulnerability management)." },
                { text: "Stepped up as Director of Technology while we transitioned to a new leader." },
                { text: "Ran the roadmap and sprints, and set up Selenium front-end testing." },
              ],
            },
          ],
        },
      ],
    },
    {
      company: "Sway - Creative Labs",
      roles: [
        {
          title: "Director of Web Development",
          dates: "Jan. '20 - July '20",
          blocks: [
            {
              bullets: [
                { text: "Managed a team on websites, display ads and content. Still coded, as a director who \"does.\"" },
              ],
            },
          ],
        },
      ],
    },
    {
      company: "Mobelux",
      roles: [
        {
          title: "Digital Strategy Lead [Technology]",
          dates: "Feb. '18 - Oct. '19",
          blocks: [
            {
              bullets: [
                { text: "Led technology and strategy for our biggest clients." },
                { text: "My team designed and built Neighborhood Goods' entire tech stack: a custom GraphQL Shopify API/CMS, Bluetooth micro-location for in-store delivery, digital signage, two native apps and the e-commerce site." },
              ],
            },
            { head: "Clients", paragraphs: ["Walmart, Neighborhood Goods, Colonial Williamsburg, Capital One, Dominion Power"] },
          ],
        },
      ],
    },
    {
      company: "S2",
      roles: [
        {
          title: "Technology Director",
          dates: "Nov. '14 - Feb. '18",
          blocks: [
            {
              bullets: [
                { text: "Ran technology for the Walmart Smart Network (in-store screens) when it moved from video to a browser-based player." },
                { text: "Scaled dynamic campaigns to 20,000 in-store screens and grew digital menu boards from 0 to 2,500." },
                { text: "Built our trade show booth (the actual booth) and the demos in it, then worked the floor. Presented at DSE 2017." },
              ],
            },
          ],
        },
      ],
    },
  ] as Job[],

  /** One line on the PDF; the full text below is page-only */
  earlier:
    "The Martin Agency in NYC and Richmond ('98 - '14), from production artist to Associate Director of Development, on ESPN, GEICO, Walmart, Coca-Cola, UPS, NASCAR and lots more. Co-founded FatFree Studio in NYC ('06 - '07). Production manager at 64 Magazine ('00 - '01).",

  earlierJobs: [
    {
      company: "The Martin Agency",
      about: "A full-service agency in Richmond, VA, with offices in NYC.",
      web: true,
      roles: [
        {
          title: "Associate Director of Development, Technology Lead, Front-End Developer, Senior Multimedia Developer, Production Artist",
          dates: "Nov. '98 - Dec. '14",
          blocks: [
            {
              paragraphs: [
                "I worked in the NYC (6 years) and Richmond (8 years) offices, on world-class clients, next to some of the best in the business.",
              ],
              bullets: [
                { text: "Led development teams on site redesigns, responsive mobile sites, social and online campaigns, and just about every digital program." },
                { text: "Built responsive sites, internal tools, landing pages and banner ads in HTML/CSS/JS." },
                { text: "Front-end workflows and automated deployments, light DevOps." },
                { text: "Video production, compression and graphics production." },
                { text: "Built proofs of concept and presented them to internal teams." },
                { text: "Got a \"cobblestone\" award for creative excellence." },
              ],
            },
            {
              head: "Clients",
              paragraphs: [
                "Benjamin Moore, American Cancer Society, ESPN, Colonial Williamsburg, Norwegian Cruise Line, Pizza Hut, JFK Library, PING, Walmart, Morgan Stanley, BFGoodrich Tires, Tylenol, Cool Whip, TV Land, GEICO, Quiznos, NASCAR, Spike TV, Olympus, UPS, Coca-Cola, Seiko, Hanes, Gerber, Network Solutions, CareerBuilder, GlaxoSmithKline, and others",
              ],
            },
          ],
        },
      ],
    },
    {
      company: "FatFree Studio",
      about: "An independent digital agency in NYC.",
      web: true,
      roles: [
        {
          title: "Co-Founder, Technology Director",
          dates: "Aug. '06 - Nov. '07",
          blocks: [
            {
              paragraphs: [
                "When The Martin Agency moved digital back to Richmond, a few of us stayed and started FatFree. That first year we kept very busy with sites, online advertising and web games for Roche Diagnostics, Unilever, Discover, Shockwave.com and others.",
              ],
            },
          ],
        },
      ],
    },
    {
      company: "64 Magazine",
      about: "A regional arts publication in Richmond, VA.",
      web: true,
      roles: [
        {
          title: "Production Manager",
          dates: "Jan. '00 - Jan. '01",
          blocks: [
            {
              paragraphs: [
                "Ran print and design scheduling, freelancers, photography, scanning, retouching, typesetting, ads and press checks. My favorite win: I reworked the whole production process and cut the prepress budget by two-thirds.",
              ],
            },
          ],
        },
      ],
    },
  ] as Job[],

  /** Side projects. `href` links on the web page only. */
  projects: [
    {
      name: "kpow.xyz",
      href: "/",
      text: "My personal site, and my jump start on the singularity. When we get there I'll have a good data source: my music history, Phish shows and fantasy games, books, concert clips and a build log.",
    },
    {
      name: "The hardware line",
      href: "/builds",
      text: "vizBot (a talking robot), tinyradar (a desk radar that shows the planes overhead), tinyfun 1.0 and 2.0 (handheld game consoles) and vizSpot (an LED board that shows what's playing on Spotify). 61 built for friends and family.",
    },
    {
      name: "MCP servers",
      text: "kpow-mcp and spotify-mcp give my agents my music, books and site data.",
    },
    {
      name: "showz namer",
      href: "/shows",
      text: "A Mac app that pulls concert clips off my iPhone, names them and publishes them to the site's /shows page.",
    },
  ] as { name: string; href?: string; text: string }[],

  projectsNote: "All built with agents, none of it hand-coded.",

  /** PDF: the short line. Page: the full list under "Earlier work". */
  conferencesShort:
    "InsureTech Connect, Las Vegas ('22 - '26, booth & demos) · InsurTech NY ('22 - '26) · DSE '17 (presenter) · FITC '17 (emcee) · SXSW, WWDC, Adobe MAX and more",

  conferences: [
    ["InsureTech Connect", "Las Vegas 2022 - 2026 [booth & demos]"],
    ["InsurTech NY", "New York City 2022 - 2026"],
    ["Money 20/20", "Las Vegas 2022"],
    ["Shopify Unite", "Toronto 2019"],
    ["FITC", "Toronto 2018 • Toronto AR/VR 2017 [Emcee] • Toronto 2016 • Amsterdam 2009"],
    ["DSE", "Las Vegas 2017 [Presenter] • 2016 • 2015"],
    ["Shop.org", "Los Angeles 2018"],
    ["NRF", "New York City 2017"],
    ["DSrupted", "Toronto 2016"],
    ["UXIM", "Denver 2014"],
    ["O'Reilly Fluent", "San Francisco 2013"],
    ["SXSW", "Austin 2012 • 2011 • 2006"],
    ["WWDC", "San Francisco 2010"],
    ["Adobe Max", "Los Angeles 2009 • Los Angeles 2008 • Las Vegas 2007"],
    ["Flash Forward", "Boston 2007 • New York City 2004 • New York City 2002 • Amsterdam 2001 • San Francisco 2001"],
    ["Meet the Makers", "New York City 2002"],
  ] as [string, string][],
};
