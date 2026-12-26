const userData = {
  githubUsername: "slitheringblob",
  name: "Jaydeep Ganatra",
  designation: "Senior Software Engineer",
  roleSummary: "Applied ML, agents, and product engineering.",
  avatarUrl: "/avatar.jpg",
  email: "work@jaydeepganatra.dev",
  phone: "+91 9408657603",
  address: "Surat, Gujarat, India",
  resumeUrl: "/JaydeepGanatraResume.pdf",
  hero: {
    title: "I build applied machine learning systems, agents, and product software.",
    intro:
      "My work sits at the intersection of model-driven systems and product delivery: retrieval, backend services, cloud infrastructure, and usable interfaces.",
    currentRole: "Senior Software Engineer / Design Principal at thinkbridge",
    currentRoleUrl: "https://thinkbridge.com/",
    currentSummary:
      "Building and using an internal no-code platform that turns concrete requirements into full-fledged systems solving business problems for small and medium businesses at low cost.",
    stats: [
      {
        label: "Focus",
        value: "Applied ML and agents",
      },
      {
        label: "Works with",
        value: "Python, AWS, GCP, Azure",
      },
      {
        label: "Based in",
        value: "Surat, India",
      },
    ],
  },
  featuredProject: {
    title: "Nosk",
    link: "https://github.com/slitheringblob/nosk",
    liveUrl: "https://nosk.jaydeepganatra.dev",
    image: { src: "/projects/nosk.webp", width: 1920, height: 1200, alt: "Nosk showing a note with its properties, a callout and a task list" },
    phoneImage: { src: "/projects/nosk-phone.webp", width: 640, height: 1280, alt: "The same note open in Nosk on a phone" },
    year: "2026",
    summary:
      "Opens your Obsidian vault in any browser, straight from its GitHub repo. There's no server and no sync subscription, and your notes stay plain markdown in a repo you own.",
    details: [
      "Edits save on your device instantly and get committed to GitHub a few seconds later.",
      "If Obsidian changed the same note in the meantime, both edits are merged.",
      "After the first load it works offline and syncs when you're back.",
    ],
    stack: "JavaScript, IndexedDB, GitHub API. No build step.",
  },
  projects: [
    {
      title: "Freeder",
      link: "https://github.com/slitheringblob/freeder",
      image: { src: "/projects/freeder.webp", width: 1440, height: 900, alt: "Freeder's inbox with a Python release post open in the reader pane" },
      year: "2026",
      summary:
        "An RSS reader that works like an inbox: stories grouped by day on the left, the one you're reading on the right. Your feeds live in a JSON file, so there's no account and no database.",
      stack: "Python, FastAPI, plain HTML",
    },
    {
      title: "ezRAG",
      link: "https://github.com/slitheringblob/ezrag",
      image: { src: "/projects/ezrag.webp", width: 1440, height: 900, alt: "ezRAG answering a question with the closest passages from a folder of notes" },
      year: "2025",
      summary:
        "Drop markdown files in a folder, ask a question, and get back the passages that match best, with scores. It stops at retrieval: you see the sources, not a generated answer.",
      stack: "Python, Streamlit, ChromaDB, Sentence Transformers",
    },
  ],
  smallProjects: [
    {
      title: "tache",
      link: "https://github.com/slitheringblob/tache",
      year: "2023",
      summary: "Todo list where a state machine controls each task",
      stack: "Elixir, Phoenix LiveView",
    },
    {
      title: "identicon",
      link: "https://github.com/slitheringblob/identicon",
      year: "2023",
      summary: "GitHub-style avatars generated from any text",
      stack: "Elixir",
    },
    {
      title: "reactcalc",
      link: "https://github.com/slitheringblob/reactcalc",
      year: "2021",
      summary: "Calculator with a few scientific functions",
      stack: "React",
    },
  ],
  stack: [
    "Python",
    "Elixir",
    "React",
    "Phoenix",
    "Next.js",
    "AWS",
    "Docker",
    "PostgreSQL",
    "MongoDB",
    "Git",
  ],
  experience: [
    {
      company: "thinkbridge",
      companyLink: "https://thinkbridge.com",
      period: "Aug 2021 – now",
      roles: ["Associate Software Engineer", "Software Engineer", "Senior Software Engineer"],
      work: [
        {
          title: "Internal no-code platform",
          year: "now",
          desc: "Building and using a platform that turns concrete requirements into working systems for small and medium businesses.",
        },
        {
          title: "AI interview pathways",
          year: "2025",
          desc: "Voice agents that interview job candidates for a global recruitment company. I built the core system that generates each interview's pathway and ran it through to production.",
          result: "Went from fully human-led to 80% AI-assisted, with 40% less manual work for recruiters.",
          stack: "Python, FastAPI, LangGraph, Amazon Bedrock",
        },
        {
          title: "Code search for legacy systems",
          year: "2024",
          desc: "A retrieval engine for modernising old Pascal and COBOL codebases, built as a Machine Learning Fellow. It combines vector search with syntax-tree analysis, using embedding models I fine-tuned for those languages.",
          stack: "Python, Milvus, Azure AI Foundry",
        },
        {
          title: "Karmic, a prepaid-card platform",
          year: "2022 – 2023",
          desc: "Transaction and reporting features for business card management. I started on full-stack features and data ingestion, then led a team of two.",
          result: "Moved reporting from Redshift to ClickHouse, which made queries 5x faster.",
          stack: "Python, Elixir, PySpark, ClickHouse, AWS",
        },
      ],
    },
    {
      company: "HDFC Bank",
      companyLink: "https://www.hdfcbank.com/",
      period: "Jun 2019 – Aug 2021",
      roles: ["Engineering Trainee", "Deputy Manager"],
      work: [
        {
          title: "Vendor payments portal",
          desc: "Designed and built the bank-wide portal for paying vendors and tracking those payments.",
          result: "Automated its releases, which cut deployment time by 30%.",
          stack: "Python, Flask, MySQL, Ansible",
        },
        {
          title: "Test automation",
          desc: "Led three automation projects for user acceptance testing across the bank.",
        },
      ],
    },
  ],
  earlier: [
    { year: "2019", text: "B.E. in Computer Science, NMIMS Mumbai" },
    { year: "2017", text: "Internship at OMIFCO, Oman: automated database backups" },
  ],
  socialLinks: {
    instagram: "https://instagram.com/jaydeep.11",
    twitter: "https://twitter.com/jaydeepganatra",
    linkedin: "https://www.linkedin.com/in/jaydeep-ganatra/",
    github: "https://github.com/slitheringblob",
  },
};

export default userData;
