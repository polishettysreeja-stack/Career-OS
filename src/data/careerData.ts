import { EducationLevel, StreamId } from '../types/career';

export interface EducationStageMeta {
  id: EducationLevel;
  label: string;
  shortLabel: string;
  questionPrompt: string;
  focusSummary: string;
  primaryNextAction: string;
}

export const EDUCATION_STAGES: EducationStageMeta[] = [
  {
    id: 'class10',
    label: 'Class 10',
    shortLabel: 'Class 10',
    questionPrompt: 'Choosing higher-secondary stream (MPC, BiPC, CEC, Humanities)',
    focusSummary: 'Focus on understanding your natural curiosity and choosing the right Class 11–12 stream without rushing.',
    primaryNextAction: 'Take the Interest Assessment to see which streams and careers fit you.',
  },
  {
    id: 'class11_12',
    label: 'Class 11 or 12',
    shortLabel: 'Class 11–12',
    questionPrompt: 'Exploring undergraduate degrees, entrance exams & options beyond B.Tech',
    focusSummary: 'Compare undergraduate courses, entrance pathways, and strong alternatives across science, commerce, and management.',
    primaryNextAction: 'Explore courses under your stream or run My Career Guidance.',
  },
  {
    id: 'college',
    label: 'College Student',
    shortLabel: 'College',
    questionPrompt: 'Planning practical skills, projects, internships & post-college direction',
    focusSummary: 'Turn your current degree into a clear career direction through targeted skills, beginner projects, and PG clarity.',
    primaryNextAction: 'Generate personalised guidance and your First 7 Days Action Plan.',
  },
  {
    id: 'graduate',
    label: 'Graduate',
    shortLabel: 'Graduate',
    questionPrompt: 'Deciding between higher studies (MBA, M.Sc, M.Tech) or employment',
    focusSummary: 'Evaluate postgraduate degrees, direct entry pathways, or study-abroad options aligned with your graduation background.',
    primaryNextAction: 'Compare 2–3 next pathways or test options in the What If? Simulator.',
  },
  {
    id: 'professional',
    label: 'Working Professional',
    shortLabel: 'Professional',
    questionPrompt: 'Considering a realistic career transition or structured upskilling',
    focusSummary: 'Identify bridge skills, certifications, and practical transition routes that build on your existing work experience.',
    primaryNextAction: 'Enter your target career or test a transition scenario in What If?.',
  },
];

export interface AssessmentQuestion {
  id: string;
  prompt: string;
  helper: string;
  options: Array<{ id: string; label: string; detail: string }>;
}

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'curiosity',
    prompt: 'Which type of problem or activity makes you lose track of time?',
    helper: 'Pick the closest match—there are no right or wrong answers.',
    options: [
      { id: 'logic_systems', label: 'Solving puzzles, logic, math, or understanding how machines/software work', detail: 'Analytical & technical systems' },
      { id: 'living_health', label: 'Understanding the human body, biology, healthcare, or nature', detail: 'Life sciences & wellbeing' },
      { id: 'business_money', label: 'Managing budgets, analysing markets, business strategy, or finance', detail: 'Commerce, economics & leadership' },
      { id: 'people_ideas', label: 'Writing, communicating, teaching, psychology, or social issues', detail: 'Humanities & social impact' },
      { id: 'visual_design', label: 'Sketching, designing products/spaces, storytelling, or visual media', detail: 'Design & creative problem solving' },
    ],
  },
  {
    id: 'work_style',
    prompt: 'How do you prefer to learn or work on a project?',
    helper: 'Think about how you feel most engaged during school, college, or work.',
    options: [
      { id: 'build_experiment', label: 'Building prototypes, coding, testing data, or hands-on experiments', detail: 'Applied building' },
      { id: 'research_deep', label: 'Reading deeply, researching facts, and uncovering root causes', detail: 'Investigative research' },
      { id: 'organize_lead', label: 'Organizing people, planning events/teams, and making decisions', detail: 'Coordination & management' },
      { id: 'help_advise', label: 'Supporting individuals one-on-one, advising, or explaining concepts', detail: 'People-centred service' },
    ],
  },
  {
    id: 'subjects',
    prompt: 'Which group of subjects or topics feels most comfortable to you?',
    helper: 'Choose what you genuinely enjoy spending effort on, even when it gets challenging.',
    options: [
      { id: 'math_computing', label: 'Mathematics, Physics, Logic, or Computer Science', detail: 'Quantitative & computing' },
      { id: 'bio_chem', label: 'Biology, Chemistry, Medicine, or Environmental Science', detail: 'Biological & chemical' },
      { id: 'econ_accounts', label: 'Economics, Accountancy, Business Studies, or Statistics', detail: 'Financial & commercial' },
      { id: 'history_lang', label: 'History, Political Science, Psychology, Literature, or Law', detail: 'Social sciences & law' },
      { id: 'arts_media', label: 'Visual Arts, Architecture, Product Design, or Media', detail: 'Creative & spatial' },
    ],
  },
  {
    id: 'impact',
    prompt: 'What kind of real-world outcome sounds most meaningful to you?',
    helper: 'Imagine looking back at your work five years from now.',
    options: [
      { id: 'tech_tools', label: 'Creating digital tools, AI/data insights, or engineering solutions', detail: 'Technology & innovation' },
      { id: 'health_care', label: 'Improving health outcomes, medicines, or scientific discoveries', detail: 'Healthcare & research' },
      { id: 'growth_org', label: 'Growing businesses, guiding financial decisions, or shaping policy', detail: 'Business & governance' },
      { id: 'design_culture', label: 'Shaping experiences, spaces, education, or compelling stories', detail: 'Design & human experience' },
    ],
  },
  {
    id: 'exam_preference',
    prompt: 'How do you feel about competitive entrance exams vs. portfolio/skill paths?',
    helper: 'This helps CareerOS recommend realistic routes and strong alternatives.',
    options: [
      { id: 'ready_exams', label: 'I am comfortable preparing seriously for structured national entrance exams', detail: 'Exam-focused routes' },
      { id: 'balanced_route', label: 'I prefer keeping both entrance exams and merit/university admission routes open', detail: 'Balanced dual-track' },
      { id: 'skill_portfolio', label: 'I prefer skill-based, project, or portfolio-led admissions over intense test prep', detail: 'Skill & portfolio routes' },
      { id: 'unsure_need_clarity', label: 'I am not sure yet—I want to see what realistic options exist', detail: 'Needs clear comparison' },
    ],
  },
  {
    id: 'strengths',
    prompt: 'Which natural strength do teachers, peers, or colleagues notice in you?',
    helper: 'Combining your strengths with your interests improves recommendation accuracy.',
    options: [
      { id: 'structured_analysis', label: 'Breaking down complex problems step by step with patience', detail: 'Structured analytical thinking' },
      { id: 'observation_empathy', label: 'Observing details carefully and empathizing with people’s needs', detail: 'Human observation & care' },
      { id: 'persuasion_clarity', label: 'Explaining ideas clearly, negotiating, or organizing people', detail: 'Communication & coordination' },
      { id: 'creative_craft', label: 'Visualizing layouts, sketching concepts, or refining how things feel', detail: 'Visual & creative craft' },
    ],
  },
  {
    id: 'dream_openness',
    prompt: 'Which statement best describes your current career preference?',
    helper: 'Your answer shapes how focused or exploratory your recommendations should be.',
    options: [
      { id: 'no_idea', label: 'I am confused and want up to 3 clear directions to explore', detail: 'Open discovery' },
      { id: 'beyond_default', label: 'I know my stream/field, but I want options beyond the usual stereotypes', detail: 'Beyond default paths' },
      { id: 'backup_needed', label: 'I have a goal in mind, and I also want realistic backup pathways', detail: 'Primary + backup clarity' },
    ],
  },
];

export interface StreamCareerItem {
  title: string;
  degreePath: string;
  summary: string;
  isBeyondBtech?: boolean;
}

export interface StreamInfo {
  id: StreamId;
  name: string;
  fullName: string;
  plainSummary: string;
  whoShouldChoose: string;
  beyondStereotypeHighlight: string;
  officialPortals: Array<{ label: string; url: string }>;
  careers: StreamCareerItem[];
}

export const STREAMS_DATA: StreamInfo[] = [
  {
    id: 'MPC',
    name: 'MPC',
    fullName: 'Mathematics, Physics & Chemistry',
    plainSummary:
      'Builds quantitative, analytical, and scientific problem-solving skills. Opens engineering, computing, data science, architecture, pure sciences, defence, aviation, and quantitative finance.',
    whoShouldChoose:
      'Students curious about how technology, numbers, physical systems, or software work—not only those targeting B.Tech.',
    beyondStereotypeHighlight:
      'B.Tech is NOT the only option after MPC. You can pursue B.Sc. in Data Science/Statistics, B.Arch (Architecture), B.Des (Product/UX Design), Integrated M.Sc. at IISERs/NISER, BCA, Commercial Aviation, or IPM/BBA for management.',
    officialPortals: [
      { label: 'JEE Main (NTA)', url: 'https://jeemain.nta.nic.in' },
      { label: 'CUET UG (NTA)', url: 'https://cuet.nta.nic.in' },
      { label: 'IISER Admissions', url: 'https://iiseradmission.in' },
    ],
    careers: [
      {
        title: 'Data Scientist & AI Analyst',
        degreePath: 'B.Sc. Data Science / Statistics / B.Tech CS',
        summary: 'Uses math, statistics, and programming to find patterns in data and build predictive systems.',
        isBeyondBtech: true,
      },
      {
        title: 'Software & Systems Engineer',
        degreePath: 'B.Tech / B.E. / BCA + MCA',
        summary: 'Designs, builds, and maintains software products, cloud infrastructure, and applications.',
      },
      {
        title: 'Product & UX Designer',
        degreePath: 'B.Des (NID / IIT UCEED) or B.Sc. + Design',
        summary: 'Combines logic and visual thinking to design digital apps, physical products, and user experiences.',
        isBeyondBtech: true,
      },
      {
        title: 'Architect & Urban Planner',
        degreePath: 'B.Arch (NATA / JEE Paper 2)',
        summary: 'Plans functional, sustainable buildings, public spaces, and cities.',
        isBeyondBtech: true,
      },
      {
        title: 'Quantitative Economist / FinTech Analyst',
        degreePath: 'B.Sc. / B.A. (Hons) Economics, IPM, or Actuarial Science',
        summary: 'Applies mathematics and statistics to financial markets, banking, and economic policy.',
        isBeyondBtech: true,
      },
    ],
  },
  {
    id: 'BiPC',
    name: 'BiPC',
    fullName: 'Biology, Physics & Chemistry',
    plainSummary:
      'Focuses on life sciences, human anatomy, chemistry, and living ecosystems. Leads to medicine, dentistry, pharmacy, biotechnology, allied healthcare, psychology, and nutrition.',
    whoShouldChoose:
      'Students interested in healthcare, biological research, laboratory science, or helping people recover and thrive.',
    beyondStereotypeHighlight:
      'MBBS is only one route in BiPC. Strong high-impact options include B.Pharm, B.Sc. Biotechnology/Genetics, Physiotherapy (BPT), Clinical Nutrition, Psychology, Food Technology, and Forensic Science.',
    officialPortals: [
      { label: 'NEET UG (NTA)', url: 'https://neet.nta.nic.in' },
      { label: 'CUET UG (NTA)', url: 'https://cuet.nta.nic.in' },
    ],
    careers: [
      {
        title: 'Medical Doctor (MBBS / BDS)',
        degreePath: 'MBBS or BDS via NEET-UG',
        summary: 'Diagnoses and treats patients in hospitals, clinics, or specialized medical fields.',
      },
      {
        title: 'Biotechnologist & Genetic Researcher',
        degreePath: 'B.Sc. / B.Tech Biotechnology, Genetics, Microbiology',
        summary: 'Works on vaccines, diagnostics, agricultural biotech, and laboratory innovation.',
        isBeyondBtech: true,
      },
      {
        title: 'Pharmacist & Clinical Trials Specialist',
        degreePath: 'B.Pharm / Pharm.D',
        summary: 'Develops, tests, and regulates safe medicines and healthcare formulations.',
        isBeyondBtech: true,
      },
      {
        title: 'Physiotherapist & Sports Rehab Specialist',
        degreePath: 'Bachelor of Physiotherapy (BPT)',
        summary: 'Helps patients and athletes recover mobility, strength, and physical function.',
        isBeyondBtech: true,
      },
      {
        title: 'Clinical / Counselling Psychologist',
        degreePath: 'B.Sc. / B.A. Psychology + M.Sc. / M.Phil',
        summary: 'Supports mental health, behavioural research, and workplace or school wellbeing.',
        isBeyondBtech: true,
      },
    ],
  },
  {
    id: 'CEC',
    name: 'CEC',
    fullName: 'Civics, Economics & Commerce',
    plainSummary:
      'Covers accounting, business law, governance, and how economies function. Ideal for chartered accountancy, management, corporate law, banking, and public policy.',
    whoShouldChoose:
      'Students who enjoy understanding businesses, financial decision-making, law, governance, or entrepreneurship.',
    beyondStereotypeHighlight:
      'Beyond standard B.Com, CEC opens Integrated BBA+MBA (IPM at IIMs), 5-year Integrated Law (BA LLB via CLAT), Chartered Accountancy (CA), Company Secretary (CS), and Economics honours.',
    officialPortals: [
      { label: 'ICAI (Chartered Accountancy)', url: 'https://www.icai.org' },
      { label: 'CUET UG (NTA)', url: 'https://cuet.nta.nic.in' },
      { label: 'Consortium of NLUs (CLAT)', url: 'https://consortiumofnlus.ac.in' },
    ],
    careers: [
      {
        title: 'Chartered Accountant (CA)',
        degreePath: 'ICAI CA Foundation + Intermediate + Final (often alongside B.Com)',
        summary: 'Advises businesses on auditing, taxation, corporate finance, and compliance.',
      },
      {
        title: 'Business & Management Leader',
        degreePath: 'BBA / BMS / Integrated BBA+MBA (IPM) / MBA',
        summary: 'Leads strategy, marketing, operations, and product decisions inside organizations.',
      },
      {
        title: 'Corporate Lawyer & Policy Advisor',
        degreePath: 'BA LLB / BBA LLB (5-year integrated via CLAT/AILET)',
        summary: 'Works on contracts, regulatory affairs, legal representation, and public policy.',
      },
      {
        title: 'Financial Analyst & Investment Banker',
        degreePath: 'B.Com (Hons) / B.A. Economics / CFA + MBA Finance',
        summary: 'Evaluates companies, investments, and financial risks for institutions.',
      },
    ],
  },
  {
    id: 'MEC',
    name: 'MEC',
    fullName: 'Mathematics, Economics & Commerce',
    plainSummary:
      'Pairs strong quantitative mathematics with economics and commerce—ideal for data-driven business, finance, actuarial science, and management.',
    whoShouldChoose:
      'Students who enjoy mathematics and want to apply it to economics, finance, analytics, or business rather than physics/chemistry.',
    beyondStereotypeHighlight:
      'MEC is a direct springboard for Business Analytics, Actuarial Science, Quantitative Economics, BMS/BBA Finance, and CA/CFA without needing Physics or Chemistry.',
    officialPortals: [
      { label: 'CUET UG (NTA)', url: 'https://cuet.nta.nic.in' },
      { label: 'Institute of Actuaries of India', url: 'https://www.actuariesindia.org' },
    ],
    careers: [
      {
        title: 'Business & Financial Analyst',
        degreePath: 'BMS / BBA (FIA) / B.A. Economics + MBA',
        summary: 'Turns financial and operational numbers into clear strategic recommendations.',
      },
      {
        title: 'Actuary & Risk Modeller',
        degreePath: 'B.Sc. Actuarial Science / Statistics / Economics + IAI exams',
        summary: 'Uses probability and math to price insurance, pensions, and financial risk.',
      },
      {
        title: 'Economist & Policy Researcher',
        degreePath: 'B.A./B.Sc. (Hons) Economics + M.A./M.Sc. Economics',
        summary: 'Researches inflation, labour, trade, and public policy using statistical models.',
      },
    ],
  },
  {
    id: 'Humanities',
    name: 'Humanities',
    fullName: 'Arts, Social Sciences & Law',
    plainSummary:
      'Explores society, human behaviour, history, law, governance, and communication. Prepares students for law, civil services, journalism, UX research, and public policy.',
    whoShouldChoose:
      'Curious readers, writers, debaters, and empathetic thinkers interested in people, society, law, and communication.',
    beyondStereotypeHighlight:
      'Modern humanities degrees feed directly into high-growth roles in UX Research, Corporate Law, Public Policy, International Relations, Media, and Management (via CAT/MBA).',
    officialPortals: [
      { label: 'CUET UG (NTA)', url: 'https://cuet.nta.nic.in' },
      { label: 'UPSC', url: 'https://upsc.gov.in' },
    ],
    careers: [
      {
        title: 'Civil Services & Public Policy Specialist',
        degreePath: 'Any recognized Bachelor’s degree + UPSC / State PSC / MPP',
        summary: 'Shapes public administration, governance, and social development programmes.',
      },
      {
        title: 'Lawyer & Legal Counsel',
        degreePath: '5-year BA LLB (CLAT) or 3-year LLB after graduation',
        summary: 'Practices litigation, constitutional law, intellectual property, or corporate counsel.',
      },
      {
        title: 'UX Researcher & Behavioural Specialist',
        degreePath: 'B.A. Psychology / Sociology + Design/Research Master’s',
        summary: 'Studies how people use technology and translates insights into better products.',
      },
      {
        title: 'Journalist & Editorial Strategist',
        degreePath: 'B.A. Journalism / Mass Communication / Liberal Arts',
        summary: 'Investigates stories, analyses current affairs, and communicates clearly across media.',
      },
    ],
  },
  {
    id: 'Design',
    name: 'Design',
    fullName: 'Design, Architecture & Applied Media',
    plainSummary:
      'Focuses on visual communication, human-centred product design, spatial thinking, and creative problem solving—open to students from ANY Class 12 stream.',
    whoShouldChoose:
      'Visual thinkers and makers who notice how everyday objects, apps, and spaces feel and want to improve them.',
    beyondStereotypeHighlight:
      'Most top design institutes (NID, IIT B.Des via UCEED, NIFT) accept students from ANY stream (MPC, BiPC, CEC, or Humanities) based on design aptitude and portfolio.',
    officialPortals: [
      { label: 'IIT UCEED', url: 'https://www.uceed.iitb.ac.in' },
      { label: 'NID Admissions', url: 'https://admissions.nid.edu' },
    ],
    careers: [
      {
        title: 'UI/UX & Digital Product Designer',
        degreePath: 'B.Des (Interaction Design) or any degree + UX portfolio',
        summary: 'Designs intuitive mobile apps, websites, and digital workflows.',
        isBeyondBtech: true,
      },
      {
        title: 'Industrial & Physical Product Designer',
        degreePath: 'B.Des Industrial Design (NID / IIT)',
        summary: 'Designs consumer hardware, medical devices, furniture, and everyday objects.',
        isBeyondBtech: true,
      },
      {
        title: 'Visual Communication & Brand Designer',
        degreePath: 'B.Des Communication Design / B.F.A.',
        summary: 'Builds visual identities, motion graphics, and editorial systems.',
        isBeyondBtech: true,
      },
    ],
  },
];

export const POPULAR_DREAM_CAREERS = [
  'Data Scientist',
  'Software Engineer',
  'UX / Product Designer',
  'Medical Doctor (MBBS)',
  'Biotechnologist',
  'Chartered Accountant',
  'Management / MBA Leader',
  'Corporate Lawyer',
  'Civil Services (IAS/IPS)',
  'Psychologist',
  'Architect',
  'Financial Analyst',
];

export function getWhatIfPresets(
  educationLevel: EducationLevel | null,
  selectedCareer: string | null,
): string[] {
  const career = selectedCareer || 'my target career';
  switch (educationLevel) {
    case 'class10':
      return [
        'What if I choose CEC or MEC instead of MPC after Class 10?',
        'What if I take MPC, but decide later I do not want B.Tech?',
        'What if I choose BiPC and cannot qualify for MBBS?',
      ];
    case 'class11_12':
      return [
        'What if I cannot get admission to B.Tech in a top college?',
        `What if I cannot qualify for the main entrance exam for ${career}?`,
        'What if I pursue BBA, BMS, or Integrated Management (IPM) after Class 12?',
      ];
    case 'college':
      return [
        `What if I cannot get an entry internship for ${career} from my current degree?`,
        'What if I pursue Data Science after a B.Sc. instead of B.Tech?',
        'What if I choose an MBA after graduation instead of a technical Master’s?',
        `What if I pivot toward ${career} from a non-traditional branch?`,
      ];
    case 'graduate':
      return [
        'What if I choose an MBA after graduation without strong work experience?',
        'What if I study abroad vs. pursuing a postgraduate degree in India?',
        `What if I do not qualify for my preferred entrance exam for ${career}?`,
      ];
    case 'professional':
      return [
        `What if I transition into ${career} without quitting my current job immediately?`,
        'What if I take a skill-based certification instead of a full MBA or Master’s?',
        'What if I pivot into a hybrid role combining my existing domain with analytics or management?',
      ];
    default:
      return [
        'What if I cannot get admission to B.Tech?',
        'What if I cannot qualify for my preferred entrance examination?',
        'What if I pursue Data Science after B.Sc.?',
        'What if I choose an MBA after graduation?',
      ];
  }
}

export function getAssistantStarterPrompts(
  educationLevel: EducationLevel | null,
  selectedCareer: string | null,
): string[] {
  if (educationLevel === 'class10') {
    return [
      'What options exist after MPC besides B.Tech?',
      'How do I choose between MPC, BiPC, and CEC?',
      'If I like Biology but do not want MBBS, what can I study?',
      'Which stream is best if I want to pursue Management or Law?',
    ];
  }
  if (educationLevel === 'class11_12') {
    return [
      selectedCareer
        ? `What are the non-B.Tech or alternative degree routes to become a ${selectedCareer}?`
        : 'What strong undergraduate options exist after Class 12 MPC besides B.Tech?',
      'How do BBA, BMS, and Integrated BBA+MBA (IPM) differ?',
      'What should I check before considering studying abroad after Class 12?',
      'What backup exams should I consider alongside my primary entrance test?',
    ];
  }
  if (educationLevel === 'college') {
    return [
      selectedCareer
        ? `What beginner projects and skills should I build in college for ${selectedCareer}?`
        : 'How can a non-CS college student move into Data Science?',
      'Should I prepare for placements or higher studies (MBA/M.Sc/M.Tech)?',
      'How do I test whether I actually enjoy a career before graduating?',
      'What official free learning portals can help me build strong fundamentals?',
    ];
  }
  if (educationLevel === 'graduate') {
    return [
      'When does an MBA after graduation make sense vs. gaining work experience first?',
      selectedCareer
        ? `What postgraduate or direct entry paths lead to ${selectedCareer}?`
        : 'What are realistic postgraduate options after B.Sc. or B.Com?',
      'What basic requirements do public universities abroad ask for (e.g., Germany or UK)?',
      'How do I bridge skill gaps if my graduation degree is in a different field?',
    ];
  }
  return [
    selectedCareer
      ? `How can a working professional transition toward ${selectedCareer} realistically?`
      : 'How do I transition into a new domain without starting from scratch?',
    'Is an Executive MBA or targeted project portfolio better for my stage?',
    'What options exist after MPC or BiPC besides engineering and medicine?',
    'How do I compare two different educational pathways effectively?',
  ];
}
