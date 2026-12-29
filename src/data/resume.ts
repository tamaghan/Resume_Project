export type LinkKind = "link" | "github" | "pdf" | "video" | "timetravel";

export interface ResumeLink {
  label: string;
  href: string;
  kind: LinkKind;
}

export interface Stamp {
  name: string;
  shape: "circle" | "dashed" | "scallop" | "rect" | "oval" | "octagon";
}

export interface Experience {
  role: string;
  company: string;
  dates: string;
  emoji: string;
  // Header colours of its boarding pass, left to right.
  // The second is also the ticket's accent and colours text, so keep it deep.
  livery: [string, string, string];
  stamp: Stamp;
  note: { label: string; value: string };
  points: string[];
  links: ResumeLink[];
}

export interface Photo {
  // Has a smaller copy beside it, ending in -sm.
  src: string;
  width: number;
  alt: string;
  // Handwritten on a print, or the address of a browser window.
  caption: string;
  shape: "wide" | "tall" | "window";
  // The highlight it is stuck to on small screens. Without one it goes beside the school's name.
  goesWith?: string;
}

export interface Project {
  name: string;
  // Colours of its artwork, dark to bright; the middle one is also its accent.
  palette: [string, string, string];
  // Laid over the artwork, separately or together.
  headline?: string;
  // Swaps the abstract artwork for the endless zoom into this very site.
  endless?: boolean;
  photos?: Photo[];
  context?: string;
  dates: string;
  tagline?: string;
  points: string[];
  utilized: string[];
  links: ResumeLink[];
}

export interface Highlight {
  emoji: string;
  label: string;
  detail?: string;
  quip: string;
  date?: string;
}

export interface School {
  name: [string, string];
  degree: string;
  dates: string;
  logo: string;
  honors: Highlight[];
  organizations: Highlight[];
  lane?: Highlight[];
  photos?: Photo[];
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
  logo: string;
  href: string;
  quip: string;
  // How it would be graded if it were a trading card.
  rarity: "Legendary" | "Epic" | "Rare" | "Starter";
  accent: string;
}

export const NAV_LINKS = [
  { id: "about", label: "About" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "certifications", label: "Certifications" },
  { id: "contact", label: "Contact" },
] as const;

export const CONTACT = {
  email: "tamaghanm@gmail.com",
  location: "Manhattan, NY 10001",
  resume: "/documents/res.pdf",
  linkedin: "https://www.linkedin.com/in/tamaghan/",
};

export const CAT: { name: string; born: { year: number; month: number; day: number }; photos: Photo[] } = {
  name: "Jax",
  born: { year: 2021, month: 6, day: 16 },
  photos: [
    { src: "/images/jax/now.webp", width: 768, alt: "Jax, now grown up, lounging in his bed by a window at night", caption: "now", shape: "tall" },
    { src: "/images/jax/embroidery.webp", width: 768, alt: "Jax sniffing an embroidery hoop with his face and name stitched on it", caption: "official merch", shape: "tall" },
    { src: "/images/jax/kitten.webp", width: 525, alt: "Jax as a tiny gray tabby kitten, sitting on a carpet with his tail around his paws", caption: "then", shape: "tall" },
  ],
};

export const SCHOOLS: School[] = [
  {
    name: ["University at Buffalo,", "The State University of New York"],
    degree: "Bachelor of Science, Computer Science",
    dates: "August 2017 – June 2021",
    logo: "/images/UB-logo.webp",
    honors: [
      {
        emoji: "💸",
        label: "International Student Scholarship",
        quip: "Came for the scholarship, stayed because the car was snowed in.",
        date: "Aug 2017",
      },
      {
        emoji: "🥇",
        label: "UBHacking 2019",
        detail: "1st Place",
        quip: "Powered by caffeine and commit messages we don't talk about.",
        date: "Nov 2019",
      },
      {
        emoji: "🥈",
        label: "CSE Demo Day Fall 2020",
        detail: "2nd Place",
        quip: "It worked during the live demo. That's the real award.",
        date: "Dec 2020",
      },
      {
        emoji: "🪩",
        label: "International Fiesta 2017",
        detail: "Winner",
        quip: "Proof that I do, occasionally, leave the keyboard.",
        date: "Mar 2018",
      },
    ],
    organizations: [
      {
        emoji: "🚀",
        label: "AIAA",
        detail: "Vice President",
        quip: "American Institute of Aeronautics and Astronautics. So yes, it is rocket science.",
        date: "Aug 2019",
      },
      {
        emoji: "🪔",
        label: "ISA",
        detail: "International Fiesta 2018 Winner",
        quip: "Indian Student Association. Here for the culture. And the samosas.",
        date: "Jan 2018",
      },
    ],
    photos: [
      {
        src: "/images/education/graduation.webp",
        width: 600,
        alt: "Tamaghan in a blue graduation gown and cap with a white and orange stole",
        caption: "Class of 2021",
        shape: "tall",
      },
      {
        src: "/images/projects/visionassist/podium.webp",
        width: 720,
        alt: "Four people standing in front of a screen that reads First Place",
        caption: "UBHacking 2019, 1st place",
        shape: "wide",
        goesWith: "UBHacking 2019",
      },
      {
        src: "/images/education/fiesta.webp",
        width: 965,
        alt: "The Indian Student Association celebrating first place at International Fiesta with the trophy and the Indian flag",
        caption: "ISA, 1st at Int'l Fiesta",
        shape: "wide",
        goesWith: "International Fiesta 2017",
      },
      {
        src: "/images/projects/amsar/team.webp",
        width: 960,
        alt: "The team around a bison statue painted with Micro-g NExT and the NASA logo",
        caption: "AIAA, the whole crew",
        shape: "wide",
        goesWith: "AIAA",
      },
    ],
  },
  {
    name: ["British Public School,", "Chandigarh"],
    degree: "Non Medical Engineering",
    dates: "May 2014 – May 2017",
    logo: "/images/British-School-logo.webp",
    lane: [
      {
        emoji: "🛠️",
        label: "Chose the Non-Medical lane",
        quip: "Engineering over medicine. The frogs were relieved.",
      },
    ],
    honors: [],
    organizations: [],
    photos: [
      {
        src: "/images/education/school.webp",
        width: 660,
        alt: "Tamaghan in a dark suit and red bow tie in front of a wall of red flowers",
        caption: "Class of 2017",
        shape: "tall",
        goesWith: "Chose the Non-Medical lane",
      },
    ],
  },
];

export const EXPERIENCES: Experience[] = [
  {
    role: "Software Engineer",
    company: "Goldman Sachs",
    dates: "February 2022 – Present",
    emoji: "💼",
    livery: ["#1238d8", "#2f6bff", "#22b8ff"],
    stamp: { name: "Goldman Sachs", shape: "circle" },
    note: { label: "Class", value: "Business. Literally." },
    points: [
      "Deliver scalable and resilient UI in Marquee Execution Team, implementing responsive UI while working in a client focused and agile environment.",
      "Building responsive web and desktop applications by utilizing React, Typescript with front end build tools and testing libraries including Webpack, Rush, Jest & Enzyme.",
    ],
    links: [{ label: "Marquee", href: "https://marquee.gs.com/welcome/", kind: "link" }],
  },
  {
    role: "Software Web Developer",
    company: "Range Marketing",
    dates: "October 2021 – January 2022",
    emoji: "🛠️",
    livery: ["#b3106e", "#d42a7c", "#ff6a4d"],
    stamp: { name: "Range Marketing", shape: "rect" },
    note: { label: "Seat", value: "Front-end and back-end" },
    points: [
      "Design, implement and manage websites using WordPress. Create Plug-ins & themes using PHP & JavaScript.",
      "Manage front-end and back-end website development, troubleshoot and resolve website problems for clients and co-workers.",
    ],
    links: [{ label: "Website", href: "https://rangemarketing.com/", kind: "link" }],
  },
  {
    role: "Vice President",
    company: "University At Buffalo - AIAA Student Chapter",
    dates: "May 2020 – June 2021",
    emoji: "🚀",
    livery: ["#0a4fb0", "#0c7cab", "#19d3e6"],
    stamp: { name: "AIAA UB Chapter", shape: "scallop" },
    note: { label: "Seat", value: "Co-pilot" },
    points: [
      "Raised engagement by 10% with a club website and an events and meetings dashboard, using Google Sheets as its database.",
      "Led weekly meetings in the president’s absence, attended AIAA conferences, recruited new students and organized events and volunteering.",
    ],
    links: [
      {
        label: "Organization",
        href: "https://buffalo.campuslabs.com/engage/organization/aiaa",
        kind: "link",
      },
      { label: "Website", href: "https://ubaiaa.github.io", kind: "link" },
    ],
  },
  {
    role: "Teaching Assistant",
    company: "University at Buffalo",
    dates: "December 2020 – May 2021",
    emoji: "🧑‍🏫",
    livery: ["#066a6a", "#0a8085", "#1fd6a5"],
    stamp: { name: "University at Buffalo", shape: "oval" },
    note: { label: "Baggage", value: "Everyone else's bugs" },
    points: [
      "Helped the Associate Professor deliver CSE 312, Web Applications.",
      "Held weekly office hours on programming theory and graded assignments and project submissions.",
    ],
    links: [
      {
        label: "Class",
        href: "https://catalog.buffalo.edu/courses/?abbr=CSE&num=312",
        kind: "link",
      },
    ],
  },
  {
    role: "Coding Coach Intern",
    company: "The Coder School",
    dates: "October 2020 – December 2020",
    emoji: "👾",
    livery: ["#c2300a", "#cf4f0c", "#ffb02e"],
    stamp: { name: "The Coder School", shape: "octagon" },
    note: { label: "Meal", value: "Python, with a side of Scratch" },
    points: [
      "Taught students of all ages and backgrounds to code, one to one and in small groups, online and in person.",
      "Covered everything from block-based visual coding to Python, C++ and web development, and inspired young people to pursue STEM.",
    ],
    links: [
      {
        label: "Link",
        href: "https://www.thecoderschool.com/locations/buffalo/",
        kind: "link",
      },
      { label: "Scratch", href: "https://scratch.mit.edu/users/tamaghan/", kind: "link" },
    ],
  },
  {
    role: "IT Student Assistant",
    company: "University At Buffalo, Campus Living IT",
    dates: "October 2018 – September 2020",
    emoji: "🔌",
    livery: ["#0d7038", "#15804a", "#7fd43a"],
    stamp: { name: "Campus Living IT", shape: "dashed" },
    note: { label: "Announcement", value: "Have you tried turning it off and on?" },
    points: [
      "Supported the software and hardware that 250+ professionals and 8,000 students rely on, from troubleshooting to setting up workstations.",
      "Installed and maintained desktop OS and software images, and improved the ticketing system by bringing in Lansweeper.",
    ],
    links: [
      {
        label: "Link",
        href: "http://www.buffalo.edu/ubit/get-help/get-help-from-your-department/urh.html",
        kind: "link",
      },
    ],
  },
];

export const PROJECTS: Project[] = [
  {
    name: "AMSAR",
    palette: ["#0a2a8f", "#1452ff", "#00c8e8"],
    photos: [
      {
        src: "/images/projects/amsar/team.webp",
        width: 960,
        alt: "The team around a bison statue painted with Micro-g NExT and the NASA logo",
        caption: "The whole crew",
        shape: "wide",
      },
      {
        src: "/images/projects/amsar/gold-hull.webp",
        width: 720,
        alt: "The boat from above, wrapped in gold and silver foil with a University at Buffalo sticker",
        caption: "2020 covid baby",
        shape: "tall",
      },
      {
        src: "/images/projects/amsar/pool-test.webp",
        width: 480,
        alt: "The boat on the water in a deep test pool, held from the edge while a diver waits nearby",
        caption: "Testing in NASA NBL fr fr",
        shape: "wide",
      },
      {
        src: "/images/projects/amsar/late-night.webp",
        width: 720,
        alt: "Two people wiring the open hull at a desk at night",
        caption: "Late-night wiring",
        shape: "tall",
      },
      {
        src: "/images/projects/amsar/electronics.webp",
        width: 887,
        alt: "The white boat with its hatch open, showing the wiring and circuit boards inside",
        caption: "2021 AMSAR",
        shape: "wide",
      },
    ],
    context: "Micro-g NASA",
    dates: "Oct 2019 – June 2021",
    tagline:
      "Autonomous Maritime Search and Rescue. Team acceptance to NASA's 2020 and 2021 Micro-g NExT Design Competition",
    points: [
      "Proposed a solution to the SAVER Challenge, accepted to test at NASA's Neutral Buoyancy Laboratory at the Johnson Space Center in June 2021.",
      "Built an autonomous boat capable of assisting astronauts in distress within a maritime environment, through location and delivery of crew survival aids.",
      "Achieved autonomous driving capabilities by using Ultrasonic sensors for collision avoidance, open source library: TensorFlow for object detection and software defined radios (SDR) for direction finding.",
    ],
    utilized: [
      "Python", "C++", "Shell", "Multi-Threading", "OpenCV", "Linux", "TensorFlow", "Raspberry pi",
    ],
    links: [
      {
        label: "UB Link",
        href: "http://engineering.buffalo.edu/home/news/seas.host.html/content/shared/engineering/home/articles/news-articles/2020/ub-team-designs-autonomous-vehicle-for-nasa-s-micro-g-next-competition.detail.html",
        kind: "link",
      },
      {
        label: "NASA Link",
        href: "https://microgravityuniversity.jsc.nasa.gov/about-micro-g-next.cfm",
        kind: "link",
      },
      {
        label: "GitHub",
        href: "https://github.com/vtattyba/University-at-Buffalo-Micro-g-NExT-Team-",
        kind: "github",
      },
      { label: "Report", href: "/documents/2021%20AMSAR%20Proposal.pdf", kind: "pdf" },
    ],
  },
  {
    name: "VisionAssist",
    palette: ["#3a0a6e", "#8f2bee", "#e38bff"],
    photos: [
      {
        src: "/images/projects/visionassist/podium.webp",
        width: 720,
        alt: "Four people standing in front of a screen that reads First Place",
        caption: "First place",
        shape: "wide",
      },
      {
        src: "/images/projects/visionassist/winner-badge.webp",
        width: 630,
        alt: "A gear-shaped gold badge that reads Hackathon Winner, MLH",
        caption: "Shiny proof",
        shape: "tall",
      },
      {
        src: "/images/projects/visionassist/prototype.webp",
        width: 720,
        alt: "A Raspberry Pi, camera, breadboard and buzzer taped to a sheet of cardboard",
        caption: "Mostly tape",
        shape: "tall",
      },
      {
        src: "/images/projects/visionassist/hackathon-table.webp",
        width: 630,
        alt: "A hackathon table with a laptop, an Arduino, snacks, energy drinks and a UB Hacking towel",
        caption: "Hackathon fuel",
        shape: "tall",
      },
    ],
    context: "UBHacking 2019",
    dates: "Nov 2019",
    tagline: "UBHacking 2019 1st Place",
    points: [
      "Designed a User Interface to help people struggling with blindness navigate through their environment.",
      "This project utilizes tools like Raspberry pi and ultrasonic sensor with software implementation of TensorFlow and Computer Vision to process camera footage in real-time identifying objects in a user's path. This UI provides haptic feedback through a buzzer to notify if the object is in their path, and which path to take next to avoid a collision.",
    ],
    utilized: ["OpenCV", "Python", "TensorFlow", "Raspberry pi"],
    links: [
      { label: "GitHub", href: "https://github.com/vtattyba/VisionAssist-", kind: "github" },
      { label: "Devpost", href: "https://devpost.com/software/vision_assist", kind: "link" },
    ],
  },
  {
    name: "Tamaghan.com",
    palette: ["#1230c9", "#d61a86", "#ff7a0d"],
    headline: "You are here. And\u00a0here. And\u00a0here.",
    endless: true,
    dates: "Dec 2019",
    points: [
      "Designed a personal website to display continually updated information about my skills and experiences. The project was developed with the knowledge of CSS/HTML.",
      "The original dates back to 2019, before the age of AI. Yes, people typed their own code.",
    ],
    utilized: ["HTML", "CSS", "JavaScript", "Git", "Skrollr", "Bootstrap"],
    links: [
      { label: "GitHub", href: "https://github.com/tamaghan/Resume_Project", kind: "github" },
      { label: "Timetravel to v1", href: "/v1/index.html", kind: "timetravel" },
    ],
  },
  {
    name: "AIAA Website",
    palette: ["#064d3a", "#0f8f5f", "#9be04a"],
    headline: "The database is a spreadsheet.",
    photos: [
      {
        src: "/images/projects/aiaa/home.webp",
        width: 1100,
        alt: "The AIAA home page: large yellow letters over a starry sky with a satellite and a space shuttle",
        caption: "ubaiaa.github.io",
        shape: "window",
      },
      {
        src: "/images/projects/aiaa/calendar.webp",
        width: 1100,
        alt: "The AIAA calendar page, with a purple menu bar above a month view of events",
        caption: "ubaiaa.github.io/Dashboard.html",
        shape: "window",
      },
    ],
    context: "Club",
    dates: "Jun 2020",
    points: [
      "Designed a website for the club to display achievements and projects with a dashboard that uses google sheets as the database.",
    ],
    utilized: ["HTML", "CSS", "JavaScript", "Google Sheets", "Git"],
    links: [
      { label: "Link", href: "https://ubaiaa.github.io", kind: "link" },
      { label: "GitHub", href: "https://github.com/UBAIAA/UBAIAA.github.io", kind: "github" },
    ],
  },
];

// Projects without much to show: compact cards under the big ones.
export const HONORABLE_MENTIONS: Project[] = [
  {
    name: "Stethline",
    palette: ["#8f0f4f", "#e0267f", "#ff7a6b"],
    headline: "A heartbeat, over a video call.",
    context: "CSE 453",
    dates: "Feb 2021 – May 2021",
    points: [
      "Designed a remote stethoscope aims to provide patients and doctors an easy way to monitor health condition while having a conference with telemedicine. The website provides info and serves as an audio connection gateway to use Stethline.",
      "This project was an idea originated by Dr Robert Gatewood in conjunction with Dr. Kris Schindler as a semester-long CSE 453 project.",
    ],
    utilized: ["Python", "PHP", "CSS", "HTML", "Cheshire", "Javascript", "Bootstrap"],
    links: [
      { label: "Report", href: "/documents/Stethline%20Design%20Guide.pdf", kind: "pdf" },
    ],
  },
  {
    name: "SnowBot",
    palette: ["#0b4a80", "#1f8fd6", "#a5e6ff"],
    headline: "$2,000 raised to fight snow.",
    context: "Intramural Project",
    dates: "Jan 2020 – Dec 2020",
    points: [
      "Worked with 12 computer, software, and electrical engineers to create an autonomous robotic system using a Raspberry Pi microprocessor to remove snow in residential areas sponsored by UB Sustainable Manufacturing and Advanced Robotic Technologies (SMART) COE.",
      "Defined system requirements (functional, environmental, user), and worked with radars for preliminary testing on a raspberry pi (Python, OpenCV, Matplotlib).",
      "Presented work to 3 interested stakeholders, drafted a 30-page technical document detailing current progress, deliverables, and future testing plans, acquired $2000 for funding.",
    ],
    utilized: ["Python", "Raspberry pi", "Radars", "Open CV", "TensorFlow", "Zenhub", "Github"],
    links: [
      {
        label: "ELP Link",
        href: "http://engineering.buffalo.edu/home/academics/beyond/elp.html",
        kind: "link",
      },
      { label: "SMART Link", href: "https://www.buffalo.edu/smart.html", kind: "link" },
      { label: "Report", href: "/documents/Spring%202020%20Documentation.pdf", kind: "pdf" },
    ],
  },
  {
    name: "Facegram",
    palette: ["#b32a06", "#f0580c", "#ffc23d"],
    headline: "A social network, chat included.",
    context: "CSE 312",
    dates: "May 2020",
    points: [
      "Designed a social media website for a full-stack web application course project with a chat app. Utilized HTML, CSS, Docker and Django.",
    ],
    utilized: ["HTML", "CSS", "JavaScript", "AJAX", "Docker", "Django", "Python", "Misaka", "Git"],
    links: [{ label: "GitHub", href: "https://github.com/vtattyba/SM_CSE312", kind: "github" }],
  },
];

export const CERTIFICATIONS: Certification[] = [
  {
    name: "Bachelor of Science",
    issuer: "University at Buffalo",
    date: "Issued Jun 2021",
    logo: "/images/ub.png",
    href: "https://registrar.buffalo.edu/diploma/credential-validation.php",
    quip: "Four years, one Buffalo winter at a time.",
    rarity: "Legendary",
    accent: "#1452ff",
  },
  {
    name: "Bash Scripting and Shell Programming",
    issuer: "Udemy",
    date: "Issued Jul 2020",
    logo: "/images/udemy.jpg",
    href: "https://www.udemy.com/certificate/UC-a9767b69-9430-4090-bf9f-2e5a11c8408e/",
    quip: "I can now delete everything, but with confidence.",
    rarity: "Rare",
    accent: "#8a3dff",
  },
  {
    name: "Back End | Full Stack Web Development in Node.js",
    issuer: "Coding Ninjas",
    date: "Issued Jan 2020",
    logo: "/images/can.jpg",
    href: "http://www.codingninjas.in/verify/2096b9b67dc389d8",
    quip: "The half nobody notices until it breaks.",
    rarity: "Epic",
    accent: "#0f9d58",
  },
  {
    name: "Front End | Full Stack Web Development",
    issuer: "Coding Ninjas",
    date: "Issued Oct 2019",
    logo: "/images/can.jpg",
    href: "http://www.codingninjas.in/verify/6969ee72bb68c5dc",
    quip: "Centered a div. Have the paperwork.",
    rarity: "Epic",
    accent: "#ff1a8c",
  },
  {
    name: "Data Structures in C++",
    issuer: "Coding Ninjas",
    date: "Issued Jun 2019",
    logo: "/images/can.jpg",
    href: "http://www.codingninjas.in/verify/355d73fcc4c42e98",
    quip: "Can invert a binary tree. Still waiting for someone to need one.",
    rarity: "Rare",
    accent: "#f5640d",
  },
  {
    name: "Introduction to C++",
    issuer: "Coding Ninjas",
    date: "Issued Mar 2019",
    logo: "/images/can.jpg",
    href: "http://www.codingninjas.in/verify/6a6647c21a8b6bb6",
    quip: "Hello, world. Goodbye, free memory.",
    rarity: "Starter",
    accent: "#0794c9",
  },
];
