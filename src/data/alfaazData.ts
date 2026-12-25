export const LOGO_ASSET_PATH = '/assets/aistudio/Alfaaaaaaaaaaaaz_1ea4f8bf.png';
export const BROCHURE_PDF_PATH = '/assets/aistudio/ALFAAZ_BROCHURE_ed3f5d5c.pdf';
export const INSTAGRAM_URL = 'https://www.instagram.com/alfaaz.lavz/';
export const INSTAGRAM_HANDLE = '@alfaaz.lavz';
export const CONTACT_PHONE_DISPLAY = '+91 99714 00169';
export const CONTACT_PHONE_HREF = 'tel:+919971400169';
export const CONTACT_EMAIL = 'Harshit.sa99@gmail.com';
export const CONTACT_EMAIL_HREF = 'mailto:Harshit.sa99@gmail.com';
export const LAST_UPDATED_DATE = '12 December 2026';

export interface IdentityPillar {
  id: string;
  label: string;
  target: 'about' | 'work' | 'events';
  subtitle: string;
}

export const IDENTITY_PILLARS: IdentityPillar[] = [
  {
    id: 'media',
    label: 'Media',
    target: 'about',
    subtitle: 'Free, independent, satire-driven journalism',
  },
  {
    id: 'creative-culture',
    label: 'Creative Culture',
    target: 'events',
    subtitle: 'Indian expression fused with sharp social commentary',
  },
  {
    id: 'academic-forums',
    label: 'Academic Forums',
    target: 'work',
    subtitle: 'MUNs, Youth Parliaments & structured diplomacy',
  },
  {
    id: 'events',
    label: 'Events',
    target: 'events',
    subtitle: 'Live experiences that make audiences feel and think',
  },
];

export interface WorkInitiative {
  number: string;
  title: string;
  description: string;
  focusTag: string;
}

export const WORK_INITIATIVES: WorkInitiative[] = [
  {
    number: '01',
    title: 'MUN Training · Youth Parliament · Debates & More',
    description:
      'From research and diplomacy to leadership and moderation, we prepare students to lead conversations that matter.',
    focusTag: 'Academic Forums',
  },
  {
    number: '02',
    title: 'Workshops in Schools & Colleges',
    description:
      'Interactive and engaging workshops on debates, critical thinking, media literacy and leadership.',
    focusTag: 'Campus Programs',
  },
  {
    number: '03',
    title: 'Public Speaking Training',
    description:
      'Building confidence, stage presence and communication skills to help you speak with impact.',
    focusTag: 'Stage & Oratory',
  },
  {
    number: '04',
    title: 'Representation & Opportunities',
    description:
      'We send and support students to MUNs, youth parliaments, debates and national platforms.',
    focusTag: 'Delegation Support',
  },
];

export interface CulturalFormat {
  id: string;
  title: string;
  subtitle: string;
  description: string;
}

export const CULTURAL_FORMATS: CulturalFormat[] = [
  {
    id: 'stand-ups',
    title: 'Stand-ups',
    subtitle: 'Satire Beyond the Screen',
    description:
      'Sharp live sets unpacking headlines, youth culture, and social paradoxes—making rooms laugh before they reflect.',
  },
  {
    id: 'qawwali',
    title: 'Qawwali',
    subtitle: 'Rooted Indian Rhythm',
    description:
      'Evening mehfils celebrating Indian heritage, lyrical depth, and collective emotion that moves an entire hall.',
  },
  {
    id: 'cyphers',
    title: 'Cyphers',
    subtitle: 'Unfiltered Street Verse',
    description:
      'High-voltage circles where young lyricists and spoken-word artists trade bars on what matters most to their generation.',
  },
  {
    id: 'slam-poetry',
    title: 'Slam Poetry',
    subtitle: 'Words With Weight',
    description:
      'Raw, unscripted-energy performances turning personal conviction and social truth into unforgettable spoken art.',
  },
  {
    id: 'intellectual-debates',
    title: 'Intellectual Debates',
    subtitle: 'Substance Over Noise',
    description:
      'Live moderated clashes built around evidence, wit, and nuance—zero shouting matches, zero paid talking points.',
  },
  {
    id: 'and-more',
    title: 'And More.',
    subtitle: 'Delegate Forums & MUN Chambers',
    description:
      'Delegate-to-delegate floor debates, crisis chambers, Youth Parliaments, and live committee assemblies where sharp diplomacy meets spirited persuasion.',
  },
];

export interface FaqItem {
  id: string;
  category: 'About Alfaaz' | 'Training & Workshops' | 'Events & Culture' | 'Collaborations';
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-what-is-alfaaz',
    category: 'About Alfaaz',
    question: 'What is Alfaaz Platform and what makes it different from mainstream media?',
    answer:
      'Alfaaz ("My Words Matter") is a free, independent youth media platform with no party affiliation or organisation-funded agenda. We break down global issues and international news through sharp satire and nation-building dialogue instead of communal noise or pointless drama.',
  },
  {
    id: 'faq-trp',
    category: 'About Alfaaz',
    question: 'What does "Our TRP" mean on Alfaaz?',
    answer:
      'Unlike mainstream channels chasing outrage-driven ratings, our TRP is "that moment when you laugh... and then realize what\'s really going on." Satire is our lens for critical awareness.',
  },
  {
    id: 'faq-mun-training',
    category: 'Training & Workshops',
    question: 'What training does Alfaaz offer for MUNs, Youth Parliaments, and Debates?',
    answer:
      'We coach students across research methodology, foreign policy analysis, formal diplomacy, committee moderation, public speaking confidence, and stage presence—and actively support student delegations at national platforms.',
  },
  {
    id: 'faq-campus-workshops',
    category: 'Training & Workshops',
    question: 'Can schools or colleges invite Alfaaz to host interactive workshops?',
    answer:
      'Yes. We run hands-on campus workshops covering debating, critical thinking, media literacy, public speaking, and leadership. Institutions can request a workshop directly through the enquiry form or by calling +91 99714 00169.',
  },
  {
    id: 'faq-events',
    category: 'Events & Culture',
    question: 'What kind of live events does Alfaaz curate?',
    answer:
      'Our live curation spans Stand-ups, Qawwali, Cyphers, Slam Poetry, Intellectual Debates, and more. Every event embraces Indian culture while addressing real social issues so audiences don’t just sit and watch—they feel something.',
  },
  {
    id: 'faq-join',
    category: 'Collaborations',
    question: 'How can young speakers, performers, or institutions collaborate with Alfaaz?',
    answer:
      'Use the Get in Touch portal below to submit a Workshop Request, Event & Culture collaboration pitch, or General Enquiry, email Harshit.sa99@gmail.com, connect with @alfaaz.lavz on Instagram, or call +91 99714 00169.',
  },
];

export interface BrochurePage {
  page: string;
  label: string;
  headline: string;
  summary: string;
}

export const BROCHURE_PAGES: BrochurePage[] = [
  {
    page: '01',
    label: 'Cover · Manifesto',
    headline: 'MY WORDS MATTER.',
    summary: 'A Delegation · A Voice · A Movement — introducing the official Alfaaz emblem and core youth manifesto.',
  },
  {
    page: '02',
    label: 'About Us · Our TRP',
    headline: 'ONE MORE PAID MEDIA PLATFORM? NO.',
    summary:
      'Independent youth journalism built without party or funded agendas—breaking down global news through satire across four pillars: Media, Creative Culture, Academic Forums, and Events.',
  },
  {
    page: '03',
    label: 'Our Work · 01–04',
    headline: 'WE BUILD CONFIDENT YOUNG VOICES.',
    summary:
      'MUN & Youth Parliament training, school & college workshops, public speaking coaching, and national delegation representation.',
  },
  {
    page: '04',
    label: 'Events & Culture',
    headline: 'OUR SATIRE LIVES IN REAL LIFE.',
    summary:
      'Stand-ups, Qawwali, Cyphers, Slam Poetry, and Intellectual Debates rooted in Indian culture—creating experiences you actually feel.',
  },
  {
    page: '05',
    label: 'Join the Movement',
    headline: 'IF IT MATTERS TO THE YOUTH, IT BELONGS ON ALFAAZ.',
    summary:
      'An open invitation to empowered young voices, performers, debaters, and partner institutions.',
  },
];
