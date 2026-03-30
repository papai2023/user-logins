const STORAGE_KEY = "nepas_app_state_v1";
const SESSION_USER_KEY = "nepas_session_user_id";
const PENDING_2FA_KEY = "nepas_pending_2fa_v1";
const DEVICE_ID_KEY = "nepas_device_id_v1";
const DEFAULT_SYNC_CONFIG = {
  mode: "auto",
  localApiUrl: "/api/state",
  firebase: {
    databaseUrl: "",
    path: "nepas-demo/state",
    authToken: ""
  },
  http: {
    readUrl: "",
    writeUrl: "",
    writeMethod: "POST",
    headers: {}
  }
};
const SHARED_KEYS = [
  "users",
  "sequence",
  "cases",
  "appointments",
  "smsOutbox",
  "deviceHeartbeats",
  "activity",
  "trainings",
  "trainingMaterials",
  "trainingVideos",
  "trainingSubmissions",
  "trainingCompletions",
  "discussionRooms",
  "trainingSimulations",
  "microLearningProgress",
  "trainingCertificates",
  "trainingUpdates",
  "successStories",
  "staffReports",
  "archiveAccessRequests",
  "assignmentSubmissions",
  "notifications",
  "analytics",
  "settings"
];
const SYNC_INTERVAL_MS = 3000;
const MAX_OTP_REQUESTS_PER_ATTEMPT = 4;
const HEARTBEAT_THROTTLE_MS = 5 * 60 * 1000;
const SMS_AUTOMATION_TICK_MS = 10 * 60 * 1000;
const PULSE_CHECK_TICK_MS = 60 * 60 * 1000;
const PULSE_STALE_MS = 48 * 60 * 60 * 1000;
const AGENT_SYNC_OUTREACH_STALE_MS = 24 * 60 * 60 * 1000;
const AGENT_AUTOMATION_TICK_MS = 60 * 60 * 1000;
const LIVE_SESSION_AUTOMATION_TICK_MS = 60 * 1000;
const LIVE_SESSION_REMINDER_WINDOW_MS = 15 * 60 * 1000;
const LIVE_SESSION_ATTENDANCE_PING_MS = 5 * 60 * 1000;
const LIVE_SESSION_DROPOUT_GRACE_MS = 7 * 60 * 1000;
const LIVE_SESSION_SUMMARY_DELAY_MS = 30 * 60 * 1000;
const LIVE_SESSION_DELAY_ACTIVITY_MS = 5 * 60 * 1000;
const LIVE_SESSION_DELAY_SEQUENCE = ["pulse", "lie", "scenario", "expert"];
const DISCUSSION_ONLINE_MS = 15 * 60 * 1000;
const EMAIL_NOTIFICATIONS_MODE = "2fa-only";
const REFERRAL_OFFICER_USERNAMES = ["caleb.barasa", "musa.lepose"];

function isStaticDemoMode() {
  const host = String(window.location?.hostname || "").trim().toLowerCase();
  const protocol = String(window.location?.protocol || "").trim().toLowerCase();
  if (window.NEPAS_DEMO_MODE === true) {
    return true;
  }
  return protocol === "file:" || host.endsWith("github.io");
}

function shouldUseServerApi(rawUrl) {
  const url = String(rawUrl || "").trim();
  if (!url) {
    return false;
  }
  if (isStaticDemoMode() && /^\/api\//i.test(url)) {
    return false;
  }
  return true;
}

const OPERATING_COUNTIES = [
  "Busia County",
  "Bungoma County",
  "Transnzoia County",
  "Kakamega County",
  "Nandi County",
  "Kisii County",
  "Migori County",
  "Kericho County",
  "Bomet County",
  "Nakuru County",
  "Muranga County",
  "Kiambu County",
  "Nairobi County",
  "Kajiado County",
  "Machakos County",
  "Kitui County",
  "Makueni County",
  "Taita Taveta County",
  "Kwale County",
  "Kilifi County"
];

const TRAINING_SIMULATOR_SCENARIOS = [
  {
    id: "sim-toddler-social",
    title: "Toddler Social Communication Concern",
    caregiverLabel: "Mother",
    childLabel: "2-year-old child",
    opening: "My 2-year-old does not make much eye contact, does not like loud noises, and only says a few words.",
    requiredDomains: ["social", "language", "sensory", "motor"],
    manualSections: ["SECTION 2: EARLY DEVELOPMENT", "SECTION 3: SENSORY & MOTOR FUNCTIONING", "SECTION 5: SOCIAL COMMUNICATION & BEHAVIOUR"],
    domains: {
      social: {
        keywords: ["eye contact", "name", "play", "social", "people", "peers", "interaction", "alone", "pretend"],
        response: "She rarely looks at us for long, and she mostly plays on her own instead of joining others."
      },
      language: {
        keywords: ["speech", "talk", "words", "language", "communicate", "babble", "instructions"],
        response: "She says a few single words, but not many, and she struggles to express what she wants."
      },
      sensory: {
        keywords: ["noise", "sound", "texture", "sensitive", "crowd", "light", "ears"],
        response: "She covers her ears when there is noise and gets distressed in crowded places."
      },
      motor: {
        keywords: ["walk", "crawl", "sit", "motor", "balance", "run", "coordination", "milestone"],
        response: "She walked later than her cousins, and she still seems a bit unsteady when running."
      }
    }
  },
  {
    id: "sim-school-attention",
    title: "School-Age Attention and Learning Concern",
    caregiverLabel: "Father",
    childLabel: "8-year-old child",
    opening: "My son cannot stay on tasks in class, his teacher says he is distracted all the time, and reading is becoming hard for him.",
    requiredDomains: ["attention", "learning", "behaviour", "communication"],
    manualSections: ["SECTION 4: ATTENTION & EXECUTIVE FUNCTION", "SECTION 6: LEARNING & SCHOOL FUNCTIONING", "SECTION 7: EMOTIONAL & BEHAVIOURAL WELLBEING"],
    domains: {
      attention: {
        keywords: ["attention", "focus", "task", "distract", "instructions", "organization", "impulsive"],
        response: "He starts tasks but leaves them halfway, and he is easily pulled away by small distractions."
      },
      learning: {
        keywords: ["read", "reading", "letters", "math", "school", "copy", "board", "writing"],
        response: "He struggles with reading and copying work from the board, and his school performance is dropping."
      },
      behaviour: {
        keywords: ["behaviour", "tantrum", "angry", "outburst", "restless", "hyperactive", "calm"],
        response: "He gets frustrated very quickly and becomes restless when tasks feel difficult."
      },
      communication: {
        keywords: ["language", "story", "explain", "vocabulary", "conversation", "understand"],
        response: "He understands simple instructions, but he struggles to explain himself clearly when asked to tell a story."
      }
    }
  },
  {
    id: "sim-adolescent-emotional",
    title: "Adolescent School Avoidance and Emotional Strain",
    caregiverLabel: "Aunt",
    childLabel: "13-year-old child",
    opening: "My niece avoids school, becomes overwhelmed by assignments, and says group discussions make her anxious.",
    requiredDomains: ["executive", "emotional", "social", "academic"],
    manualSections: ["SECTION D3: EXECUTIVE FUNCTION & ATTENTION", "SECTION E3: SOCIAL COMMUNICATION & BEHAVIOUR", "SECTION F3: EMOTIONAL & MENTAL HEALTH SCREENING"],
    domains: {
      executive: {
        keywords: ["time", "plan", "organize", "assignment", "complete", "priority", "schedule"],
        response: "She procrastinates, misses deadlines, and feels stuck when she has several tasks to plan."
      },
      emotional: {
        keywords: ["anxious", "stress", "mood", "fear", "self-esteem", "withdrawn", "overwhelmed"],
        response: "She becomes anxious before school and says the workload makes her feel stressed and discouraged."
      },
      social: {
        keywords: ["friends", "peer", "group", "discussion", "social", "interaction", "criticism"],
        response: "She avoids group work and worries a lot about being judged by other students."
      },
      academic: {
        keywords: ["read", "math", "writing", "study", "performance", "school work", "comprehension"],
        response: "Her effort is high, but her performance is still poor, especially when tasks become more complex."
      }
    }
  }
];

const MICRO_LEARNING_LESSONS = [
  {
    id: "micro-1",
    title: "Early Identification in 60 Seconds",
    level: 1,
    question: "Which area should you ask about first during early developmental screening?",
    options: ["A. Developmental milestones", "B. Staff leave days", "C. Hospital parking"],
    correctAnswer: "A",
    explanation: "Developmental milestones are one of the core early screening anchors in the NEPAS workflow."
  },
  {
    id: "micro-2",
    title: "Attention and Behaviour Check-In",
    level: 2,
    question: "If a child is easily distracted and struggles to complete tasks, which screening area is most relevant?",
    options: ["A. Security audit", "B. Attention & executive function", "C. Vehicle tracking"],
    correctAnswer: "B",
    explanation: "Attention and executive function questions help structure the next step for school-age attention concerns."
  },
  {
    id: "micro-3",
    title: "Referral Readiness",
    level: 3,
    question: "What should happen when an assessment indicates a severe neurodevelopmental risk?",
    options: ["A. Ignore the result", "B. Escalate and prepare referral action", "C. Delete the case"],
    correctAnswer: "B",
    explanation: "Severe findings should move into escalation and the agreed referral pathway."
  }
];

const CCAN_TRAINING_COURSES = [
  {
    id: "course-child-development",
    title: "Understanding Child Development",
    subtitle: "Foundations of physical, cognitive, language, and socio-emotional development.",
    summary: "This module covers the foundations of child growth in physical, cognitive, language, and socio-emotional development, with emphasis on family, culture, and low-resource contexts.",
    objectives: [
      "Understand how physical, cognitive, language, and socio-emotional domains interact in early childhood.",
      "Recognize how family, culture, and environment influence child development and wellbeing.",
      "Apply practical support approaches in classrooms, clinics, and community settings."
    ],
    targetAudience: [
      "Educators and Early Childhood Teachers",
      "Caregivers and Parents",
      "Health and Community Practitioners",
      "Students in Psychology, Education, or Public Health",
      "NGO and Policy Professionals"
    ],
    activeLearning: [
      "Early development observation checklist",
      "Hands-on milestone mapping for field screening",
      "Family and caregiver support prompts",
      "Low-resource child development case scenarios"
    ],
    resourcesHint: "PDFs and child-development field guidance for early support.",
    mentorHint: "Mentor track focuses on guiding teams in community child development practice.",
    courseTheme: "warm",
    discussionKeywords: ["child development", "early childhood", "milestones", "caregiver", "growth"],
    liveKeywords: ["child development", "early childhood", "milestones"],
    defaultProgress: 60,
    certificateTrack: "foundation",
    previewLabel: "Resume"
  },
  {
    id: "course-developmental-disorders",
    title: "Understanding Developmental Disorders",
    subtitle: "Broader delays in motor, language, and general milestones.",
    summary: "This course introduces developmental challenges affecting motor, language, cognitive, and social milestones, with inclusive strategies for school, home, and community settings.",
    objectives: [
      "Identify early signs of developmental coordination, speech, language, and intellectual difficulties.",
      "Understand risk and protective factors affecting developmental progress.",
      "Use culturally relevant support strategies in home, school, and community settings."
    ],
    targetAudience: [
      "Teachers and Special Needs Educators",
      "Caregivers and Parents",
      "Health Practitioners",
      "Students of Psychology, Education, and Public Health",
      "Community Workers and NGO Professionals"
    ],
    activeLearning: [
      "Developmental-risk observation scenarios",
      "Inclusive classroom adaptation prompts",
      "Early referral and caregiver communication tools",
      "Intervention planning examples for low-resource settings"
    ],
    resourcesHint: "Guidelines for broad developmental delays and inclusive response planning.",
    mentorHint: "Mentor track focuses on early intervention coaching and team case review.",
    courseTheme: "peach",
    discussionKeywords: ["developmental disorders", "developmental delay", "speech delay", "motor delay", "intellectual disability"],
    liveKeywords: ["developmental disorders", "developmental delay", "speech and language"],
    defaultProgress: 20,
    certificateTrack: "foundation",
    previewLabel: "Resume"
  },
  {
    id: "course-neurodevelopmental-disorders",
    title: "Introduction to Neurodevelopmental Disorders",
    subtitle: "Brain-based conditions: ASD, ADHD, dyslexia, dyscalculia, intellectual disabilities.",
    summary: "This module introduces brain-based conditions affecting learning, behaviour, and social development, with emphasis on early identification, assessment tools, and inclusive support.",
    objectives: [
      "Recognize the core features of ASD, ADHD, dyslexia, dyscalculia, and intellectual disabilities.",
      "Understand early identification pathways and culturally relevant assessment approaches.",
      "Plan support actions that promote wellbeing and inclusion for neurodivergent children."
    ],
    targetAudience: [
      "Teachers and Special Needs Educators",
      "Caregivers and Parents",
      "Health and Allied Professionals",
      "Students in Psychology, Education, Neuroscience, or Public Health",
      "NGO and Policy Practitioners"
    ],
    activeLearning: [
      "Neurodevelopmental red-flag spotting exercises",
      "Autism and ADHD screening discussion prompts",
      "Inclusive support planning checklists",
      "Case-based referral readiness simulations"
    ],
    resourcesHint: "Neurodevelopmental screening manuals, guidelines, and clinical orientation notes.",
    mentorHint: "Mentor track focuses on leading neurodevelopmental case discussions and training peers.",
    courseTheme: "blue",
    discussionKeywords: ["neurodevelopmental", "autism", "adhd", "dyslexia", "dyscalculia"],
    liveKeywords: ["neurodevelopmental", "autism", "adhd", "screening"],
    defaultProgress: 0,
    certificateTrack: "learning",
    previewLabel: "Start"
  },
  {
    id: "course-dyslexia-spectrum",
    title: "Understanding Dyslexia Spectrum Disorders",
    subtitle: "Reading, phonological processing, decoding, fluency, and literacy support.",
    summary: "This course explains dyslexia spectrum disorders, their cognitive foundations, emotional impact, and evidence-based literacy support approaches for classroom and community practice.",
    objectives: [
      "Recognize core dyslexia characteristics including decoding, fluency, and spelling difficulties.",
      "Understand the cognitive and neurobiological foundations of reading-related challenges.",
      "Apply evidence-based and culturally relevant literacy support practices."
    ],
    targetAudience: [
      "Educators and Literacy Teachers",
      "Psychologists and Learning Support Teams",
      "Caregivers and Parents",
      "Students in Education, Psychology, or Public Health"
    ],
    activeLearning: [
      "Reading-difficulty screening examples",
      "Phonological awareness support drills",
      "Inclusive classroom literacy planning",
      "Learner resilience and confidence strategies"
    ],
    resourcesHint: "Literacy support resources and dyslexia screening guidance.",
    mentorHint: "Mentor track focuses on coaching junior staff in reading-support interventions.",
    courseTheme: "sky",
    discussionKeywords: ["dyslexia", "reading", "literacy", "phonological", "spelling"],
    liveKeywords: ["dyslexia", "literacy", "reading support"],
    defaultProgress: 0,
    certificateTrack: "learning",
    previewLabel: "Start"
  },
  {
    id: "course-affective-neuroscience",
    title: "Affective Neuroscience and Mental Health",
    subtitle: "Emotion regulation, resilience, empathy, and socio-emotional wellbeing.",
    summary: "This module explores the neuroscience of emotion and its role in mental health, resilience, and adaptive functioning across home, school, and clinical settings.",
    objectives: [
      "Understand neural mechanisms behind emotion regulation, stress responses, and resilience.",
      "Link affective processes to anxiety, depression, and trauma-related challenges.",
      "Translate neuroscience insights into inclusive and culturally relevant interventions."
    ],
    targetAudience: [
      "Teachers and Educators",
      "Caregivers and Parents",
      "Health and Allied Professionals",
      "Students and Researchers",
      "NGO and Policy Practitioners"
    ],
    activeLearning: [
      "Emotion regulation case reflections",
      "Resilience-building strategies for schools and families",
      "Mental health promotion planning",
      "Socio-emotional support discussion guides"
    ],
    resourcesHint: "Mental health and socio-emotional wellbeing resources for field teams.",
    mentorHint: "Mentor track focuses on team wellbeing leadership and coaching in emotionally complex cases.",
    courseTheme: "sand",
    discussionKeywords: ["affective", "mental health", "emotion", "resilience", "wellbeing"],
    liveKeywords: ["mental health", "affective", "wellbeing"],
    defaultProgress: 0,
    certificateTrack: "mental-health",
    previewLabel: "Start"
  },
  {
    id: "course-public-health-neuroscience",
    title: "Cognitive and Affective Neuroscience",
    subtitle: "Apply brain and emotion science to practice, programs, and community interventions.",
    summary: "This course connects cognitive and affective neuroscience with practical programme work, focusing on culturally relevant interventions, policy thinking, and interdisciplinary design.",
    objectives: [
      "Apply attention, memory, executive function, and affective science to public health challenges.",
      "Translate neuroscience insights into scalable policies, programmes, and community interventions.",
      "Lead interdisciplinary innovation for inclusive wellbeing in low-resource contexts."
    ],
    targetAudience: [
      "Public Health Practitioners and Policymakers",
      "Health and Allied Professionals",
      "Educators and Trainers",
      "Students and Researchers",
      "NGO and Community Leaders"
    ],
    activeLearning: [
      "Policy-to-practice case studies",
      "Community intervention design labs",
      "Digital health and resilience programme planning",
      "Applied research and innovation translation exercises"
    ],
    resourcesHint: "Public-health application guides, implementation notes, and innovation resources.",
    mentorHint: "Mentor track unlocks applied leadership, research translation, and trainer support for cluster teams.",
    courseTheme: "cool",
    discussionKeywords: ["public health", "applied neuroscience", "policy", "innovation", "community"],
    liveKeywords: ["public health", "applied neuroscience", "policy"],
    defaultProgress: 0,
    certificateTrack: "full-pathway",
    previewLabel: "Start"
  }
];

const COUNTY_WARD_FALLBACK = {
  "Busia County": ["Busia Town", "Malaba", "Funyula", "Nambale"],
  "Bungoma County": ["Bungoma Town", "Kimilili", "Webuye", "Chwele"],
  "Transnzoia County": ["Kitale", "Kiminini", "Endebess", "Kwanza"],
  "Kakamega County": ["Kakamega Town", "Mumias", "Likuyani", "Butere"],
  "Nandi County": ["Kapsabet", "Nandi Hills", "Mosoriot", "Lessos"],
  "Kisii County": ["Kisii Town", "Suneka", "Ogembo", "Nyamache"],
  "Migori County": ["Migori Town", "Awendo", "Rongo", "Kehancha"],
  "Kericho County": ["Kericho Town", "Litein", "Ainamoi", "Kapsoit"],
  "Bomet County": ["Bomet Town", "Sotik", "Longisa", "Chepalungu"],
  "Nakuru County": ["Nakuru Town", "Naivasha", "Molo", "Njoro"],
  "Muranga County": ["Muranga Town", "Kangema", "Kenol", "Maragua"],
  "Kiambu County": ["Kiambu Town", "Ruiru", "Thika", "Kikuyu"],
  "Nairobi County": ["Westlands", "Kibera", "Embakasi", "Kasarani"],
  "Kajiado County": ["Kajiado Town", "Ngong", "Kitengela", "Ongata Rongai"],
  "Machakos County": ["Machakos Town", "Mlolongo", "Athi River", "Kangundo"],
  "Kitui County": ["Kitui Town", "Mwingi", "Mutomo", "Kibwezi Border"],
  "Makueni County": ["Wote", "Makindu", "Mtito Andei", "Sultan Hamud"],
  "Taita Taveta County": ["Voi", "Mwatate", "Taveta", "Wundanyi"],
  "Kwale County": ["Kwale Town", "Ukunda", "Lunga Lunga", "Kinango"],
  "Kilifi County": ["Kilifi Town", "Malindi", "Mariakani", "Kaloleni"]
};

const FACILITY_DIRECTORY = [
  { facility: "Kocholia Sub County Hospital", county: "Busia County", wards: ["Malaba Central", "Malaba North", "Ang'urai South"] },
  { facility: "Alupe Sub County Referral", county: "Busia County", wards: ["Ang'orom", "Chakol South", "Teso South"] },
  { facility: "Cheptais Sub County Hospital", county: "Bungoma County", wards: ["Cheptais", "Chesikaki", "Lwandanyi"] },
  { facility: "Bumula Sub County Hospital", county: "Bungoma County", wards: ["Bumula", "Khasoko", "Kabula"] },
  { facility: "Butere Sub County Hospital", county: "Kakamega County", wards: ["Marama Central", "Marama North", "Marama West"] },
  { facility: "Likuyani Sub County Hospital", county: "Kakamega County", wards: ["Likuyani", "Kongoni", "Nzoia"] },
  { facility: "Isebania Sub County Hospital", county: "Migori County", wards: ["Isibania", "Bukira East", "Nyabasi West"] },
  { facility: "Kegonga Sub County Hospital", county: "Migori County", wards: ["Nyabasi East", "Makerero"] },
  { facility: "Nyacheki Sub County Hospital", county: "Kisii County", wards: ["Nyacheki", "Bassi Central"] },
  { facility: "Marani District Hospital", county: "Kisii County", wards: ["Marani", "Sensi"] },
  { facility: "Kwanza Sub County Hospital", county: "Transnzoia County", wards: ["Kwanza", "Keiyo", "Bidii"] },
  { facility: "Mosoriot Sub County Hospital", county: "Nandi County", wards: ["Lelmokwo/Birbiriet", "Kosirai"] },
  { facility: "Kaptumo Sub County Hospital", county: "Nandi County", wards: ["Kaptumo/Kaboi", "Kapsigilei"] },
  { facility: "Koiwa Sub County Hospital", county: "Bomet County", wards: ["Koiwa", "Kimulot", "Embomos"] },
  { facility: "Londiani Sub County Hospital", county: "Kericho County", wards: ["Londiani", "Kedowa/Soin"] },
  { facility: "Sigowet Sub County Hospital", county: "Kericho County", wards: ["Sigowet", "Kaplelartet"] },
  { facility: "Subukia Sub County Hospital", county: "Nakuru County", wards: ["Subukia", "Waseges"] },
  { facility: "Molo Sub County Hospital", county: "Nakuru County", wards: ["Molo", "Turi", "Mariashoni"] },
  { facility: "Kitengela Sub County Hospital", county: "Kajiado County", wards: ["Oloosirkon/Sholinke", "Kitengela"] },
  { facility: "Ongata Rongai Sub County", county: "Kajiado County", wards: ["Ongata Rongai", "Nkaimurunya"] },
  { facility: "Kihara Sub County Hospital", county: "Kiambu County", wards: ["Kihara", "Karuri"] },
  { facility: "Igegania Sub County Hospital", county: "Kiambu County", wards: ["Ndarugo", "Mang'u"] },
  { facility: "Kandara Sub County Hospital", county: "Muranga County", wards: ["Ng'araria", "Kandara", "Gaichanjiru"] },
  { facility: "Muriranjas Sub County", county: "Muranga County", wards: ["Mugoiri", "Murarandia"] },
  { facility: "Kimiti Level 4 Hospital", county: "Machakos County", wards: ["Matungulu North", "Tala"] },
  { facility: "Mutyambua Sub County", county: "Makueni County", wards: ["Kee", "Kalawa"] },
  { facility: "Makindu Sub County Hospital", county: "Makueni County", wards: ["Makindu", "Nguumo"] },
  { facility: "Mutomo Sub County Hospital", county: "Kitui County", wards: ["Mutomo", "Ikutha"] },
  { facility: "Moi District Hospital Voi", county: "Taita Taveta County", wards: ["Kaloleni", "Voi Central"] },
  { facility: "Taveta District Hospital", county: "Taita Taveta County", wards: ["Mata", "Mahoo", "Mboghoni"] },
  { facility: "Rabai Sub County Hospital", county: "Kilifi County", wards: ["Rabai/Kisurutini", "Mwawesa"] },
  { facility: "Mariakani District Hospital", county: "Kilifi County", wards: ["Mariakani", "Kayafungo"] },
  { facility: "Malindi District Hospital", county: "Kilifi County", wards: ["Shella", "Malindi Central"] },
  { facility: "Kwale Sub County Hospital", county: "Kwale County", wards: ["Tsimba/Golini", "Tiwi"] },
  { facility: "Lungalunga Sub County", county: "Kwale County", wards: ["Vanga", "Lungalunga"] },
  { facility: "Kinango Sub County Hospital", county: "Kwale County", wards: ["Kinango", "Ndavaya"] }
];

const ROLE_PERMISSIONS = {
  "Assessment Officer": ["dashboard", "intake", "assessment", "intervention", "followup", "support", "training", "reports", "settings"],
  "Screening Officer": ["dashboard", "intake", "training", "reports", "settings"],
  "Intervention Officer": ["dashboard", "assessment", "intervention", "training", "reports", "settings"],
  "Follow-Up Team": ["dashboard", "followup", "training", "reports", "settings"],
  "Cluster Supervisor": ["dashboard", "intake", "assessment", "intervention", "escalation", "followup", "support", "training", "reports", "settings"],
  "Core Team": ["dashboard", "intake", "assessment", "intervention", "escalation", "followup", "support", "training", "intelligence", "reports", "settings"],
  "Super Admin": ["dashboard", "intake", "assessment", "intervention", "escalation", "followup", "support", "training", "intelligence", "reports", "settings"],
  "Referral Officer": ["dashboard", "intake", "escalation", "followup", "training", "reports", "settings"],
  "Caregiver Welfare Lead": ["dashboard", "intake", "intervention", "followup", "support", "training", "reports", "settings"],
  "Child Protection Lead": ["dashboard", "intake", "assessment", "intervention", "escalation", "followup", "training", "reports", "settings"],
  "Education Lead": ["dashboard", "intake", "assessment", "intervention", "followup", "training", "reports", "settings"],
  "ICT Officer": ["dashboard", "intake", "assessment", "intervention", "escalation", "followup", "training", "reports", "settings"],
  "Security Officer": ["dashboard", "intake", "assessment", "intervention", "escalation", "followup", "training", "reports", "settings"],
  "HR Supervisor": ["dashboard", "intake", "training", "reports", "settings"],
  "National Admin": ["dashboard", "intake", "assessment", "intervention", "escalation", "followup", "support", "training", "reports", "settings"],
  "County Coordinator": ["dashboard", "intake", "assessment", "intervention", "escalation", "followup", "support", "training", "reports", "settings"],
  "Clinician / Assessor": ["dashboard", "intake", "assessment", "intervention", "followup", "training", "reports", "settings"],
  "Case Manager": ["dashboard", "intake", "assessment", "intervention", "escalation", "followup", "support", "reports", "settings"],
  "Data Officer": ["dashboard", "reports", "settings"],
  "External Trainee": ["training"]
};

const VIEWS = [
  { key: "dashboard", label: "Dashboard" },
  { key: "intake", label: "Client Intake" },
  { key: "assessment", label: "Assessment" },
  { key: "intervention", label: "Intervention" },
  { key: "escalation", label: "Escalation" },
  { key: "followup", label: "Follow-Up" },
  { key: "support", label: "Caregiver Support" },
  { key: "training", label: "Training" },
  { key: "referral", label: "Referral Tracking" },
  { key: "intelligence", label: "Intelligence" },
  { key: "reports", label: "Reports" },
  { key: "settings", label: "Settings" }
];

const state = loadState();
globalThis.__NEPAS_STATE__ = state;
let activeView = "dashboard";

const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const loginSuccess = document.getElementById("loginSuccess");
const loginHelpBtn = document.getElementById("loginHelpBtn");
const loginHelpMenu = document.getElementById("loginHelpMenu");
const showPassword = document.getElementById("showPassword");
const passwordInput = document.getElementById("password");
const captchaWrap = document.getElementById("captchaWrap");
const captchaQuestion = document.getElementById("captchaQuestion");
const captchaAnswer = document.getElementById("captchaAnswer");
const refreshCaptcha = document.getElementById("refreshCaptcha");
const loginPrimaryFields = document.getElementById("loginPrimaryFields");
const twoFactorWrap = document.getElementById("twoFactorWrap");
const twoFactorEmailInput = document.getElementById("twoFactorEmailInput");
const twoFactorCodeInput = document.getElementById("twoFactorCode");
const verifyTwoFactorBtn = document.getElementById("verifyTwoFactorBtn");
const resendTwoFactorBtn = document.getElementById("resendTwoFactorBtn");
const cancelTwoFactorBtn = document.getElementById("cancelTwoFactorBtn");
const loginSubmitBtn = document.getElementById("loginSubmitBtn");
const authSection = document.getElementById("authSection");
const appSection = document.getElementById("appSection");
const workspaceSection = document.getElementById("workspaceSection");
const firstPasswordSection = document.getElementById("firstPasswordSection");
const navTabs = document.getElementById("navTabs");
const flowGrid = document.getElementById("flowGrid");
const sessionName = document.getElementById("sessionName");
const sessionRole = document.getElementById("sessionRole");
const logoutBtn = document.getElementById("logoutBtn");
const profileToggle = document.getElementById("profileToggle");
const profileMenu = document.getElementById("profileMenu");
const dashboardHelpBtn = document.getElementById("dashboardHelpBtn");
const dashboardHelpMenu = document.getElementById("dashboardHelpMenu");
const notificationsBtn = document.getElementById("notificationsBtn");
const notificationsPanel = document.getElementById("notificationsPanel");
const notificationsList = document.getElementById("notificationsList");
const notificationCount = document.getElementById("notificationCount");
const markNotificationsRead = document.getElementById("markNotificationsRead");

const intakeForm = document.getElementById("intakeForm");
const intakeAgentGatekeeper = document.getElementById("intakeAgentGatekeeper");
const assessmentForm = document.getElementById("assessmentForm");
const followupForm = document.getElementById("followupForm");
const appointmentForm = document.getElementById("appointmentForm");
const smsOutboxSummary = document.getElementById("smsOutboxSummary");
const smsOutboxTable = document.getElementById("smsOutboxTable");
const interventionForm = document.getElementById("interventionForm");
const supportForm = document.getElementById("supportForm");
const trainingForm = document.getElementById("trainingForm");
const liveTrainingForm = document.getElementById("liveTrainingForm");
const materialForm = document.getElementById("materialForm");
const audioMaterialForm = document.getElementById("audioMaterialForm");
const trainingUpdateForm = document.getElementById("trainingUpdateForm");
const trainingSubmissionForm = document.getElementById("trainingSubmissionForm");
const trainingVideoForm = document.getElementById("trainingVideoForm");
const trainingLiveSessionPanel = document.getElementById("trainingLiveSessionPanel");
const trainingLiveSessionClose = document.getElementById("trainingLiveSessionClose");
const trainingLiveSessionTitle = document.getElementById("trainingLiveSessionTitle");
const trainingLiveSessionMeta = document.getElementById("trainingLiveSessionMeta");
const trainingLiveSessionNotice = document.getElementById("trainingLiveSessionNotice");
const trainingLiveWeakSignal = document.getElementById("trainingLiveWeakSignal");
const trainingLiveSessionWaiting = document.getElementById("trainingLiveSessionWaiting");
const trainingLiveSessionEmbed = document.getElementById("trainingLiveSessionEmbed");
const trainingLiveJitsiHost = document.getElementById("trainingLiveJitsiHost");
const trainingLiveSessionControls = document.getElementById("trainingLiveSessionControls");
const trainingLiveSessionFlags = document.getElementById("trainingLiveSessionFlags");
const trainingLiveFeedbackPanel = document.getElementById("trainingLiveFeedbackPanel");
const trainingLiveFeedbackForm = document.getElementById("trainingLiveFeedbackForm");
const staffReportForm = document.getElementById("staffReportForm");
const biweeklyReportForm = document.getElementById("biweeklyReportForm");
const generateCaseReportForm = document.getElementById("generateCaseReportForm");
const passwordResetForm = document.getElementById("passwordResetForm");
const assignmentForm = document.getElementById("assignmentForm");
const firstPasswordForm = document.getElementById("firstPasswordForm");
const settingsMenu = document.getElementById("settingsMenu");
const settingsContent = document.getElementById("settingsContent");
const assistantFab = document.getElementById("assistantFab");
const assistantPanel = document.getElementById("assistantPanel");
const assistantClose = document.getElementById("assistantClose");
const assistantMessages = document.getElementById("assistantMessages");
const assistantForm = document.getElementById("assistantForm");
const assistantInput = document.getElementById("assistantInput");
const intakeScreeningTabs = document.getElementById("intakeScreeningTabs");
const intakeScreeningModal = document.getElementById("intakeScreeningModal");
const intakeScreeningModalClose = document.getElementById("intakeScreeningModalClose");
const intakeToolSectionTabs = document.getElementById("intakeToolSectionTabs");
const assessmentToolTabs = document.getElementById("assessmentToolTabs");
const assessmentInasModal = document.getElementById("assessmentInasModal");
const assessmentInasModalClose = document.getElementById("assessmentInasModalClose");
const assessmentInasSectionTabs = document.getElementById("assessmentInasSectionTabs");
const inasRiskLabel = document.getElementById("inasRiskLabel");
const inasAssistBox = document.getElementById("inasAssistBox");
const inasFinishBtn = document.getElementById("inasFinishBtn");
const inasApplySuggestedBtn = document.getElementById("inasApplySuggestedBtn");
const inasClearRecsBtn = document.getElementById("inasClearRecsBtn");

if (loginHelpMenu) loginHelpMenu.hidden = true;
if (dashboardHelpMenu) dashboardHelpMenu.hidden = true;

if (loginForm) loginForm.addEventListener("submit", handleLogin);
if (logoutBtn) logoutBtn.addEventListener("click", handleLogout);
if (profileToggle) profileToggle.addEventListener("click", toggleProfileMenu);
if (intakeForm) intakeForm.addEventListener("submit", handleCreateCase);
if (assessmentForm) assessmentForm.addEventListener("submit", handleAssessCase);
if (followupForm) followupForm.addEventListener("submit", handleFollowup);
if (appointmentForm) appointmentForm.addEventListener("submit", handleScheduleAppointment);
if (interventionForm) interventionForm.addEventListener("submit", handleIntervention);
if (supportForm) supportForm.addEventListener("submit", handleSupport);
if (trainingForm) trainingForm.addEventListener("submit", handleTrainingSession);
if (liveTrainingForm) liveTrainingForm.addEventListener("submit", handleLiveTrainingSession);
if (materialForm) materialForm.addEventListener("submit", handleTrainingMaterial);
if (audioMaterialForm) audioMaterialForm.addEventListener("submit", handleAudioTrainingMaterial);
if (trainingUpdateForm) trainingUpdateForm.addEventListener("submit", handleTrainingUpdate);
if (trainingSubmissionForm) trainingSubmissionForm.addEventListener("submit", handleTrainingSubmission);
if (trainingVideoForm) trainingVideoForm.addEventListener("submit", handleTrainingVideoPublish);
if (trainingLiveFeedbackForm) trainingLiveFeedbackForm.addEventListener("submit", handleLiveTrainingFeedbackSubmit);
if (staffReportForm) staffReportForm.addEventListener("submit", handleSubmitStaffReport);
if (biweeklyReportForm) biweeklyReportForm.addEventListener("submit", handleSubmitBiweeklyReport);
if (generateCaseReportForm) generateCaseReportForm.addEventListener("submit", handleGenerateCaseReport);
if (passwordResetForm) passwordResetForm.addEventListener("submit", handlePasswordReset);
if (assignmentForm) assignmentForm.addEventListener("submit", handleAssignmentUpload);
if (firstPasswordForm) firstPasswordForm.addEventListener("submit", handleFirstPasswordChange);
if (showPassword) showPassword.addEventListener("change", handleShowPassword);
if (refreshCaptcha) refreshCaptcha.addEventListener("click", createCaptcha);
if (loginHelpBtn) loginHelpBtn.addEventListener("click", () => toggleHelpMenu(loginHelpMenu));
if (dashboardHelpBtn) dashboardHelpBtn.addEventListener("click", () => toggleHelpMenu(dashboardHelpMenu));
if (loginHelpMenu) {
  loginHelpMenu.querySelectorAll("[data-help-contact]").forEach((button) => {
    button.addEventListener("click", () => {
      openHelpContact(String(button.getAttribute("data-help-contact") || ""));
      loginHelpMenu.hidden = true;
    });
  });
}
if (dashboardHelpMenu) {
  dashboardHelpMenu.querySelectorAll("[data-help-contact]").forEach((button) => {
    button.addEventListener("click", () => {
      openHelpContact(String(button.getAttribute("data-help-contact") || ""));
      dashboardHelpMenu.hidden = true;
    });
  });
}
document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }
  if (loginHelpMenu && !target.closest("#loginHelpBtn") && !target.closest("#loginHelpMenu")) {
    loginHelpMenu.hidden = true;
  }
  if (dashboardHelpMenu && !target.closest("#dashboardHelpBtn") && !target.closest("#dashboardHelpMenu")) {
    dashboardHelpMenu.hidden = true;
  }
  if (profileMenu && !target.closest("#profileToggle") && !target.closest("#profileMenu")) {
    profileMenu.hidden = true;
  }
  const trainingHelpMenu = document.getElementById("trainingShellHelpMenu");
  const trainingNotificationsPanel = document.getElementById("trainingShellNotificationsPanel");
  const trainingProfileMenu = document.getElementById("trainingShellProfileMenu");
  if (trainingHelpMenu && !target.closest("#trainingShellHelpBtn") && !target.closest("#trainingShellHelpMenu")) {
    trainingHelpMenu.hidden = true;
  }
  if (trainingNotificationsPanel && !target.closest("#trainingShellNotificationsBtn") && !target.closest("#trainingShellNotificationsPanel")) {
    trainingNotificationsPanel.hidden = true;
  }
  if (trainingProfileMenu && !target.closest("#trainingShellProfileBtn") && !target.closest("#trainingShellProfileMenu")) {
    trainingProfileMenu.hidden = true;
  }
});
if (intakeForm) {
  const countySelect = intakeForm.querySelector("select[name='county']");
  const facilitySelect = intakeForm.querySelector("select[name='facility']");
  if (countySelect) {
    countySelect.addEventListener("change", () => {
      renderIntakeFacilityOptions(getCurrentUser());
      renderIntakeLocationOptions(getCurrentUser());
    });
  }
  if (facilitySelect) {
    facilitySelect.addEventListener("change", () => renderIntakeLocationOptions(getCurrentUser()));
  }
}
if (notificationsBtn) notificationsBtn.addEventListener("click", toggleNotificationsPanel);
if (markNotificationsRead) markNotificationsRead.addEventListener("click", handleMarkNotificationsRead);
if (verifyTwoFactorBtn) verifyTwoFactorBtn.addEventListener("click", handleVerifyTwoFactor);
if (resendTwoFactorBtn) resendTwoFactorBtn.addEventListener("click", handleResendTwoFactor);
if (cancelTwoFactorBtn) cancelTwoFactorBtn.addEventListener("click", handleCancelTwoFactor);
if (twoFactorCodeInput) {
  twoFactorCodeInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleVerifyTwoFactor();
    }
  });
}
if (assistantFab) assistantFab.addEventListener("click", toggleAssistant);
if (assistantClose) assistantClose.addEventListener("click", closeAssistant);
if (assistantForm) assistantForm.addEventListener("submit", handleAssistantSubmit);
setupRealtimeScoringAssist();

let failedLoginAttempts = 0;
let captchaExpected = null;
let pendingSyncTimer = null;
let isSyncingFromServer = false;
let lastLocalWriteAt = 0;
let lastAppliedServerAt = 0;
let hasPendingLocalChanges = false;
let appointmentAutomationTimer = null;
let isAppointmentAutomationRunning = false;
let weeklyReportAutomationTimer = null;
let isWeeklyReportAutomationRunning = false;
let smsAutomationTimer = null;
let pulseCheckTimer = null;
let analyticsAutomationTimer = null;
let agentAutomationTimer = null;
let liveSessionAutomationTimer = null;
let pendingTwoFactor = loadPendingTwoFactor();
let postLoginSuccessMessage = "";
let adminFeatureView = "staffReports";
let settingsViewKey = "users";
let settingsDraft = { createUser: {}, userEdits: {} };
let archiveFolderOpenState = {};
let archiveRequestReviewId = "";
let dashboardCaseOpenState = {};
let assistantLastInsightKey = "";
let assistantLastInasRecKey = "";
let trainingTabKey = "overview";
let trainingMaterialsTabKey = "documents";
let liveSessionsSubtabKey = "live";
let discussionSubtabKey = "live";
let activeTrainingCourseId = "";
let activeTrainingCourseSection = "overview";
let activeTrainingCourseFaqIndex = 0;
let activeTrainingPdfMaterialId = "";
let activeLiveTrainingSessionId = "";
let liveJitsiApi = null;
let liveJitsiSessionId = "";
let liveJitsiMode = "video";
let liveAttendanceTimer = null;
let activeDiscussionRoomId = "";
let discussionJitsiApi = null;
let discussionJitsiRoomId = "";
let discussionJitsiMode = "video";
let trainingCourseDiscussionFilterId = "";
let trainingCourseLiveFilterId = "";
let trainingShellMenuHideTimers = {};
let trainingShellMenuHardHideTimers = {};
let deferredInteractiveRenderTimer = null;
let intakeToolSectionKey = "s2";
let inasSectionKey = "b1";
let intelligenceTabKey = "analysis";
let intelligenceDrill = null;
let trainingSimulatorDraft = null;
let activeSuccessStoryCaseId = "";
let syncStatusBanner = null;
let syncStatusState = (typeof navigator !== "undefined" && navigator.onLine === false) ? "offline" : "synced";
let syncStatusMessage = "";

boot();

function boot() {
  ensureSyncStatusBanner();
  updateSyncStatusBanner(browserSeemsOnline() ? "synced" : "offline");
  registerOfflineSupport();
  bindTabNavigation();
  setupIntakeScreeningToolUi();
  setupAssessmentInasToolUi();
  setupIntakeAgentGatekeeper();
  renderApp();
  startCrossDeviceSync();
  startAppointmentAutomationLoop();
  startWeeklyAutoReportLoop();
  startSmsAutomationLoop();
  startPulseCheckLoop();
  startAnalyticsLoop();
  startAgentAutomationLoop();
  startLiveSessionAutomationLoop();
}

function browserSeemsOnline() {
  return !(typeof navigator !== "undefined" && navigator.onLine === false);
}

function ensureSyncStatusBanner() {
  if (syncStatusBanner instanceof HTMLElement) {
    return syncStatusBanner;
  }
  if (!(document.body instanceof HTMLElement)) {
    return null;
  }
  const banner = document.createElement("div");
  banner.id = "syncStatusBanner";
  banner.className = "sync-status-banner";
  banner.hidden = false;
  document.body.appendChild(banner);
  syncStatusBanner = banner;
  return banner;
}

function updateSyncStatusBanner(status, message = "") {
  syncStatusState = status;
  syncStatusMessage = message;
  const banner = ensureSyncStatusBanner();
  if (!(banner instanceof HTMLElement)) {
    return;
  }
  banner.className = `sync-status-banner ${status}`;
  const fallback = status === "offline"
    ? "Offline mode. Changes stay on this device until network returns."
    : status === "offline-pending"
      ? "Offline mode. Changes are saved and waiting to sync."
      : status === "syncing"
        ? "Network detected. Syncing changes..."
        : status === "pending"
          ? "Changes saved locally. Waiting to sync."
          : "All changes synced.";
  banner.textContent = message || fallback;
}

async function registerOfflineSupport() {
  if (!("serviceWorker" in navigator)) {
    return;
  }
  if (!/^https?:$/i.test(String(window.location.protocol || ""))) {
    return;
  }
  try {
    await navigator.serviceWorker.register("./sw.js");
  } catch (_) {
    // Keep the app running without service worker support.
  }
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    const parsed = JSON.parse(raw);
    parsed.settings = normalizeSettings(parsed.settings);
    parsed.users = normalizeUsers(mergeRequiredUsers(parsed.users || []), parsed.settings);
    parsed.cases = normalizeCases(parsed.cases || []);
    parsed.appointments = normalizeAppointments(Array.isArray(parsed.appointments) ? parsed.appointments : []);
    parsed.smsOutbox = normalizeSmsOutbox(Array.isArray(parsed.smsOutbox) ? parsed.smsOutbox : []);
    parsed.deviceHeartbeats = normalizeDeviceHeartbeats(Array.isArray(parsed.deviceHeartbeats) ? parsed.deviceHeartbeats : []);
    parsed.analytics = normalizeAnalytics(Array.isArray(parsed.analytics) ? parsed.analytics : []);
    parsed.trainings = normalizeTrainings(Array.isArray(parsed.trainings) ? parsed.trainings : seedTrainings());
    parsed.trainingMaterials = Array.isArray(parsed.trainingMaterials) ? parsed.trainingMaterials : seedTrainingMaterials();
    parsed.trainingVideos = Array.isArray(parsed.trainingVideos) ? parsed.trainingVideos : [];
    parsed.trainingSubmissions = Array.isArray(parsed.trainingSubmissions) ? parsed.trainingSubmissions : [];
    parsed.trainingCompletions = normalizeTrainingCompletions(Array.isArray(parsed.trainingCompletions) ? parsed.trainingCompletions : []);
    parsed.discussionRooms = normalizeDiscussionRooms(Array.isArray(parsed.discussionRooms) ? parsed.discussionRooms : []);
    parsed.trainingSimulations = normalizeSimpleDatedRecords(Array.isArray(parsed.trainingSimulations) ? parsed.trainingSimulations : []);
    parsed.microLearningProgress = normalizeSimpleDatedRecords(Array.isArray(parsed.microLearningProgress) ? parsed.microLearningProgress : []);
    parsed.trainingCertificates = normalizeSimpleDatedRecords(Array.isArray(parsed.trainingCertificates) ? parsed.trainingCertificates : []);
    parsed.trainingUpdates = Array.isArray(parsed.trainingUpdates) ? parsed.trainingUpdates : seedTrainingUpdates();
    parsed.successStories = normalizeSuccessStories(Array.isArray(parsed.successStories) ? parsed.successStories : []);
    parsed.staffReports = Array.isArray(parsed.staffReports) ? parsed.staffReports : [];
    parsed.archiveAccessRequests = Array.isArray(parsed.archiveAccessRequests) ? parsed.archiveAccessRequests : [];
    parsed.assignmentSubmissions = Array.isArray(parsed.assignmentSubmissions) ? parsed.assignmentSubmissions : [];
    parsed.notifications = Array.isArray(parsed.notifications) ? parsed.notifications : [];
    parsed.trainingMaterials = removeExpiredMaterials(parsed.trainingMaterials);
    parsed.staffReports = removeExpiredApprovedReports(parsed.staffReports);
    const stickySessionUserId = String(localStorage.getItem(SESSION_USER_KEY) || "").trim();
    if (stickySessionUserId) {
      parsed.sessionUserId = stickySessionUserId;
    }
    persistStateToLocal(parsed);
    return parsed;
  }

  const seeded = {
    users: mergeRequiredUsers([
      { id: "u1", username: "officer.nairobi", password: "nepas123", name: "Alex Mwangi", role: "Assessment Officer", county: "Nairobi County", cluster: "Cluster 1" },
      { id: "u2", username: "supervisor.cluster1", password: "nepas123", name: "Grace Atieno", role: "Cluster Supervisor", county: "Kiambu County", cluster: "Cluster 1" }
    ]),
    sessionUserId: null,
    sequence: 4,
    cases: [
      makeSeedCase("NEP-2026-0001", "Brian K.", 10, "Nairobi County", "Cluster 1", "School", "Lucy K.", "assessment", 4, "moderate", "Structured Intervention"),
      makeSeedCase("NEP-2026-0002", "Amina N.", 8, "Kiambu County", "Cluster 1", "Community", "Rashid N.", "escalation", 8, "severe", "Escalation Triggered"),
      makeSeedCase("NEP-2026-0003", "Daniel O.", 12, "Kilifi County", "Cluster 2", "Health Facility", "Janet O.", "followup", 3, "mild", "Community Support")
    ],
    appointments: [],
    smsOutbox: [],
    deviceHeartbeats: [],
    analytics: [],
    trainings: normalizeTrainings(seedTrainings()),
    trainingMaterials: seedTrainingMaterials(),
    trainingVideos: [],
    trainingSubmissions: [],
    trainingCompletions: [],
    discussionRooms: [],
    trainingSimulations: [],
    microLearningProgress: [],
    trainingCertificates: [],
    trainingUpdates: seedTrainingUpdates(),
    successStories: [],
    staffReports: [],
    archiveAccessRequests: [],
    assignmentSubmissions: [],
    notifications: [],
    settings: makeDefaultSettings(),
    activity: []
  };

  seeded.activity.push({
    ts: nowISO(),
    caseId: "NEP-2026-0002",
    action: "Seeded severe case awaiting review",
    user: "System"
  });

  persistStateToLocal(seeded);
  return seeded;
}

function loadPendingTwoFactor() {
  try {
    const raw = sessionStorage.getItem(PENDING_2FA_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return null;
    }
    if (!parsed.userId || !parsed.email || !parsed.code || !parsed.expiresAt) {
      return null;
    }
    if (Date.now() > Number(parsed.expiresAt || 0)) {
      sessionStorage.removeItem(PENDING_2FA_KEY);
      return null;
    }
    return parsed;
  } catch (_) {
    return null;
  }
}

function seedTrainings() {
  return [
    {
      id: "TR-001",
      title: "Inclusive Classroom Screening",
      status: "Ongoing",
      date: "2026-02-26",
      location: "Nairobi County Hall",
      audience: "Assessment Officers",
      trainer: "Prof Susannah Leppanen",
      notes: "Day 2 practical screening workshop.",
      updatedAt: nowISO()
    },
    {
      id: "TR-002",
      title: "Severe Case Escalation Readiness",
      status: "Upcoming",
      date: "2026-03-05",
      location: "Kiambu Training Center",
      audience: "Cluster Supervisors",
      trainer: "Prof Susannah Leppanen",
      notes: "Escalation decision matrix and referral pathways.",
      updatedAt: nowISO()
    },
    {
      id: "LIV-001",
      sessionType: "live",
      title: "Kilifi Live Screening Coaching",
      status: "Upcoming",
      date: "2026-03-24",
      startAt: "2026-03-24T09:00:00",
      endAt: "2026-03-24T10:00:00",
      durationMinutes: 60,
      location: "Virtual - NEPAS Live Room",
      county: "Kilifi County",
      audience: "Screeners",
      audienceKeys: ["identifier:screeners"],
      trainer: "Prof Susannah Leppanen",
      roomName: "nepas-kilifi-live-001",
      notes: "Live coaching for county-based screening teams with practical Q&A.",
      recordingLink: "",
      trainerArrivedAt: "",
      endedAt: "",
      participants: [],
      flaggedQuestions: [],
      reminders: { preSessionWhatsAppAt: "", postSessionWhatsAppAt: "" },
      feedbackResponses: [],
      updatedAt: nowISO()
    }
  ];
}

function normalizeTrainings(trainings) {
  return (Array.isArray(trainings) ? trainings : [])
    .filter((item) => item && typeof item === "object")
    .map((item) => {
      const sessionType = String(item.sessionType || "").trim().toLowerCase() === "live" ? "live" : "standard";
      const audienceKeys = normalizeTrainingAudienceKeys(item.audienceKeys || item.audienceKey || item.audience || []);
      const startAt = String(item.startAt || "").trim();
      const durationMinutes = Math.max(15, Number(item.durationMinutes || 60) || 60);
      const computedEndAt = startAt ? new Date(new Date(startAt).getTime() + durationMinutes * 60 * 1000).toISOString() : "";
      const delayState = item.delayState && typeof item.delayState === "object" ? item.delayState : {};
      return {
        id: String(item.id || `TR-${String(Date.now()).slice(-6)}`),
        sessionType,
        title: String(item.title || "Training Session").trim(),
        status: String(item.status || "Upcoming").trim() || "Upcoming",
        date: String(item.date || (startAt ? startAt.slice(0, 10) : "")).trim(),
        startAt,
        endAt: String(item.endAt || computedEndAt || "").trim(),
        durationMinutes,
        location: String(item.location || "").trim(),
        county: String(item.county || "").trim(),
        audience: getTrainingAudienceLabels(audienceKeys || item.audience || ""),
        audienceKeys,
        trainer: String(item.trainer || "Prof Susannah Leppanen").trim(),
        roomName: String(item.roomName || "").trim(),
        notes: String(item.notes || "").trim(),
        recordingLink: String(item.recordingLink || "").trim(),
        delayMode: !!item.delayMode || String(item.status || "").trim().toLowerCase() === "delayed",
        delayState: {
          enabledAt: String(delayState.enabledAt || "").trim(),
          holdMessageAt: String(delayState.holdMessageAt || "").trim(),
          lastActivityAt: String(delayState.lastActivityAt || "").trim(),
          nextActivityIndex: Number.isFinite(Number(delayState.nextActivityIndex)) ? Number(delayState.nextActivityIndex) : 0,
          currentActivityKey: String(delayState.currentActivityKey || "").trim(),
          promptLog: Array.isArray(delayState.promptLog)
            ? delayState.promptLog
                .filter((entry) => entry && typeof entry === "object")
                .map((entry) => ({
                  id: String(entry.id || `DL-${Math.random().toString(36).slice(2, 8)}`),
                  key: String(entry.key || "").trim(),
                  label: String(entry.label || "").trim(),
                  ts: String(entry.ts || nowISO()).trim()
                }))
            : [],
          pulseEntries: Array.isArray(delayState.pulseEntries)
            ? delayState.pulseEntries
                .filter((entry) => entry && typeof entry === "object")
                .map((entry) => ({
                  username: String(entry.username || "").trim().toLowerCase(),
                  name: String(entry.name || "").trim(),
                  county: String(entry.county || "").trim(),
                  word: String(entry.word || "").trim(),
                  ts: String(entry.ts || nowISO()).trim()
                }))
            : [],
          lieResponses: Array.isArray(delayState.lieResponses)
            ? delayState.lieResponses
                .filter((entry) => entry && typeof entry === "object")
                .map((entry) => ({
                  username: String(entry.username || "").trim().toLowerCase(),
                  name: String(entry.name || "").trim(),
                  county: String(entry.county || "").trim(),
                  answer: String(entry.answer || "").trim(),
                  correct: !!entry.correct,
                  ts: String(entry.ts || nowISO()).trim()
                }))
            : [],
          scenarioResponses: Array.isArray(delayState.scenarioResponses)
            ? delayState.scenarioResponses
                .filter((entry) => entry && typeof entry === "object")
                .map((entry) => ({
                  username: String(entry.username || "").trim().toLowerCase(),
                  name: String(entry.name || "").trim(),
                  county: String(entry.county || "").trim(),
                  text: String(entry.text || "").trim(),
                  mediaUrl: String(entry.mediaUrl || "").trim(),
                  ts: String(entry.ts || nowISO()).trim()
                }))
            : [],
          expertQuestions: Array.isArray(delayState.expertQuestions)
            ? delayState.expertQuestions
                .filter((entry) => entry && typeof entry === "object")
                .map((entry) => ({
                  id: String(entry.id || `Q-${Math.random().toString(36).slice(2, 8)}`),
                  username: String(entry.username || "").trim().toLowerCase(),
                  name: String(entry.name || "").trim(),
                  county: String(entry.county || "").trim(),
                  question: String(entry.question || "").trim(),
                  ts: String(entry.ts || nowISO()).trim()
                }))
            : []
        },
        trainerArrivedAt: String(item.trainerArrivedAt || "").trim(),
        endedAt: String(item.endedAt || "").trim(),
        participants: Array.isArray(item.participants)
          ? item.participants
              .filter((entry) => entry && typeof entry === "object")
              .map((entry) => ({
                username: String(entry.username || "").trim().toLowerCase(),
                name: String(entry.name || "").trim(),
                county: String(entry.county || "").trim(),
                joinedAt: String(entry.joinedAt || "").trim(),
                leftAt: String(entry.leftAt || "").trim(),
                lastSeenAt: String(entry.lastSeenAt || "").trim(),
                status: String(entry.status || "joined").trim(),
                dropReason: String(entry.dropReason || "").trim()
              }))
          : [],
        flaggedQuestions: Array.isArray(item.flaggedQuestions)
          ? item.flaggedQuestions
              .filter((entry) => entry && typeof entry === "object")
              .map((entry) => ({
                id: String(entry.id || `Q-${Math.random().toString(36).slice(2, 8)}`),
                by: String(entry.by || "").trim(),
                username: String(entry.username || "").trim().toLowerCase(),
                text: String(entry.text || "").trim(),
                ts: String(entry.ts || nowISO()).trim()
              }))
          : [],
        reminders: {
          preSessionWhatsAppAt: String(item?.reminders?.preSessionWhatsAppAt || item.preSessionWhatsAppAt || "").trim(),
          postSessionWhatsAppAt: String(item?.reminders?.postSessionWhatsAppAt || item.postSessionWhatsAppAt || "").trim()
        },
        feedbackResponses: Array.isArray(item.feedbackResponses)
          ? item.feedbackResponses
              .filter((entry) => entry && typeof entry === "object")
              .map((entry) => ({
                username: String(entry.username || "").trim().toLowerCase(),
                name: String(entry.name || "").trim(),
                rating: String(entry.rating || "").trim(),
                connection: String(entry.connection || "").trim(),
                notes: String(entry.notes || "").trim(),
                ts: String(entry.ts || nowISO()).trim()
              }))
          : [],
        updatedAt: String(item.updatedAt || nowISO()).trim()
      };
    });
}

function seedTrainingMaterials() {
  return [];
}

function seedTrainingUpdates() {
  return [
    {
      id: "UPD-001",
      message: "Week 1 training rollout started for Cluster 1 teams.",
      by: "Maxwel Papai",
      ts: nowISO()
    }
  ];
}

function makeDefaultSettings() {
  return {
    organization: {
      country: "Kenya",
      clusters: "2 counties per cluster supervisor",
      levels: ["Country", "Cluster", "Counties", "Sub-Counties", "Facilities", "Community Units"]
    },
    caseManagement: {
      stages: ["Client Identification", "Onboarding", "Assessment", "Intervention", "Escalation", "Follow-Up", "Closed"],
      caseIdFormat: "NEP-YYYY-0001",
      defaultAssignment: "County + Cluster based",
      escalationRule: "Severe composite score -> Direct referral",
      followupIntervalDays: 14
    },
    assessment: {
      tools: ["MCHAT", "DSM criteria", "Developmental milestones", "Behavioral checklists"],
      severeThreshold: 12,
      moderateThreshold: 7
    },
    referral: {
      severePath: "Refer to Specialist",
      moderatePath: "County Assessment Team",
      institutions: ["County Referral Hospitals", "Therapists", "Specialists", "NGOs"],
      neurodevelopmentSpecialist: "Prof Susannah Leppanen",
      medicalSpecialist: "Dr Caleb Barasa",
      nationalReferralCenter: "Neurowell Center of Excellence, Nairobi",
      nationalReferralDescription: "Highly specialized center for advanced neurodevelopmental diagnostics, complex cases, multidisciplinary case review, EEG support, and high clinical and ethical standards."
    },
    notifications: {
      severeCaseSms: true,
      weeklyReportEmail: true,
      inAppAlerts: true
    },
    privacy: {
      countyScopedData: true,
      nationalViewAll: true,
      retentionDays: 3650
    },
    customization: {
      systemName: "NEPAS",
      theme: "Blue"
    },
    reportsConfig: {
      periods: ["Weekly", "Monthly", "Quarterly"],
      exports: ["PDF", "Excel", "CSV"]
    },
    logistics: {
      storageLimitMb: 1024,
      storageAlertThresholdPct: 80,
      kitAlertThresholdDays: 14,
      warehouseEmail: "",
      assessmentKitStock: Object.fromEntries(OPERATING_COUNTIES.map((county) => [county, 25]))
    },
    security: {
      twoFactorRequired: true,
      minPasswordLength: 8,
      maxLoginAttempts: 5,
      requireUppercase: true,
      requireNumber: true,
      requireSymbol: true
    },
    departments: [
      "Administration",
      "Core Team",
      "Clinical Services",
      "Social Work",
      "Counselling",
      "Regional Coordination",
      "Referral Services",
      "Caregiver Support",
      "Child Protection",
      "Education",
      "ICT",
      "Human Resources",
      "Security",
      "Operations"
    ],
    trainingIdentifiers: [
      "CHPs",
      "Screeners",
      "Educators",
      "Trainees (External students)"
    ],
    customRoles: []
  };
}

function normalizeSettings(settings) {
  const merged = { ...makeDefaultSettings(), ...(settings || {}) };
  merged.departments = Array.isArray(settings?.departments)
    ? [...new Set([
        ...makeDefaultSettings().departments,
        ...settings.departments
          .map((department) => String(department || "").trim())
          .filter(Boolean)
      ])]
    : makeDefaultSettings().departments.slice();
  merged.trainingIdentifiers = Array.isArray(settings?.trainingIdentifiers)
    ? [...new Set([
        ...makeDefaultSettings().trainingIdentifiers,
        ...settings.trainingIdentifiers
          .map((identifier) => String(identifier || "").trim())
          .filter(Boolean)
      ])]
    : makeDefaultSettings().trainingIdentifiers.slice();
  merged.logistics = {
    ...makeDefaultSettings().logistics,
    ...(settings?.logistics || {}),
    assessmentKitStock: {
      ...makeDefaultSettings().logistics.assessmentKitStock,
      ...((settings?.logistics && settings.logistics.assessmentKitStock) || {})
    }
  };
  merged.customRoles = Array.isArray(settings?.customRoles)
    ? settings.customRoles
        .filter((role) => role && typeof role === "object")
        .map((role) => ({
          name: String(role.name || "").trim(),
          permissions: Array.isArray(role.permissions)
            ? role.permissions.filter((view) => VIEWS.some((item) => item.key === view))
            : []
        }))
        .filter((role) => role.name.length > 0)
    : [];
  merged.referral = {
    ...makeDefaultSettings().referral,
    ...(settings?.referral || {})
  };
  return merged;
}

function defaultDepartmentForUser(user) {
  const username = String(user?.username || "").trim().toLowerCase();
  const role = String(user?.role || "").trim();

  if (["maxwel.papai", "steve.wafula"].includes(username) || role === "Super Admin") return "Administration";
  if (role === "Core Team") return "Core Team";
  if (role === "Assessment Officer") return "Clinical Services";
  if (role === "Screening Officer") return "Social Work";
  if (role === "Intervention Officer") return "Clinical Services";
  if (role === "Follow-Up Team") return "Counselling";
  if (role === "Cluster Supervisor") return "Regional Coordination";
  if (role === "Referral Officer") return "Referral Services";
  if (role === "Caregiver Welfare Lead") return "Caregiver Support";
  if (role === "Child Protection Lead") return "Child Protection";
  if (role === "Education Lead") return "Education";
  if (role === "ICT Officer") return "ICT";
  if (role === "HR Supervisor") return "Human Resources";
  if (role === "Security Officer") return "Security";
  if (role === "External Trainee") return "Operations";
  return "Operations";
}

function defaultTrainingIdentifierForUser(user) {
  const role = String(user?.role || "").trim();
  if (role === "Education Lead") return "Educators";
  if (role === "Assessment Officer" || role === "Clinician / Assessor" || role === "Screening Officer") return "Screeners";
  if (role === "External Trainee") return "Trainees (External students)";
  return "";
}

function normalizeTrainingIdentifier(value) {
  const raw = String(value || "").trim();
  const key = raw.toLowerCase();
  const map = {
    "chp": "CHPs",
    "chps": "CHPs",
    "screener": "Screeners",
    "screeners": "Screeners",
    "educator": "Educators",
    "educators": "Educators",
    "trainee (external student)": "Trainees (External students)",
    "trainees (external students)": "Trainees (External students)",
    "external trainee": "Trainees (External students)"
  };
  return map[key] || raw;
}

function mergeRequiredUsers(existingUsers) {
  const cleanedUsers = existingUsers.filter((user) => user.username !== "core.team");
  const requiredUsers = [
    { id: "u1", username: "officer.nairobi", password: "nepas123", name: "Alex Mwangi", email: "officer.nairobi@nepas.local", role: "Assessment Officer", county: "Nairobi County", cluster: "Cluster 1" },
    { id: "u2", username: "supervisor.cluster1", password: "nepas123", name: "Grace Atieno", email: "supervisor.cluster1@nepas.local", role: "Cluster Supervisor", county: "Kiambu County", cluster: "Cluster 1", assignedCounties: ["Kiambu County"] },
    { id: "u3", username: "maxwel.papai", password: "nepas123", name: "Maxwel Papai", email: "thepreciousmaxwell@gmail.com", role: "Super Admin", county: "National", cluster: "HQ" },
    { id: "u4", username: "susannah.leppanen", password: "nepas123", name: "Prof Susannah Leppanen", email: "susannaholepannen@gmail.com", role: "Core Team", county: "National", cluster: "HQ" },
    { id: "u5", username: "pascalia.papai", password: "nepas123", name: "Pascalia Papai", email: "pascalia.papai@gmail.com", role: "Core Team", county: "National", cluster: "HQ" },
    { id: "u6", username: "simon.kamar", password: "nepas123", name: "Simon Kamar", email: "simonkamar371@gmail.com", role: "Core Team", county: "National", cluster: "HQ" },
    { id: "u32", username: "justus.musyoka", password: "nepas123", name: "Dr Justus Musyoka", email: "doctormusyoka@gmail.com", role: "Core Team", county: "National", cluster: "HQ" },
    { id: "u7", username: "caleb.barasa", password: "nepas123", name: "Dr Caleb Barasa", email: "barasacaleb6@gmail.com", role: "Referral Officer", county: "Busia County", cluster: "Cluster 1" },
    { id: "u8", username: "musa.lepose", password: "nepas123", name: "Musa Lepose", email: "leyianmusa17@gmail.com", role: "Referral Officer", county: "Nairobi County", cluster: "Cluster 1" },
    { id: "u9", username: "scovia.ngecho", password: "nepas123", name: "Scovia Ngecho", email: "kabusingescovia@gmail.com", role: "Caregiver Welfare Lead", county: "Kisii County", cluster: "Cluster 2" },
    { id: "u10", username: "silas.osheyo", password: "nepas123", name: "Silas Osheyo", email: "silasosheyo@gmail.com", role: "Child Protection Lead", county: "Bungoma County", cluster: "Cluster 1" },
    { id: "u11", username: "elizabeth.amoit", password: "nepas123", name: "Elizabeth Amoit", email: "liz.andambi.zil24@gmail.com", role: "Education Lead", county: "Transnzoia County", cluster: "Cluster 1" },
    { id: "u12", username: "steve.wafula", password: "nepas123", name: "Steve Wafula", email: "alfysteve26@gmail.com", role: "ICT Officer", county: "National", cluster: "HQ" },
    { id: "u13", username: "rosemary.omunyu", password: "nepas123", name: "Rosemary Omunyu", email: "rosemaryomunyu@gmail.com", role: "HR Supervisor", county: "National", cluster: "HQ" },
    { id: "u14", username: "lilian.iseren", password: "nepas123", name: "Lilian Iseren", email: "lilianjoan96@gmail.com", role: "Cluster Supervisor", county: "Bungoma County", cluster: "Cluster 1", assignedCounties: ["Bungoma County", "Transnzoia County"] },
    { id: "u15", username: "wilson.nalwa", password: "nepas123", name: "Wilson Nalwa", email: "wilsonnalwa37@gmail.com", role: "Cluster Supervisor", county: "Busia County", cluster: "Cluster 1", assignedCounties: ["Busia County", "Kakamega County"] },
    { id: "u16", username: "hudson.obembi", password: "nepas123", name: "Hudson Obembi", email: "hudobembi@gmail.com", role: "Cluster Supervisor", county: "Migori County", cluster: "Cluster 2", assignedCounties: ["Migori County", "Kisii County"] },
    { id: "u17", username: "winnie.adeke", password: "nepas123", name: "Winnie Adeke", email: "winnadeke1@gmail.com", role: "Cluster Supervisor", county: "Nandi County", cluster: "Cluster 2", assignedCounties: ["Nandi County", "Kericho County"] },
    { id: "u18", username: "vincent.maniagi", password: "nepas123", name: "Vincent Maniagi", email: "vinnieand18@gmail.com", role: "Cluster Supervisor", county: "Bomet County", cluster: "Cluster 2", assignedCounties: ["Bomet County", "Nakuru County"] },
    { id: "u19", username: "steve.njoroge", password: "nepas123", name: "Steve Njoroge", email: "snjoroge8140@gmail.com", role: "Cluster Supervisor", county: "Muranga County", cluster: "Cluster 3", assignedCounties: ["Muranga County", "Kitui County"] },
    { id: "u20", username: "mariam.maulid", password: "nepas123", name: "Mariam Maulid", email: "mariammtama@gmail.com", role: "Cluster Supervisor", county: "Kwale County", cluster: "Cluster 4", assignedCounties: ["Kwale County", "Kilifi County"] },
    { id: "u21", username: "dominic.koech", password: "nepas123", name: "Dominic Koech", email: "koechy44@gmail.com", role: "Cluster Supervisor", county: "Nairobi County", cluster: "Cluster 3", assignedCounties: ["Nairobi County", "Machakos County", "Makueni County"], canViewAllReferrals: true },
    { id: "u22", username: "yvonne.shira", password: "nepas123", name: "Yvonne Shira", email: "shiraamco@gmail.com", role: "Cluster Supervisor", county: "Nairobi County", cluster: "Cluster 3", assignedCounties: ["Nairobi County", "Kajiado County", "Taita Taveta County"], escortOfficer: true },
    { id: "u23", username: "chalean.isabella", password: "nepas123", name: "Chalean Isabella", email: "ca.andambi.ch01@gmail.com", role: "ICT Officer", county: "National", cluster: "HQ" },
    { id: "u24", username: "levi.ipala", password: "nepas123", name: "Levi Ipala", email: "ipalalevi1@gmail.com", role: "ICT Officer", county: "National", cluster: "HQ" },
    { id: "u33", username: "eliud.ojala", password: "nepas123", name: "Eliud Ojala", email: "ojala0722530258@gmail.com", role: "Security Officer", county: "National", cluster: "HQ" }
  ];

  const byUsername = new Map(cleanedUsers.map((user) => [user.username, user]));
  requiredUsers.forEach((user) => {
    const existing = byUsername.get(user.username);
    if (!existing) {
      byUsername.set(user.username, { ...user, mustChangePassword: true });
      return;
    }

    byUsername.set(user.username, {
      ...user,
      ...existing,
      mustChangePassword: existing.mustChangePassword !== false
    });

    if (user.username === "eliud.ojala") {
      const merged = byUsername.get(user.username);
      byUsername.set(user.username, {
        ...merged,
        role: "Security Officer",
        county: "National",
        cluster: "HQ"
      });
    }
  });

  return Array.from(byUsername.values());
}

function makeSeedCase(caseId, clientName, age, county, cluster, source, caregiver, stage, score, severity, recommendation) {
  const defaultEscalation = severity === "severe" ? "External Referral" : "Not Required";
  const isReferral = severity === "severe";
  return {
    caseId,
    createdByUsername: "system",
    createdByName: "System",
    clientName,
    age,
    contactPhone: "",
    county: normalizeCounty(county),
    cluster,
    source,
    caregiver,
    notes: "",
    stage,
    score,
    severity,
    recommendation,
    escalationStatus: defaultEscalation,
    referralFacility: isReferral ? defaultFacilityForCounty(county) : "",
    escortStatus: isReferral ? "Pending Escort" : "Not Applicable",
    referralTimeline: isReferral ? [{ ts: nowISO(), status: "External Referral", by: "System" }] : [],
    arrivedAt: "",
    referralClosedAt: "",
    reviewer: "",
    followups: [],
    interventions: [],
    support: [],
    registeredAt: nowISO(),
    createdAt: nowISO(),
    updatedAt: nowISO()
  };
}

function saveState() {
  persistStateToLocal(state);
  persistPendingTwoFactor();
  const sessionId = String(state.sessionUserId || "").trim();
  if (sessionId) {
    localStorage.setItem(SESSION_USER_KEY, sessionId);
  } else {
    localStorage.removeItem(SESSION_USER_KEY);
  }
  lastLocalWriteAt = Date.now();
  hasPendingLocalChanges = true;
  updateSyncStatusBanner(browserSeemsOnline() ? "pending" : "offline-pending");
  scheduleServerSync();
}

function persistStateToLocal(source) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(source));
    return true;
  } catch (error) {
    if (!isQuotaExceeded(error)) {
      throw error;
    }
  }

  // Fallback for browsers with strict localStorage quota: remove heavy base64 payloads.
  const compact = buildCompactState(source);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
    return true;
  } catch (_) {
    // Last-resort: keep app running in-memory even if local persistence fails.
    return false;
  }
}

function persistPendingTwoFactor() {
  try {
    if (!pendingTwoFactor) {
      sessionStorage.removeItem(PENDING_2FA_KEY);
      return;
    }
    sessionStorage.setItem(PENDING_2FA_KEY, JSON.stringify(pendingTwoFactor));
  } catch (_) {
    // Keep auth flow functional even if session storage is unavailable.
  }
}

function isQuotaExceeded(error) {
  return !!error && (
    error.name === "QuotaExceededError"
    || error.code === 22
    || String(error.message || "").toLowerCase().includes("quota")
  );
}

function buildCompactState(source) {
  const clone = JSON.parse(JSON.stringify(source || {}));
  if (Array.isArray(clone.assignmentSubmissions)) {
    clone.assignmentSubmissions = clone.assignmentSubmissions.map((item) => {
      const copy = { ...item };
      if (!copy.deletedAt && copy.fileData && String(copy.fileData).startsWith("data:")) {
        copy.fileData = "";
        copy.fileDataStripped = true;
      }
      return copy;
    });
  }
  if (Array.isArray(clone.trainingMaterials)) {
    clone.trainingMaterials = clone.trainingMaterials.map((item) => {
      const copy = { ...item };
      if (copy.fileData && String(copy.fileData).startsWith("data:")) {
        copy.fileData = "";
        copy.fileDataStripped = true;
      }
      return copy;
    });
  }
  if (Array.isArray(clone.trainingSubmissions)) {
    clone.trainingSubmissions = clone.trainingSubmissions.map((item) => {
      const copy = { ...item };
      if (!copy.deletedAt && copy.fileData && String(copy.fileData).startsWith("data:")) {
        copy.fileData = "";
        copy.fileDataStripped = true;
      }
      return copy;
    });
  }
  if (Array.isArray(clone.staffReports)) {
    clone.staffReports = clone.staffReports.map((item) => {
      const copy = { ...item };
      if (!copy.deletedAt && copy.fileData && String(copy.fileData).startsWith("data:")) {
        copy.fileData = "";
        copy.fileDataStripped = true;
      }
      return copy;
    });
  }
  if (Array.isArray(clone.successStories)) {
    clone.successStories = clone.successStories.map((item) => {
      const copy = { ...item };
      if (copy.audioData && String(copy.audioData).startsWith("data:")) {
        copy.audioData = "";
        copy.audioDataStripped = true;
      }
      return copy;
    });
  }
  if (Array.isArray(clone.activity) && clone.activity.length > 600) {
    clone.activity = clone.activity.slice(-600);
  }
  return clone;
}

function getCurrentUser() {
  return state.users.find((user) => user.id === state.sessionUserId) || null;
}

function hasAccess(view) {
  const user = getCurrentUser();
  if (!user) {
    return false;
  }

  if (view === "referral") {
    return canAccessReferralTracking(user);
  }

  if (view === "support") {
    return canAccessSupport(user);
  }

  const permissions = getRolePermissionsMap()[user.role] || [];
  return permissions.includes(view);
}

function isTrainingOnlyUser(user) {
  if (!user) {
    return false;
  }
  const permissions = getRolePermissionsMap()[user.role] || [];
  return permissions.length === 1 && permissions[0] === "training";
}

function canAccessReferralTracking(user) {
  if (!user) {
    return false;
  }
  const username = String(user.username || "").trim().toLowerCase();
  if (user.role === "Core Team") {
    return true;
  }
  return ["caleb.barasa", "musa.lepose", "dominic.koech"].includes(username);
}

function canUpdateReferralStatus(user) {
  if (!user) {
    return false;
  }
  return String(user.username || "").trim().toLowerCase() === "yvonne.shira";
}

function getReferralTrackingCases(user) {
  if (!canAccessReferralTracking(user)) {
    return [];
  }
  if (user.role === "Core Team") {
    return state.cases.filter((c) => c.escalationStatus === "External Referral" || (c.referralTimeline || []).length > 0 || c.referralClosedAt);
  }
  const username = String(user.username || "").trim().toLowerCase();
  if (username === "dominic.koech") {
    return state.cases.filter((c) => c.escalationStatus === "External Referral" || (c.referralTimeline || []).length > 0 || c.referralClosedAt);
  }
  return state.cases.filter((c) => {
    const reviewerName = String(c.reviewer || "").trim().toLowerCase();
    return reviewerName === String(user.name || "").trim().toLowerCase()
      || reviewerName === username
      || (c.escalationStatus === "External Referral" && isAllowedReferralOfficerUsername(username));
  });
}

function renderApp() {
  if (shouldDeferInteractiveRender()) {
    scheduleDeferredInteractiveRender();
    return;
  }
  const user = getCurrentUser();

  if (!user) {
    document.body.classList.remove("authenticated");
    document.body.classList.remove("training-only-mode");
    authSection.hidden = false;
    authSection.style.display = "grid";
    appSection.hidden = true;
    appSection.style.display = "";
    if (firstPasswordSection) firstPasswordSection.hidden = true;
    if (workspaceSection) workspaceSection.hidden = false;
    if (pendingTwoFactor) {
      setTwoFactorMode(true, pendingTwoFactor.email);
    } else {
      setTwoFactorMode(false);
    }
    return;
  }

  document.body.classList.add("authenticated");
  authSection.hidden = true;
  authSection.style.display = "none";
  appSection.hidden = false;
  appSection.style.display = "";
  const trainingOnlyMode = isTrainingOnlyUser(user);
  document.body.classList.toggle("training-only-mode", trainingOnlyMode);
  sessionName.textContent = user.name;
  sessionRole.textContent = `${user.role} | ${user.cluster}`;

  const requirePasswordChange = user.mustChangePassword !== false;
  if (firstPasswordSection) {
    firstPasswordSection.hidden = !requirePasswordChange;
  }
  if (workspaceSection) {
    workspaceSection.hidden = requirePasswordChange;
  }
  if (requirePasswordChange) {
    return;
  }

  const competencyBefore = Number(user.competencyScore || 0);
  const mentorBefore = String(user.mentorTier || "");
  updateMentorTier(user);
  if (competencyBefore !== Number(user.competencyScore || 0) || mentorBefore !== String(user.mentorTier || "")) {
    saveState();
  }

  renderNotifications(user);

  const allowedViews = VIEWS.filter((view) => hasAccess(view.key));
  if (getRequestedLiveSessionId() && allowedViews.some((view) => view.key === "training")) {
    activeView = "training";
    trainingTabKey = "overview";
  }
  if (getRequestedReferralToken() && allowedViews.some((view) => view.key === "referral")) {
    activeView = "referral";
  }
  if (!allowedViews.some((view) => view.key === activeView)) {
    activeView = allowedViews[0]?.key || "dashboard";
  }
  const trainingFullscreenMode = activeView === "training";
  document.body.classList.toggle("training-fullscreen-mode", trainingFullscreenMode);

  navTabs.innerHTML = renderSidebarNavigation(allowedViews, activeView);
  navTabs.hidden = trainingOnlyMode || trainingFullscreenMode;
  const pipelineSection = flowGrid ? flowGrid.closest(".pipeline") : null;
  if (pipelineSection instanceof HTMLElement) {
    pipelineSection.hidden = trainingOnlyMode || activeView === "training";
  }

  renderIntakeCountyOptions(user);
  renderIntakeFacilityOptions(user);
  renderIntakeLocationOptions(user);
  safeRender("flow", renderFlow);
  safeRender("dashboard", renderDashboard);
  safeRender("intake", renderIntake);
  safeRender("assessment", renderAssessment);
  safeRender("intervention", renderIntervention);
  safeRender("escalation", renderEscalation);
  safeRender("followup", renderFollowup);
  safeRender("support", renderSupport);
  safeRender("training", renderTraining);
  safeRender("referral", renderReferralTracking);
  safeRender("intelligence", renderIntelligence);
  safeRender("reports", renderReports);
  safeRender("settings", renderSettings);
  renderVisibleView();
  if (activeView !== "training") {
    closeTrainingVideoPlayer();
    closeLiveTrainingSessionPanel();
  }
  if (activeView !== "intake") {
    closeIntakeScreeningModal();
  }
  if (activeView !== "assessment") {
    closeAssessmentInasModal();
  }
  setDefaultIntakeDateTime();
}

function scheduleDeferredInteractiveRender(delayMs = 450) {
  if (deferredInteractiveRenderTimer) {
    clearTimeout(deferredInteractiveRenderTimer);
  }
  deferredInteractiveRenderTimer = setTimeout(() => {
    deferredInteractiveRenderTimer = null;
    renderAppIfIdle();
  }, delayMs);
}

function bindTabNavigation() {
  if (!navTabs) {
    return;
  }
  navTabs.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }
    const button = target.closest(".tab");
    if (!button) {
      return;
    }
    const nextView = button.dataset.view || "dashboard";
    activeView = nextView;
    renderApp();
  });
}

function renderSidebarNavigation(allowedViews, currentView) {
  const allowedByKey = new Map(allowedViews.map((v) => [v.key, v]));
const iconByKey = {
    dashboard: "â—¼",
    intake: "â€º",
    assessment: "â€º",
    intervention: "â€º",
    followup: "â€º",
    escalation: "^",
    support: "â¤",
    referral: "âŒ‚",
    training: "â—”",
    reports: "â–¤",
    settings: "âš™"
  };
	  const groups = [
	    ["dashboard"],
	    ["intake", "assessment", "intervention", "followup", "escalation"],
	    ["support", "referral"],
	    ["training", "intelligence", "reports", "settings"]
	  ];

  const groupHtml = groups
    .map((group, idx) => {
      const buttons = group
        .filter((key) => allowedByKey.has(key))
        .map((key) => {
          const view = allowedByKey.get(key);
          const icon = iconByKey[key] || "â€¢";
          const isActive = key === currentView;
          const itemClass = ["tab", "side-tab", key, isActive ? "active" : ""].join(" ").trim();
          return `<button class="${itemClass}" data-view="${view.key}" type="button"><span class="side-icon">${icon}</span><span>${view.label}</span></button>`;
        })
        .join("");
      if (!buttons) {
        return "";
      }
      const heading = idx === 1 ? `<p class="side-section">Case Management</p>` : "";
      const divider = idx > 0 ? `<div class="side-sep"></div>` : "";
      return `${divider}${heading}${buttons}`;
    })
    .join("");

  return groupHtml;
}

function renderSettings() {
  const user = getCurrentUser();
  if (!settingsMenu || !settingsContent || !user) {
    return;
  }

  state.settings = normalizeSettings(state.settings);
  const canAdmin = canManageUsers(user);
  const sections = getSettingsSectionsForUser(user, canAdmin);
  if (!sections.some((s) => s.key === settingsViewKey)) {
    settingsViewKey = sections[0]?.key || "users";
  }

  settingsMenu.innerHTML = sections
    .map((s) => `<button type="button" class="tab ${settingsViewKey === s.key ? "active" : ""}" data-settings-key="${s.key}">${s.label}</button>`)
    .join("");
  settingsMenu.querySelectorAll("[data-settings-key]").forEach((button) => {
    button.addEventListener("click", () => {
      settingsViewKey = String(button.getAttribute("data-settings-key") || "users");
      renderApp();
    });
  });

  settingsContent.innerHTML = renderSettingsContent(settingsViewKey, user, canAdmin);
  bindSettingsActions(user, canAdmin);
}

function getSettingsSectionsForUser(user, canAdmin) {
  const base = [
    { key: "organization", label: "Organization Structure" },
    { key: "caseManagement", label: "Case Management" },
    { key: "assessmentTools", label: "Assessment Tools" },
    { key: "referralNetwork", label: "Referral Network" },
    { key: "notifications", label: "Notifications" },
    { key: "dataPrivacy", label: "Data Privacy" },
    { key: "reportsConfig", label: "Reports Configuration" },
    { key: "aiAssistant", label: "AI Assistant" },
    { key: "security", label: "Security" }
  ];
  if (canAdmin) {
    return [
      { key: "users", label: "Users" },
      { key: "roles", label: "Roles & Permissions" },
      { key: "accessControl", label: "Access Control" },
      ...base,
      { key: "systemLogs", label: "System Logs" }
    ];
  }
  if (canApproveStaffReports(user)) {
    return [...base, { key: "systemLogs", label: "System Logs" }];
  }
  return base;
}

function renderSettingsContent(key, user, canAdmin) {
  const s = state.settings || makeDefaultSettings();
  const rolePermissions = getRolePermissionsMap();
  const canCreateUsers = canSuperAdmin(user);
  if (key === "users") {
    return `<h4>User & Role Management</h4>
      <p class="muted">Assign roles, departments, training identifiers, activate/deactivate users, reset passwords, and assign county/facility.</p>
      ${canCreateUsers ? `<section class="panel">
        <h5>Departments</h5>
        <form id="createDepartmentForm" class="form-grid">
          <label>Department Name<input name="departmentName" required /></label>
          <button class="btn secondary" type="submit">Add Department</button>
        </form>
        <div class="table-wrap"><table><thead><tr><th>Department</th><th>Assigned Staff</th><th>Action</th></tr></thead>
        <tbody>${getDepartmentDirectory(s, state.users).map((department) => {
          const assignedCount = state.users.filter((u) => String(u.department || defaultDepartmentForUser(u)).trim() === department).length;
          const isDefault = makeDefaultSettings().departments.includes(department);
          return `<tr>
            <td>${escapeHtml(department)}</td>
            <td>${assignedCount}</td>
            <td>${canCreateUsers && !isDefault ? `<button class="btn ghost" type="button" data-action="remove-department" data-department="${escapeAttr(department)}">Remove</button>` : "-"}</td>
          </tr>`;
        }).join("")}</tbody></table></div>
      </section>` : ""}
      ${canCreateUsers ? `<section class="panel">
        <h5>Training Identifiers</h5>
        <div class="table-wrap"><table><thead><tr><th>Identifier</th><th>Assigned Users</th></tr></thead>
        <tbody>${getTrainingIdentifierDirectory(s, state.users).map((identifier) => `<tr>
          <td>${escapeHtml(identifier)}</td>
          <td>${state.users.filter((u) => String(u.trainingIdentifier || "").trim() === identifier).length}</td>
        </tr>`).join("")}</tbody></table></div>
      </section>` : ""}
      ${canCreateUsers ? `<form id="createUserForm" class="form-grid">
        <input type="hidden" name="accountType" value="staff" />
        <label>Full Name<input name="name" value="${escapeAttr(getSettingsDraftValue("createUser", "name", ""))}" required /></label>
        <label>Username<input name="username" value="${escapeAttr(getSettingsDraftValue("createUser", "username", ""))}" required /></label>
        <label>Email<input name="email" type="email" value="${escapeAttr(getSettingsDraftValue("createUser", "email", ""))}" required /></label>
        <label>WhatsApp Number<input name="whatsapp" type="tel" value="${escapeAttr(getSettingsDraftValue("createUser", "whatsapp", ""))}" placeholder="07... or 254..." /></label>
        <label>Role
          <select name="role" required>${Object.keys(rolePermissions).filter((r) => !["Referral Officer", "External Trainee"].includes(r)).map((r) => `<option value="${r}" ${getSettingsDraftValue("createUser", "role", "Assessment Officer") === r ? "selected" : ""}>${r}</option>`).join("")}</select>
        </label>
        <label>Department
          <select name="department" required>${renderDepartmentOptionsHtml(getSettingsDraftValue("createUser", "department", defaultDepartmentForUser({ role: getSettingsDraftValue("createUser", "role", "Assessment Officer") })))}</select>
        </label>
        <label>Training Identifier
          <select name="trainingIdentifier">${renderTrainingIdentifierOptionsHtml(getSettingsDraftValue("createUser", "trainingIdentifier", defaultTrainingIdentifierForUser({ role: getSettingsDraftValue("createUser", "role", "Assessment Officer") })))}</select>
        </label>
        <label>County
          <select name="county">${renderCountyOptionsHtml(getSettingsDraftValue("createUser", "county", "Nairobi County"))}</select>
        </label>
        <label>Facility
          <select name="facility">${renderFacilityOptionsHtml(getSettingsDraftValue("createUser", "county", "Nairobi County"), getSettingsDraftValue("createUser", "facility", ""))}</select>
        </label>
        <label>Temporary Password<input name="password" type="text" value="${escapeAttr(getSettingsDraftValue("createUser", "password", "nepas123"))}" required /></label>
        <button class="btn primary" type="submit">Create User</button>
      </form>` : ""}
      ${canCreateUsers ? `<section class="panel">
        <h5>Non-Staff Training Accounts</h5>
        <form id="createExternalUserForm" class="form-grid">
          <input type="hidden" name="accountType" value="non-staff" />
          <input type="hidden" name="role" value="External Trainee" />
          <label>Full Name<input name="name" required /></label>
          <label>Username<input name="username" required /></label>
          <label>Email<input name="email" type="email" required /></label>
          <label>WhatsApp Number<input name="whatsapp" type="tel" placeholder="07... or 254..." /></label>
          <label>Department
            <select name="department" required>${renderDepartmentOptionsHtml("Operations")}</select>
          </label>
          <label>Training Identifier
            <select name="trainingIdentifier" required>${renderTrainingIdentifierOptionsHtml("Trainees (External students)")}</select>
          </label>
          <label>Temporary Password<input name="password" type="text" value="nepas123" required /></label>
          <button class="btn primary" type="submit">Create Training-Only Account</button>
        </form>
        <p class="muted">These accounts only access Training and can upload assignments there.</p>
      </section>` : ""}
      <div class="table-wrap"><table><thead><tr><th>Name</th><th>Username</th><th>Role</th><th>Department</th><th>Identifier</th><th>WhatsApp</th><th>Account Type</th><th>County</th><th>Facility</th><th>Status</th><th>Action</th></tr></thead>
      <tbody>${state.users.map((u) => `<tr>
        <td>${u.name}</td><td>${u.username}</td>
        <td>${canAdmin ? `<select data-user-role="${u.id}">${Object.keys(rolePermissions).filter((r) => r !== "Referral Officer" || isAllowedReferralOfficerUsername(u.username)).map((r) => `<option ${getUserEditDraft(u, "role", u.role) === r ? "selected" : ""}>${r}</option>`).join("")}</select>` : u.role}</td>
        <td>${canAdmin ? `<select data-user-department="${u.id}">${renderDepartmentOptionsHtml(getUserEditDraft(u, "department", u.department || defaultDepartmentForUser(u)))}</select>` : (u.department || "-")}</td>
        <td>${canAdmin ? `<select data-user-identifier="${u.id}">${renderTrainingIdentifierOptionsHtml(getUserEditDraft(u, "trainingIdentifier", u.trainingIdentifier || defaultTrainingIdentifierForUser(u)))}</select>` : (u.trainingIdentifier || "-")}</td>
        <td>${canAdmin ? `<input data-user-whatsapp="${u.id}" type="tel" value="${escapeAttr(getUserEditDraft(u, "whatsapp", u.whatsapp || ""))}" placeholder="07... or 254..." />` : (u.whatsapp || "-")}</td>
        <td>${u.accountType === "non-staff" ? "Non-Staff" : "Staff"}</td>
        <td>${canAdmin ? `<select data-user-county="${u.id}">${renderCountyOptionsHtml(getUserEditDraft(u, "county", u.county || ""))}</select>` : (u.county || "-")}</td>
        <td>${canAdmin ? `<select data-user-facility="${u.id}">${renderFacilityOptionsHtml(getUserEditDraft(u, "county", u.county || ""), getUserEditDraft(u, "facility", u.facility || ""))}</select>` : (u.facility || "-")}</td>
        <td>${u.active === false ? "Inactive" : "Active"}</td>
        <td>${canAdmin ? `<button class="btn ghost" type="button" data-action="toggle-user-active" data-user="${u.id}">${u.active === false ? "Activate" : "Deactivate"}</button>${canCreateUsers && !isRequiredSystemUser(u.username) ? ` <button class="btn danger" type="button" data-action="delete-user" data-user="${u.id}">Delete</button>` : ""}` : "-"}</td>
      </tr>`).join("")}</tbody></table></div>
      ${canAdmin ? `<button class="btn primary" type="button" data-action="save-user-settings">Save User Changes</button>` : ""}`;
  }
  if (key === "roles") {
    return `<h4>Roles & Permissions</h4>
      <p class="muted">Configured role templates.</p>
      ${canCreateUsers ? `<form id="createRoleForm" class="form-grid">
        <label>Role Name<input name="roleName" required /></label>
        <label>Copy Permissions From
          <select name="roleTemplate" required>${Object.keys(rolePermissions).map((r) => `<option value="${r}">${r}</option>`).join("")}</select>
        </label>
        <button class="btn primary" type="submit">Add Role</button>
      </form>` : ""}
      <div class="table-wrap"><table><thead><tr><th>Role</th><th>Views</th></tr></thead>
      <tbody>${Object.entries(rolePermissions).map(([role, views]) => `<tr><td>${role}${isCustomRole(role) && canCreateUsers ? ` <button class="btn ghost" type="button" data-action="remove-role" data-role="${role}">Remove</button>` : ""}</td><td>${views.join(", ")}</td></tr>`).join("")}</tbody></table></div>`;
  }
  if (key === "accessControl") {
    return `<h4>Access Control</h4><p class="muted">Defines geographic assignment by county/facility and role-based limits.</p>`;
  }
  if (key === "organization") {
    return `<h4>Organization Structure</h4><p>${s.organization.country} -> Cluster -> Counties -> Sub-Counties -> Facilities -> Community Units</p>`;
  }
  if (key === "caseManagement") {
    return `<h4>Case Management Settings</h4><p class="muted">Case ID format, stages, escalation and follow-up rules.</p>
      <ul><li>Case ID format: ${s.caseManagement.caseIdFormat}</li><li>Default assignment: ${s.caseManagement.defaultAssignment}</li><li>Escalation: ${s.caseManagement.escalationRule}</li><li>Follow-up interval: ${s.caseManagement.followupIntervalDays} days</li></ul>`;
  }
  if (key === "assessmentTools") {
    return `<h4>Assessment Configuration</h4><ul>${s.assessment.tools.map((t) => `<li>${t}</li>`).join("")}</ul><p>Moderate >= ${s.assessment.moderateThreshold}, Severe >= ${s.assessment.severeThreshold}</p>`;
  }
  if (key === "referralNetwork") {
    return `<h4>Referral & Escalation Settings</h4><p>Severe: ${s.referral.severePath}</p><p>Moderate: ${s.referral.moderatePath}</p><p>Neurodevelopment Specialist: ${s.referral.neurodevelopmentSpecialist}</p><p>Other Medical Specialist: ${s.referral.medicalSpecialist}</p><p>National Referral Center: ${s.referral.nationalReferralCenter}</p><p>${s.referral.nationalReferralDescription}</p>`;
  }
  if (key === "notifications") {
    return `<h4>Notification Settings</h4><p>In-app alerts: ${s.notifications.inAppAlerts ? "Enabled" : "Disabled"}, Severe SMS: ${s.notifications.severeCaseSms ? "Enabled" : "Disabled"}</p>`;
  }
  if (key === "dataPrivacy") {
    return `<h4>Data & Privacy</h4><p>County scoped data: ${s.privacy.countyScopedData ? "On" : "Off"}. Retention: ${s.privacy.retentionDays} days.</p>`;
  }
  if (key === "reportsConfig") {
    return `<h4>Reports & Analytics Configuration</h4><p>Periods: ${s.reportsConfig.periods.join(", ")}</p><p>Exports: ${s.reportsConfig.exports.join(", ")}</p>`;
  }
  if (key === "aiAssistant") {
    return `<h4>AI Assistant</h4><p>Virtual assistant is enabled at bottom-right for guided support.</p>`;
  }
  if (key === "security") {
    return `<h4>Security Settings</h4>
      <p class="muted">2FA, password rules, and login attempts.</p>
      <div class="form-grid">
        <label>Min Password Length<input type="number" id="secMinLength" value="${s.security.minPasswordLength}" ${canAdmin ? "" : "disabled"} /></label>
        <label>Max Login Attempts<input type="number" id="secMaxAttempts" value="${s.security.maxLoginAttempts}" ${canAdmin ? "" : "disabled"} /></label>
      </div>
      ${canAdmin ? `<button class="btn primary" type="button" data-action="save-security-settings">Save Security</button>` : ""}`;
  }
  if (key === "systemLogs") {
    const rows = state.activity
      .slice()
      .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")))
      .slice(0, 100)
      .map((a) => `<tr><td>${formatDateTime(a.ts)}</td><td>${a.user || "-"}</td><td>${a.caseId || "-"}</td><td>${a.action || "-"}</td><td>${a.location || "-"}</td></tr>`)
      .join("");
    return `<h4>System Logs & Audit Trail</h4><div class="table-wrap"><table><thead><tr><th>Time</th><th>User</th><th>Case</th><th>Action</th><th>Location</th></tr></thead><tbody>${rows || `<tr><td colspan="5" class="empty">No logs</td></tr>`}</tbody></table></div>`;
  }
  return `<p class="muted">No settings available.</p>`;
}

function getSettingsDraftValue(section, field, fallback) {
  const sectionDraft = settingsDraft && settingsDraft[section] ? settingsDraft[section] : {};
  const value = sectionDraft[field];
  return value !== undefined ? value : fallback;
}

function getUserEditDraft(user, field, fallback) {
  const userDraft = settingsDraft?.userEdits?.[String(user.id || "")] || {};
  const value = userDraft[field];
  return value !== undefined ? value : fallback;
}

function updateUserEditDraft(userId, field, value) {
  if (!settingsDraft.userEdits) {
    settingsDraft.userEdits = {};
  }
  if (!settingsDraft.userEdits[userId]) {
    settingsDraft.userEdits[userId] = {};
  }
  settingsDraft.userEdits[userId][field] = value;
}

function escapeAttr(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isValidContactPhone(value) {
  const raw = String(value || "").trim();
  if (!raw) {
    return false;
  }
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 15;
}

function maskPhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (!digits) return "-";
  if (digits.length <= 3) return "***";
  return `${"*".repeat(Math.max(0, digits.length - 3))}${digits.slice(-3)}`;
}

function getDepartmentDirectory(settingsSource, usersSource) {
  const settings = normalizeSettings(settingsSource || makeDefaultSettings());
  const seeded = Array.isArray(settings.departments) ? settings.departments : [];
  const fromUsers = (Array.isArray(usersSource) ? usersSource : [])
    .map((user) => String(user?.department || "").trim())
    .filter(Boolean);
  return [...new Set([...seeded, ...fromUsers])].sort((a, b) => a.localeCompare(b));
}

function getTrainingIdentifierDirectory(settingsSource, usersSource) {
  const settings = normalizeSettings(settingsSource || makeDefaultSettings());
  const seeded = Array.isArray(settings.trainingIdentifiers) ? settings.trainingIdentifiers : [];
  const fromUsers = (Array.isArray(usersSource) ? usersSource : [])
    .map((user) => normalizeTrainingIdentifier(String(user?.trainingIdentifier || "").trim()))
    .filter(Boolean);
  return [...new Set([...seeded, ...fromUsers])].sort((a, b) => a.localeCompare(b));
}

function renderDepartmentOptionsHtml(selectedDepartment) {
  const currentDepartment = String(selectedDepartment || "").trim();
  const safeState = globalThis.__NEPAS_STATE__ || null;
  const settingsSource = safeState?.settings || makeDefaultSettings();
  const usersSource = safeState?.users || [];
  const departments = getDepartmentDirectory(settingsSource, usersSource);
  const options = departments.slice();
  if (currentDepartment && !options.includes(currentDepartment)) {
    options.push(currentDepartment);
  }
  return `<option value="">Select department</option>${options
    .sort((a, b) => a.localeCompare(b))
    .map((department) => `<option value="${escapeAttr(department)}" ${department === currentDepartment ? "selected" : ""}>${escapeHtml(department)}</option>`)
    .join("")}`;
}

function renderTrainingIdentifierOptionsHtml(selectedIdentifier, { includeBlank = true } = {}) {
  const currentIdentifier = String(selectedIdentifier || "").trim();
  const safeState = globalThis.__NEPAS_STATE__ || null;
  const settingsSource = safeState?.settings || makeDefaultSettings();
  const usersSource = safeState?.users || [];
  const identifiers = getTrainingIdentifierDirectory(settingsSource, usersSource);
  const options = identifiers.slice();
  if (currentIdentifier && !options.includes(currentIdentifier)) {
    options.push(currentIdentifier);
  }
  const prefix = includeBlank ? `<option value="">Select identifier</option>` : "";
  return `${prefix}${options
    .sort((a, b) => a.localeCompare(b))
    .map((identifier) => `<option value="${escapeAttr(identifier)}" ${identifier === currentIdentifier ? "selected" : ""}>${escapeHtml(identifier)}</option>`)
    .join("")}`;
}

function renderCountyOptionsHtml(selectedCounty) {
  const normalizedSelected = normalizeCounty(String(selectedCounty || ""));
  return OPERATING_COUNTIES
    .map((county) => `<option value="${county}" ${normalizedSelected === county ? "selected" : ""}>${county}</option>`)
    .join("");
}

function renderFacilityOptionsHtml(county, selectedFacility) {
  const normalizedCounty = normalizeCounty(String(county || ""));
  const currentFacility = String(selectedFacility || "").trim();
  const facilities = getFacilitiesForCounty(normalizedCounty);
  const options = facilities.slice();
  if (currentFacility && !options.includes(currentFacility)) {
    options.push(currentFacility);
  }
  const groupedOptions = normalizedCounty
    ? `<optgroup label="${escapeAttr(normalizedCounty)}">${options
        .map((facility) => `<option value="${escapeAttr(facility)}" ${facility === currentFacility ? "selected" : ""}>${facility}</option>`)
        .join("")}</optgroup>`
    : options
        .map((facility) => {
          const facilityCounty = getFacilityCounty(facility) || "Unassigned";
          return `<option value="${escapeAttr(facility)}" data-county="${escapeAttr(facilityCounty)}" ${facility === currentFacility ? "selected" : ""}>${facilityCounty} - ${facility}</option>`;
        })
        .join("");
  return `<option value="">Select facility</option>${groupedOptions}`;
}

function bindSettingsActions(user, canAdmin) {
  if (!settingsContent || !canAdmin) {
    return;
  }
  const rolePermissions = getRolePermissionsMap();
  function syncCreateUserFacilityOptions() {
    const countySelect = settingsContent.querySelector("#createUserForm select[name='county']");
    const facilitySelect = settingsContent.querySelector("#createUserForm select[name='facility']");
    if (!(countySelect instanceof HTMLSelectElement) || !(facilitySelect instanceof HTMLSelectElement)) {
      return;
    }
    const selectedCounty = normalizeCounty(countySelect.value || "Nairobi County");
    const selectedFacility = String(settingsDraft.createUser.facility || facilitySelect.value || "").trim();
    facilitySelect.innerHTML = renderFacilityOptionsHtml(selectedCounty, selectedFacility);
    settingsDraft.createUser.county = selectedCounty;
    settingsDraft.createUser.facility = facilitySelect.value;
  }

  function syncUserFacilityOptions(userId) {
    const countySelect = settingsContent.querySelector(`[data-user-county='${userId}']`);
    const facilitySelect = settingsContent.querySelector(`[data-user-facility='${userId}']`);
    if (!(countySelect instanceof HTMLSelectElement) || !(facilitySelect instanceof HTMLSelectElement)) {
      return;
    }
    const selectedCounty = normalizeCounty(countySelect.value || "");
    const selectedFacility = getUserEditDraft({ id: userId }, "facility", facilitySelect.value || "");
    facilitySelect.innerHTML = renderFacilityOptionsHtml(selectedCounty, selectedFacility);
    updateUserEditDraft(userId, "county", selectedCounty);
    updateUserEditDraft(userId, "facility", facilitySelect.value);
  }

  const createUserForm = settingsContent.querySelector("#createUserForm");
  const createExternalUserForm = settingsContent.querySelector("#createExternalUserForm");
  [createUserForm, createExternalUserForm].forEach((formNode) => {
    if (!formNode) {
      return;
    }
    formNode.querySelectorAll("input, select").forEach((field) => {
      field.addEventListener("input", () => {
        settingsDraft.createUser[String(field.getAttribute("name") || "")] = field.value;
      });
      field.addEventListener("change", () => {
        settingsDraft.createUser[String(field.getAttribute("name") || "")] = field.value;
        if (formNode === createUserForm && field.getAttribute("name") === "county") {
          syncCreateUserFacilityOptions();
        }
      });
    });
  });
  if (createUserForm) {
    syncCreateUserFacilityOptions();
  }
  const createDepartmentForm = settingsContent.querySelector("#createDepartmentForm");
  if (createDepartmentForm && canSuperAdmin(user)) {
    createDepartmentForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(createDepartmentForm);
      const departmentName = String(formData.get("departmentName") || "").trim();
      if (!departmentName) {
        return;
      }
      state.settings.departments = getDepartmentDirectory(state.settings, state.users);
      if (state.settings.departments.includes(departmentName)) {
        alert("Department already exists.");
        return;
      }
      state.settings.departments.push(departmentName);
      state.settings.departments.sort((a, b) => a.localeCompare(b));
      addActivity("SETTINGS", `Department created: ${departmentName}`, user.name);
      saveState();
      renderApp();
    });
  }
  function createManagedUser(formData) {
    const username = String(formData.get("username") || "").trim().toLowerCase();
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const whatsapp = normalizeWhatsAppNumber(String(formData.get("whatsapp") || "").trim());
    const role = String(formData.get("role") || "").trim();
    const department = String(formData.get("department") || "").trim();
    const trainingIdentifier = normalizeTrainingIdentifier(String(formData.get("trainingIdentifier") || "").trim());
    const password = String(formData.get("password") || "").trim();
    const accountType = String(formData.get("accountType") || "staff").trim().toLowerCase();
    if (!username || !name || !email || !rolePermissions[role] || !department) {
      return false;
    }
    if (state.users.some((u) => String(u.username || "").trim().toLowerCase() === username)) {
      alert("Username already exists.");
      return false;
    }
    const userId = `u${Date.now()}`;
    const county = accountType === "non-staff"
      ? "National"
      : normalizeCounty(String(formData.get("county") || "Nairobi County"));
    const facility = accountType === "non-staff" ? "" : String(formData.get("facility") || "").trim();
    state.users.push({
      id: userId,
      username,
      email,
      whatsapp,
      password: password || "nepas123",
      name,
      role,
      department,
      trainingIdentifier,
      accountType,
      county,
      facility,
      cluster: deriveClusterForCounty(county),
      active: true,
      mustChangePassword: true
    });
    addActivity("SETTINGS", `User created: ${username}`, user.name);
    return true;
  }

  if (createUserForm && canSuperAdmin(user)) {
    createUserForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(createUserForm);
      if (!createManagedUser(formData)) {
        return;
      }
      settingsDraft.createUser = {};
      saveState();
      renderApp();
    });
  }
  if (createExternalUserForm && canSuperAdmin(user)) {
    createExternalUserForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(createExternalUserForm);
      if (!createManagedUser(formData)) {
        return;
      }
      settingsDraft.createUser = {};
      saveState();
      renderApp();
    });
  }

  const createRoleForm = settingsContent.querySelector("#createRoleForm");
  if (createRoleForm && canSuperAdmin(user)) {
    createRoleForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(createRoleForm);
      const roleName = String(formData.get("roleName") || "").trim();
      const template = String(formData.get("roleTemplate") || "").trim();
      if (!roleName || rolePermissions[roleName]) {
        alert("Enter a unique role name.");
        return;
      }
      const permissions = [...(rolePermissions[template] || [])];
      state.settings.customRoles = Array.isArray(state.settings.customRoles) ? state.settings.customRoles : [];
      state.settings.customRoles.push({ name: roleName, permissions });
      addActivity("SETTINGS", `Role created: ${roleName}`, user.name);
      saveState();
      renderApp();
    });
  }

  settingsContent.querySelectorAll("[data-action='remove-role']").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!canSuperAdmin(user)) {
        return;
      }
      const roleName = String(btn.getAttribute("data-role") || "").trim();
      state.settings.customRoles = (state.settings.customRoles || []).filter((role) => role.name !== roleName);
      state.users.forEach((u) => {
        if (u.role === roleName) {
          u.role = "Assessment Officer";
        }
      });
      addActivity("SETTINGS", `Role removed: ${roleName}`, user.name);
      saveState();
      renderApp();
    });
  });

  settingsContent.querySelectorAll("[data-action='remove-department']").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!canSuperAdmin(user)) {
        return;
      }
      const departmentName = String(btn.getAttribute("data-department") || "").trim();
      state.settings.departments = getDepartmentDirectory(state.settings, state.users)
        .filter((department) => department !== departmentName || makeDefaultSettings().departments.includes(department));
      state.users.forEach((u) => {
        if (String(u.department || "").trim() === departmentName) {
          u.department = defaultDepartmentForUser(u);
        }
      });
      addActivity("SETTINGS", `Department removed: ${departmentName}`, user.name);
      saveState();
      renderApp();
    });
  });

  const saveUsersBtn = settingsContent.querySelector("[data-action='save-user-settings']");
  settingsContent.querySelectorAll("[data-user-role], [data-user-department], [data-user-identifier], [data-user-whatsapp], [data-user-county], [data-user-facility]").forEach((field) => {
    const userId = String(field.getAttribute("data-user-role") || field.getAttribute("data-user-department") || field.getAttribute("data-user-identifier") || field.getAttribute("data-user-whatsapp") || field.getAttribute("data-user-county") || field.getAttribute("data-user-facility") || "");
    const fieldName = field.hasAttribute("data-user-role")
      ? "role"
      : field.hasAttribute("data-user-department")
        ? "department"
      : field.hasAttribute("data-user-identifier")
        ? "trainingIdentifier"
      : field.hasAttribute("data-user-whatsapp")
        ? "whatsapp"
      : field.hasAttribute("data-user-county")
        ? "county"
        : "facility";
    field.addEventListener("input", () => {
      updateUserEditDraft(userId, fieldName, field.value);
    });
    field.addEventListener("change", () => {
      updateUserEditDraft(userId, fieldName, field.value);
      if (field.hasAttribute("data-user-county")) {
        syncUserFacilityOptions(userId);
      }
    });
  });
  settingsContent.querySelectorAll("[data-user-county]").forEach((field) => {
    const userId = String(field.getAttribute("data-user-county") || "");
    if (userId) {
      syncUserFacilityOptions(userId);
    }
  });
  if (saveUsersBtn) {
    saveUsersBtn.addEventListener("click", () => {
      state.users.forEach((u) => {
        const roleInput = settingsContent.querySelector(`[data-user-role='${u.id}']`);
        const departmentInput = settingsContent.querySelector(`[data-user-department='${u.id}']`);
        const identifierInput = settingsContent.querySelector(`[data-user-identifier='${u.id}']`);
        const whatsappInput = settingsContent.querySelector(`[data-user-whatsapp='${u.id}']`);
        const countyInput = settingsContent.querySelector(`[data-user-county='${u.id}']`);
        const facilityInput = settingsContent.querySelector(`[data-user-facility='${u.id}']`);
        if (roleInput instanceof HTMLSelectElement && rolePermissions[roleInput.value]) {
          if (roleInput.value === "Referral Officer" && !isAllowedReferralOfficerUsername(u.username)) {
            u.role = "Assessment Officer";
          } else {
          u.role = roleInput.value;
          }
        }
        if (departmentInput instanceof HTMLSelectElement) {
          u.department = String(departmentInput.value || defaultDepartmentForUser(u)).trim();
        }
        if (identifierInput instanceof HTMLSelectElement) {
          u.trainingIdentifier = normalizeTrainingIdentifier(String(identifierInput.value || "").trim());
        }
        if (whatsappInput instanceof HTMLInputElement) {
          u.whatsapp = normalizeWhatsAppNumber(String(whatsappInput.value || "").trim());
        }
        if (countyInput instanceof HTMLSelectElement) {
          u.county = normalizeCounty(String(countyInput.value || u.county));
        }
        if (facilityInput instanceof HTMLSelectElement) {
          u.facility = String(facilityInput.value || "");
        }
        u.cluster = deriveClusterForCounty(u.county);
      });
      settingsDraft.userEdits = {};
      addActivity("SETTINGS", "User/role settings updated", user.name);
      saveState();
      renderApp();
    });
  }

  settingsContent.querySelectorAll("[data-action='toggle-user-active']").forEach((btn) => {
    btn.addEventListener("click", () => {
      const userId = String(btn.getAttribute("data-user") || "");
      const target = state.users.find((u) => u.id === userId);
      if (!target) {
        return;
      }
      target.active = target.active === false ? true : false;
      addActivity("SETTINGS", `User ${target.username} ${target.active === false ? "deactivated" : "activated"}`, user.name);
      saveState();
      renderApp();
    });
  });

  settingsContent.querySelectorAll("[data-action='delete-user']").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!canSuperAdmin(user)) {
        return;
      }
      const userId = String(btn.getAttribute("data-user") || "");
      const target = state.users.find((u) => u.id === userId);
      if (!target || isRequiredSystemUser(target.username) || target.id === user.id) {
        return;
      }
      state.users = state.users.filter((u) => u.id !== userId);
      addActivity("SETTINGS", `User deleted: ${target.username}`, user.name);
      saveState();
      renderApp();
    });
  });

  const saveSecurityBtn = settingsContent.querySelector("[data-action='save-security-settings']");
  if (saveSecurityBtn) {
    saveSecurityBtn.addEventListener("click", () => {
      const minLen = Number((settingsContent.querySelector("#secMinLength") || {}).value || 8);
      const maxAttempts = Number((settingsContent.querySelector("#secMaxAttempts") || {}).value || 5);
      state.settings.security.minPasswordLength = Math.max(6, minLen);
      state.settings.security.maxLoginAttempts = Math.max(3, maxAttempts);
      addActivity("SETTINGS", "Security settings updated", user.name);
      saveState();
      renderApp();
    });
  }
}

function safeRender(name, fn) {
  try {
    fn();
  } catch (error) {
    console.error(`Render error in ${name}:`, error);
  }
}

function renderVisibleView() {
  const allViews = document.querySelectorAll(".view");
  allViews.forEach((view) => {
    const key = view.id.replace("view-", "");
    const show = key === activeView && hasAccess(key);
    view.hidden = !show;
  });
}

function renderFlow() {
  const counts = {
    identification: state.cases.filter((c) => c.stage === "identification").length,
    onboarding: state.cases.filter((c) => c.stage === "onboarding").length,
    assessment: state.cases.filter((c) => c.stage === "assessment").length,
    intervention: state.cases.filter((c) => c.stage === "intervention").length,
    escalation: state.cases.filter((c) => c.stage === "escalation").length,
    followup: state.cases.filter((c) => c.stage === "followup").length,
    closed: state.cases.filter((c) => c.stage === "closed").length
  };

  const labels = [
    ["Client Identification", counts.identification],
    ["Onboarding", counts.onboarding],
    ["Assessment", counts.assessment],
    ["Intervention", counts.intervention],
    ["Escalation", counts.escalation],
    ["Follow-Up", counts.followup],
    ["Closed", counts.closed]
  ];

  flowGrid.innerHTML = labels
    .map(([label, count]) => `<div class="flow-node"><h4>${label}</h4><p>${count}</p></div>`)
    .join("");
}

function renderDashboard() {
  const user = getCurrentUser();
  const visibleCases = getVisibleCases(user);
  const canViewNames = canViewClientNames(user);
  const successBanner = postLoginSuccessMessage
    ? `<p class="success">${postLoginSuccessMessage}</p>`
    : "";
  postLoginSuccessMessage = "";

  const mild = visibleCases.filter((c) => c.severity === "mild").length;
  const moderate = visibleCases.filter((c) => c.severity === "moderate").length;
  const severe = visibleCases.filter((c) => c.severity === "severe").length;
  const byCounty = new Map();
  visibleCases.forEach((c) => {
    const county = normalizeCounty(String(c.county || "Unassigned"));
    if (!byCounty.has(county)) {
      byCounty.set(county, []);
    }
    byCounty.get(county).push(c);
  });

  const assistInsights = renderPredictiveAssist(visibleCases);
  const storyWall = renderSuccessStoryWall(user);
  const mentorDesk = renderMentorMiniDashboard(user);

  const html = `
    <h3>Dashboard</h3>
    ${successBanner}
    <p class="muted">Overview for ${user.role}. Cases shown according to your access scope.</p>
    <div class="kpi-grid">
      <div class="kpi"><p>Total Cases</p><p class="num">${visibleCases.length}</p></div>
      <div class="kpi"><p>Mild</p><p class="num">${mild}</p></div>
      <div class="kpi"><p>Moderate</p><p class="num">${moderate}</p></div>
      <div class="kpi"><p>Severe</p><p class="num">${severe}</p></div>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Case ID</th><th>County</th><th>Stage</th><th>Severity</th><th>Updated</th>
          </tr>
        </thead>
        <tbody>
          ${Array.from(byCounty.entries())
            .sort((a, b) => String(a[0]).localeCompare(String(b[0])))
            .map(([county, cases]) => {
              const rows = cases
                .slice()
                .sort((a, b) => {
                  const ah = isCaseHighRisk(a) ? 1 : 0;
                  const bh = isCaseHighRisk(b) ? 1 : 0;
                  if (bh !== ah) return bh - ah;
                  return String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""));
                })
	                .map((c) => {
	                  const isOpen = !!dashboardCaseOpenState[c.caseId];
	                  const triageHigh = isCaseHighRisk(c);
	                  const triageClass = triageHigh ? "triage-high" : "";
	                  const clientLabel = canViewNames && c.clientName ? c.clientName : "Hidden";
                  const details = `<tr class="folder-row dashboard-case-detail"><td colspan="5">
                    <div class="detail-card">
                      <div class="detail-grid">
                        <div><strong>Case ID:</strong> ${c.caseId}</div>
                        <div><strong>Client Name:</strong> ${clientLabel}</div>
                        <div><strong>County:</strong> ${c.county || "-"}</div>
                        <div><strong>Facility:</strong> ${c.facility || "-"}</div>
                        <div><strong>Village/Ward:</strong> ${c.location || "-"}</div>
                        <div><strong>Caregiver:</strong> ${c.caregiver || "-"}</div>
                        <div><strong>Contact Telephone:</strong> ${c.contactPhone || "-"}</div>
                        <div><strong>Source:</strong> ${c.source || "-"}</div>
                        <div><strong>Stage:</strong> ${title(c.stage)}</div>
                        <div><strong>Severity:</strong> ${title(c.severity)}</div>
                        <div><strong>Recommendation:</strong> ${c.recommendation || "-"}</div>
                        <div><strong>Registered:</strong> ${formatDateTime(c.registeredAt || c.createdAt)}</div>
                        <div><strong>Updated:</strong> ${formatDateTime(c.updatedAt)}</div>
                        <div><strong>Referral Facility:</strong> ${c.referralFacility || "-"}</div>
                        <div><strong>Escort Status:</strong> ${c.escortStatus || "-"}</div>
                      </div>
                      <div class="detail-notes"><strong>Notes:</strong> ${c.notes ? escapeHtml(c.notes).replace(/\n/g, "<br>") : "-"}</div>
                    </div>
                  </td></tr>`;
	                  return `<tr class="${triageClass}">
	                    <td><button type="button" class="btn ghost" data-dashboard-case="${c.caseId}">${c.caseId}</button></td>
	                    <td>${c.county}</td>
	                    <td>${title(c.stage)}</td>
	                    <td>${severityBadge(c.severity)}${triageHigh ? ` <span class="triage-pill">High-Risk</span>` : ""}</td>
	                    <td>${formatDateTime(c.updatedAt)}</td>
	                  </tr>${isOpen ? details : ""}`;
	                })
                .join("");
              return `<tr class="folder-row"><td colspan="5"><strong>${county}</strong></td></tr>${rows}`;
            })
            .join("")}
        </tbody>
      </table>
    </div>
    ${assistInsights}
    ${mentorDesk}
    ${storyWall}
  `;

  document.getElementById("view-dashboard").innerHTML = html;
  const dashboard = document.getElementById("view-dashboard");
  if (dashboard) {
    dashboard.querySelectorAll("[data-dashboard-case]").forEach((button) => {
      button.addEventListener("click", () => {
        const caseId = String(button.getAttribute("data-dashboard-case") || "");
        dashboardCaseOpenState[caseId] = !dashboardCaseOpenState[caseId];
        renderApp();
      });
    });
    dashboard.querySelectorAll(".assist-link[data-assist-list]").forEach((button) => {
      button.addEventListener("click", () => {
        const list = String(button.getAttribute("data-assist-list") || "");
        const ids = list ? list.split(",").filter(Boolean) : [];
        renderAssistCaseList(ids);
      });
    });
    dashboard.querySelectorAll("[data-verify-story]").forEach((button) => {
      button.addEventListener("click", () => {
        const story = (state.successStories || []).find((entry) => String(entry.id || "") === String(button.getAttribute("data-verify-story") || ""));
        const userNow = getCurrentUser();
        if (!story || !userNow || !isMentorUser(userNow)) {
          return;
        }
        story.mentorVerifiedBy = String(userNow.username || "").trim().toLowerCase();
        story.mentorVerifiedAt = nowISO();
        story.updatedAt = nowISO();
        notifyUserByUsername("susannah.leppanen", `${userNow.name} verified a trainee story for ${story.caseId}.`, { kind: "mentor_review", caseId: story.caseId });
        saveState();
        renderApp();
      });
    });
    dashboard.querySelectorAll("[data-play-story-audio]").forEach((button) => {
      button.addEventListener("click", () => {
        const story = (state.successStories || []).find((entry) => String(entry.id || "") === String(button.getAttribute("data-play-story-audio") || ""));
        if (!story || !story.audioData) {
          return;
        }
        const audio = new Audio(story.audioData);
        audio.play().catch(() => {});
      });
    });
    dashboard.querySelectorAll("[data-export-story-wall]").forEach((button) => {
      button.addEventListener("click", () => {
        exportSuccessStoryWallReport();
      });
    });
  }
}

function renderAssistCaseList(caseIds) {
  const wrap = document.getElementById("assistCaseList");
  if (!wrap) {
    return;
  }
  if (!Array.isArray(caseIds) || caseIds.length === 0) {
    wrap.hidden = true;
    wrap.innerHTML = "";
    return;
  }
  const rows = caseIds
    .map((id) => findCase(String(id)))
    .filter(Boolean)
    .map((c) => `<tr><td>${c.caseId}</td><td>${c.county}</td><td>${title(c.stage)}</td><td>${severityBadge(c.severity)}</td><td>${formatDateTime(c.updatedAt)}</td></tr>`)
    .join("");
  wrap.innerHTML = `<table>
    <thead><tr><th>Assigned ID</th><th>County</th><th>Stage</th><th>Severity</th><th>Updated</th></tr></thead>
    <tbody>${rows || `<tr><td colspan="5" class="empty">No matching cases.</td></tr>`}</tbody>
  </table>`;
  wrap.hidden = false;
}

function renderNationalIntelligence(user) {
  const canViewNational = !!user && (user.role === "Core Team" || user.role === "Super Admin");
  if (!canViewNational) {
    return "";
  }
  const all = state.cases || [];
  const counts = {
    autism: 0,
    adhd: 0,
    speech: 0,
    other: 0
  };
  const byCounty = new Map();
  all.forEach((c) => {
    const condition = inferCondition(c);
    if (condition in counts) {
      counts[condition] += 1;
    } else {
      counts.other += 1;
    }
    const county = String(c.county || "Unknown");
    byCounty.set(county, (byCounty.get(county) || 0) + 1);
  });
  const hotspots = Array.from(byCounty.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([county, n]) => `${county} (${n})`)
    .join(", ") || "-";
  return `<section id="nationalIntelligenceBlock" class="kpi intelligence">
    <h4>National Neurodevelopment Data Intelligence</h4>
    <p><strong>Total Registered Cases:</strong> ${all.length}</p>
    <p>Autism: ${counts.autism} | ADHD: ${counts.adhd} | Speech Delay: ${counts.speech} | Other: ${counts.other}</p>
    <p><strong>High prevalence counties:</strong> ${hotspots}</p>
  </section>`;
}

function renderPredictiveAssist(visibleCases) {
  const now = Date.now();
  const missed = visibleCases.filter((c) => {
    const logs = Array.isArray(c.followups) ? c.followups : [];
    if (logs.length === 0 && c.stage !== "closed") {
      const updated = new Date(String(c.updatedAt || "")).getTime();
      return Number.isFinite(updated) && (now - updated) > 30 * 24 * 60 * 60 * 1000;
    }
    const last = logs[logs.length - 1];
    const ts = new Date(String(last?.ts || "")).getTime();
    return Number.isFinite(ts) && (now - ts) > 30 * 24 * 60 * 60 * 1000 && c.stage !== "closed";
  });
	  const highRisk = visibleCases.filter((c) => isCaseHighRisk(c) && c.stage !== "closed");
	  const suggestion = highRisk[0]
	    ? `Case ${highRisk[0].caseId} is flagged as high-risk. Recommended: verify assessment completeness, prioritize next-step planning, and ensure timely referral/escalation where required.`
	    : "No immediate high-risk alert.";

  const highRiskIds = highRisk.map((c) => c.caseId).join(",");
  const missedIds = missed.map((c) => c.caseId).join(",");

  return `<section class="kpi intelligence assist">
    <h4>NEPAS Assist (Predictive Case Management)</h4>
    <p>${suggestion}</p>
    <p><strong>Missed follow-up alerts (30+ days):</strong> <button type="button" class="btn ghost assist-link" data-assist-list="${missedIds}" ${missed.length ? "" : "disabled"}>${missed.length}</button></p>
    <p><strong>Likely escalation cases:</strong> <button type="button" class="btn ghost assist-link" data-assist-list="${highRiskIds}" ${highRisk.length ? "" : "disabled"}>${highRisk.length}</button></p>
    <div id="assistCaseList" class="table-wrap" hidden></div>
  </section>`;
}

function renderIntake() {
  const user = getCurrentUser();
  const tbody = document.getElementById("intakeTable");
  const visibleCases = getVisibleCases(user);
  const canViewNames = canViewClientNames(user);

  const rows = visibleCases
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((c) => {
      const canAdvance = hasAccess("intake") && (c.stage === "identification" || c.stage === "onboarding");
      return `<tr>
        <td>${formatClientDisplay(c, canViewNames)}</td>
        <td>${formatDateTime(c.registeredAt || c.createdAt)}</td>
        <td>${c.county}</td>
        <td>${title(c.stage)}</td>
        <td>${severityBadge(c.severity)}</td>
        <td>${canAdvance ? `<button class="btn ghost" data-action="advance-onboarding" data-case="${c.caseId}">Move to Assessment</button>` : "-"}</td>
      </tr>`;
    })
    .join("");

  tbody.innerHTML = rows || `<tr><td colspan="6" class="empty">No cases available.</td></tr>`;

  tbody.querySelectorAll("[data-action='advance-onboarding']").forEach((button) => {
    button.addEventListener("click", () => {
      const c = findCase(button.dataset.case);
      if (!c) return;
      c.stage = "assessment";
      c.updatedAt = nowISO();
      addActivity(c.caseId, "Moved from onboarding to assessment");
      saveState();
      renderApp();
    });
  });
}

function renderAssessment() {
  const user = getCurrentUser();
  const options = getVisibleCases(user).filter((c) => String(c.stage || "").toLowerCase() === "assessment");
  const select = document.getElementById("assessmentCase");
  const previousValue = String(select.value || "");
  select.innerHTML = `<option value="">Select case</option>` + options.map((c) => `<option value="${c.caseId}">${c.caseId}</option>`).join("");
  if (previousValue && options.some((c) => c.caseId === previousValue)) {
    select.value = previousValue;
  }

  const tbody = document.getElementById("assessmentTable");
  const assessedCases = getVisibleCases(user)
    .filter((c) => c.score)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  tbody.innerHTML = assessedCases
    .map(
      (c) => `<tr>
      <td>${c.caseId}</td>
      <td>${c.score}</td>
      <td>${severityBadge(c.severity)}</td>
      <td>${c.recommendation || "-"}</td>
      <td>${formatDateTime(c.updatedAt)}</td>
    </tr>`
    )
    .join("") || `<tr><td colspan="5" class="empty">No assessments recorded.</td></tr>`;
}

function renderIntervention() {
  const user = getCurrentUser();
  if (!user || !hasAccess("intervention")) {
    return;
  }

  const interventionCases = getVisibleCases(user).filter((c) => String(c.stage || "").toLowerCase() === "intervention");
  renderAgentDraftPanel("intervention", interventionCases, "followup");
  const select = document.getElementById("interventionCase");
  if (select instanceof HTMLSelectElement) {
    select.innerHTML =
      `<option value="">Select case</option>` +
      interventionCases.map((c) => `<option value="${c.caseId}">${c.caseId}</option>`).join("");
  }

  const tbody = document.getElementById("interventionTable");
  if (!tbody) {
    return;
  }

  tbody.innerHTML =
    interventionCases
      .slice()
      .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")))
      .map((c) => {
        const logs = Array.isArray(c.interventions) ? c.interventions : [];
        const last = logs.length ? logs[logs.length - 1] : null;
        return `<tr>
          <td>${escapeHtml(c.caseId)}</td>
          <td>${escapeHtml(c.county || "-")}</td>
          <td>${escapeHtml(c.facility || "-")}</td>
          <td>${escapeHtml(c.contactPhone || "-")}</td>
          <td>${last ? escapeHtml(String(last.type || "-")) : "-"}</td>
          <td>${logs.length}</td>
          <td>${escapeHtml(formatDateTime(c.updatedAt))}</td>
        </tr>`;
      })
      .join("") || `<tr><td colspan="7" class="empty">No cases in intervention.</td></tr>`;
}

function handleIntervention(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!interventionForm || !user || !hasAccess("intervention")) {
    return;
  }

  const data = new FormData(interventionForm);
  const caseId = String(data.get("caseId") || "").trim().toUpperCase();
  const type = String(data.get("type") || "").trim();
  const date = String(data.get("date") || "").trim();
  const notes = String(data.get("notes") || "").trim();
  const nextStage = String(data.get("nextStage") || "intervention").trim().toLowerCase();

  const c = findCase(caseId);
  const visible = getVisibleCases(user).some((x) => String(x.caseId || "").trim().toUpperCase() === caseId);
  if (!c || !visible) {
    alert("Select a valid case you can access.");
    return;
  }
  if (String(c.stage || "").toLowerCase() !== "intervention") {
    alert("This case is not currently in the intervention stage.");
    return;
  }
  if (!type) {
    alert("Select an intervention type.");
    return;
  }
  if (!date) {
    alert("Select an intervention date.");
    return;
  }
  if (containsRestrictedNameInNarrative(notes, c)) {
    alert("ODPC privacy check: remove client/caregiver names from notes and use the masked case ID only before submission.");
    return;
  }

  if (!Array.isArray(c.interventions)) {
    c.interventions = [];
  }
  c.interventions.push({
    type,
    date,
    notes,
    by: user.name,
    ts: nowISO()
  });

  if (nextStage === "followup") {
    c.stage = "followup";
    addActivity(c.caseId, "Moved from intervention to follow-up", user.name);
  } else {
    addActivity(c.caseId, `Intervention recorded: ${type}`, user.name);
  }

  c.updatedAt = nowISO();
  runAppointmentAutomation({ allowNotifications: true });
  notifyUserByUsername(user.username, `Intervention was recorded successfully for ${c.caseId}.`);
  interventionForm.reset();
  saveState();
  renderApp();
}

function renderEscalation() {
  const user = getCurrentUser();
  const canReview = ["Cluster Supervisor", "Core Team", "Super Admin", "Referral Officer"].includes(user.role);
  const canEscortUpdate = canUpdateReferralStatus(user);
  const tbody = document.getElementById("escalationTable");
  const escalated = getVisibleCases(user).filter((c) => c.severity === "severe" || c.stage === "escalation");
  renderAgentDraftPanel("escalation", escalated, "referral");

  tbody.innerHTML = escalated
    .map((c) => {
      let actionHtml = "-";

      if (canReview) {
        if (c.escalationStatus === "Pending Review") {
          actionHtml = `<button class="btn ghost" data-action="external" data-case="${c.caseId}">External Referral</button>
          <button class="btn ghost" data-action="internal" data-case="${c.caseId}">Internal Review</button>`;
        } else if (c.escalationStatus === "Internal Review") {
          actionHtml = `<button class="btn primary" data-action="approve" data-case="${c.caseId}">Approve</button>`;
        } else if (c.escalationStatus === "External Referral" && canEscortUpdate) {
          actionHtml = `<button class="btn ghost" data-action="escort-update" data-case="${c.caseId}">Update Escort Status</button>`;
        }
      }

      return `<tr>
        <td>${c.caseId}</td>
        <td>${severityBadge(c.severity)}</td>
        <td>${c.escalationStatus}</td>
        <td>${c.referralFacility || "-"}</td>
        <td>${c.escortStatus || "-"}</td>
        <td>${c.reviewer || "-"}</td>
        <td>${actionHtml}</td>
      </tr>`;
    })
    .join("") || `<tr><td colspan="7" class="empty">No escalated cases.</td></tr>`;

  tbody.querySelectorAll("button[data-case]").forEach((button) => {
    button.addEventListener("click", () => {
      const c = findCase(button.dataset.case);
      if (!c) return;
      const userNow = getCurrentUser();

      if (button.dataset.action === "external") {
        c.escalationStatus = "External Referral";
        c.reviewer = assignReferralOfficer(c, c.probableCondition);
        c.referralFacility = resolveReferralFacility(c, c.county, c.severity, c.probableCondition);
        ensureReferralToken(c, userNow.name);
        c.escortStatus = "Pending Escort";
        pushReferralTimeline(c, "External Referral", userNow.name);
        addActivity(c.caseId, "Marked for external referral");
      }

      if (button.dataset.action === "internal") {
        c.escalationStatus = "Internal Review";
        c.reviewer = userNow.name;
        pushReferralTimeline(c, "Internal Review", userNow.name);
        addActivity(c.caseId, "Moved to internal review");
      }

      if (button.dataset.action === "approve") {
        c.escalationStatus = "Approved";
        c.stage = "followup";
        c.reviewer = userNow.name;
        pushReferralTimeline(c, "Escalation Approved", userNow.name);
        addActivity(c.caseId, "Escalation approved; case moved to follow-up");
      }

      if (button.dataset.action === "escort-update") {
        const nextStatus = nextEscortStatus(c.escortStatus);
        c.escortStatus = nextStatus;
        pushReferralTimeline(c, nextStatus, userNow.name);
        if (nextStatus === "Arrived at Facility" && !c.arrivedAt) {
          c.arrivedAt = nowISO();
        }
        if (nextStatus === "Referral Completed" && !c.referralClosedAt) {
          c.referralClosedAt = nowISO();
          const notifyTo = String(c.createdByUsername || c.assessedByUsername || "").trim().toLowerCase();
          if (notifyTo) {
            notifyUserByUsername(notifyTo, `Your client ${c.caseId} has been seen. Great work on the follow-up.`, { kind: "referral_handshake", caseId: c.caseId });
            notifyUserByUsername(notifyTo, `Story Mode: tell the NEPAS Agent what went well for ${c.caseId} in 30 seconds.`, { kind: "success_story_prompt", caseId: c.caseId });
          }
        }
        addActivity(c.caseId, `Escort status updated: ${nextStatus}`, userNow.name);
      }

      c.updatedAt = nowISO();
      runAppointmentAutomation({ allowNotifications: true });
      saveState();
      renderApp();
    });
  });
}

function startAppointmentAutomationLoop() {
  if (appointmentAutomationTimer) {
    return;
  }
  // Keep the system up-to-date while the app is open (GitHub Pages friendly: no server cron).
  appointmentAutomationTimer = setInterval(() => {
    if (!getCurrentUser()) {
      return;
    }
    const changed = runAppointmentAutomation({ allowNotifications: true });
    if (changed) {
      saveState();
      renderApp();
    }
  }, 60 * 1000);

  // Run once at startup.
  if (getCurrentUser()) {
    const changed = runAppointmentAutomation({ allowNotifications: true });
    if (changed) {
      saveState();
      renderApp();
    }
  }
}

function upsertNotificationObject(notification) {
  if (!notification || !notification.id) {
    return;
  }
  if (!Array.isArray(state.notifications)) {
    state.notifications = [];
  }
  const id = String(notification.id);
  const idx = state.notifications.findIndex((n) => String(n?.id || "") === id);
  if (idx >= 0) {
    state.notifications[idx] = { ...state.notifications[idx], ...notification };
    return;
  }
  state.notifications.push(notification);
}

function notifyUserDeterministic(username, id, message, meta) {
  const toUsername = String(username || "").trim().toLowerCase();
  const fixedId = String(id || "").trim();
  if (!toUsername || !fixedId || !message) {
    return;
  }
  const payload = {
    id: fixedId,
    toUsername,
    message: String(message || "").trim(),
    ts: nowISO(),
    updatedAt: nowISO(),
    readAt: "",
    ...(meta || {})
  };
  upsertNotificationObject(payload);
}

function escapePdfText(text) {
  return String(text || "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/\r?\n/g, " ");
}

function bytesToBase64(bytes) {
  // Browser-safe base64 encoding for Uint8Array (avoid stack overflow on large arrays).
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function makeSimplePdfDataUrl(lines) {
  const safeLines = (lines || []).map((l) => escapePdfText(l)).filter((l) => l.length > 0);
  const textLines = safeLines.length > 0 ? safeLines : ["NEPAS Weekly Report"];

  const fontSize = 11;
  const leading = 14;
  const startX = 40;
  const startY = 770;

  const contentParts = [
    "BT",
    `/F1 ${fontSize} Tf`,
    `${startX} ${startY} Td`
  ];
  textLines.slice(0, 48).forEach((line, idx) => {
    if (idx > 0) {
      contentParts.push(`0 -${leading} Td`);
    }
    contentParts.push(`(${line}) Tj`);
  });
  contentParts.push("ET");
  const content = contentParts.join("\n") + "\n";

  const objects = [];
  const pushObj = (body) => {
    objects.push(body);
  };

  pushObj("<< /Type /Catalog /Pages 2 0 R >>");
  pushObj("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  pushObj("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>");
  pushObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  pushObj(`<< /Length ${content.length} >>\nstream\n${content}endstream`);

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let i = 0; i < objects.length; i += 1) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += `0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) {
    const off = String(offsets[i]).padStart(10, "0");
    pdf += `${off} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  const bytes = new TextEncoder().encode(pdf);
  const b64 = bytesToBase64(bytes);
  return `data:application/pdf;base64,${b64}`;
}

function getIsoWeekYearWeek(date) {
  const dt = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - day);
  const year = dt.getUTCFullYear();
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const week = Math.ceil((((dt - yearStart) / 86400000) + 1) / 7);
  return { year, week };
}

function isoWeekStartUtc(year, week) {
  const simple = new Date(Date.UTC(year, 0, 1 + (week - 1) * 7));
  const dow = simple.getUTCDay();
  const start = new Date(simple);
  if (dow <= 4) {
    start.setUTCDate(simple.getUTCDate() - dow + 1);
  } else {
    start.setUTCDate(simple.getUTCDate() + 8 - dow);
  }
  start.setUTCHours(0, 0, 0, 0);
  return start;
}

function formatShortDate(iso) {
  const dt = new Date(String(iso || ""));
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleDateString();
}

function startWeeklyAutoReportLoop() {
  if (weeklyReportAutomationTimer) {
    return;
  }
  weeklyReportAutomationTimer = setInterval(() => {
    if (!getCurrentUser() || isSyncingFromServer) {
      return;
    }
    const changed = ensureWeeklyAutoPdfReport();
    if (changed) {
      saveState();
      if (isSyncEnabled()) {
        pushToServer().catch(() => {
          // Poll sync will retry.
        });
      }
      renderApp();
    }
  }, 30 * 60 * 1000);

  if (getCurrentUser()) {
    const changed = ensureWeeklyAutoPdfReport();
    if (changed) {
      saveState();
      if (isSyncEnabled()) {
        pushToServer().catch(() => {
          // Poll sync will retry.
        });
      }
      renderApp();
    }
  }
}

function ensureWeeklyAutoPdfReport() {
  if (isWeeklyReportAutomationRunning) {
    return false;
  }
  isWeeklyReportAutomationRunning = true;
  try {
	    // Weekly Executive Summary: generate for previous ISO week after Monday morning of the current week.
	    const now = new Date();
	    const mondayMorningOk = (() => {
	      const dt = new Date(now.getTime());
	      const day = dt.getDay(); // 0..6
	      const diffToMonday = (day + 6) % 7;
	      const monday = new Date(dt.getTime());
	      monday.setHours(0, 0, 0, 0);
	      monday.setDate(monday.getDate() - diffToMonday);
	      const mondayMorning = new Date(monday.getTime());
	      mondayMorning.setHours(6, 0, 0, 0);
	      return now.getTime() >= mondayMorning.getTime();
	    })();
	    if (!mondayMorningOk) {
	      return false;
	    }
    const previous = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const { year, week } = getIsoWeekYearWeek(previous);
    const weekStr = String(week).padStart(2, "0");
    const id = `WREP-${year}-W${weekStr}`;

    const exists = (state.staffReports || []).some((r) => String(r?.id || "") === id);
    if (exists) {
      return false;
    }

    const start = isoWeekStartUtc(year, week);
    const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000 - 1);
    const startIso = start.toISOString();
    const endIso = end.toISOString();

    const inRange = (iso) => {
      const t = new Date(String(iso || "")).getTime();
      return Number.isFinite(t) && t >= start.getTime() && t <= end.getTime();
    };

	    const cases = (state.cases || []).slice();
	    const newCases = cases.filter((c) => inRange(c.registeredAt || c.createdAt));
	    const assessments = cases.filter((c) => c.score && inRange(c.updatedAt));
	    const highRisk = cases.filter((c) => isCaseHighRisk(c) && inRange(c.updatedAt));
	    const escalations = cases.filter((c) => String(c.stage || "").toLowerCase() === "escalation" && inRange(c.updatedAt));
    const interventions = cases.reduce((sum, c) => {
      const logs = Array.isArray(c.interventions) ? c.interventions : [];
      return sum + logs.filter((x) => inRange(x.ts)).length;
    }, 0);
    const followups = cases.reduce((sum, c) => {
      const logs = Array.isArray(c.followups) ? c.followups : [];
      return sum + logs.filter((x) => inRange(x.ts)).length;
    }, 0);

    const appts = (state.appointments || []).slice();
    const overdueAppts = appts.filter((a) => String(a.status || "").toLowerCase() === "overdue").length;
    const openAppts = appts.filter((a) => ["scheduled", "overdue"].includes(String(a.status || "").toLowerCase())).length;

    const perCounty = new Map();
    newCases.forEach((c) => {
      const county = normalizeCounty(String(c.county || "Unassigned"));
      const entry = perCounty.get(county) || { newCases: 0, severe: 0, moderate: 0, mild: 0 };
      entry.newCases += 1;
      const sev = String(c.severity || "").toLowerCase();
      if (sev === "severe") entry.severe += 1;
      else if (sev === "moderate") entry.moderate += 1;
      else entry.mild += 1;
      perCounty.set(county, entry);
    });

	    const countyLines = Array.from(perCounty.entries())
	      .sort((a, b) => String(a[0]).localeCompare(String(b[0])))
	      .slice(0, 20)
	      .map(([county, v]) => `${county}: New ${v.newCases} (Sev ${v.severe}, Mod ${v.moderate}, Mild ${v.mild})`);

	    const counts = { autism: 0, adhd: 0, speech: 0, other: 0 };
	    cases.forEach((c) => {
	      const condition = inferCondition(c);
	      if (condition in counts) {
	        counts[condition] += 1;
	      } else {
	        counts.other += 1;
	      }
	    });

	    const lines = [
	      "NEPAS Weekly Executive Summary",
	      `ISO Week: ${year}-W${weekStr}`,
	      `Period: ${formatShortDate(startIso)} to ${formatShortDate(endIso)}`,
	      `Generated: ${new Date().toLocaleString()}`,
	      "",
	      `Total Cases (all time): ${cases.length}`,
	      `New Cases (this week): ${newCases.length}`,
	      `Assessments recorded (this week): ${assessments.length}`,
	      `Intervention entries (this week): ${interventions}`,
	      `Follow-up entries (this week): ${followups}`,
	      `Escalations (this week): ${escalations.length}`,
	      `High-Risk flagged updates (this week): ${highRisk.length}`,
	      `Open appointments: ${openAppts}`,
	      `Overdue appointments: ${overdueAppts}`,
	      "",
	      "Prevalence Snapshot (internal concern buckets, non-diagnostic):",
	      `Social/Communication indicators: ${counts.autism}`,
	      `Attention/Executive indicators: ${counts.adhd}`,
	      `Speech/Language indicators: ${counts.speech}`,
	      `Other concerns: ${counts.other}`,
	      "",
	      "New Cases By County:",
	      ...(countyLines.length ? countyLines : ["(none)"]),
	      "",
	      "Note: This is an automated executive summary for program monitoring and workflow planning."
	    ];

    const fileData = makeSimplePdfDataUrl(lines);
	    const fileName = `NEPAS_Weekly_Executive_Summary_${year}_W${weekStr}.pdf`;
    const ts = nowISO();

	    const report = {
	      id,
	      type: "Weekly Executive PDF",
	      title: `Weekly Executive Summary (ISO Week ${year}-W${weekStr})`,
	      details: `Automated weekly executive PDF summary for ${formatShortDate(startIso)} to ${formatShortDate(endIso)}.`,
	      category: "Executive Summary",
	      countyOrigin: "National",
      submittedBy: "System",
      submittedByUsername: "system",
      submittedAt: ts,
      updatedAt: ts,
      status: "Approved",
      approvedBy: "System",
      approvedAt: ts,
      expiresAt: addDaysISO(ts, 30),
      periodStart: startIso,
      periodEnd: endIso,
      fileName,
      fileData
    };

    if (!Array.isArray(state.staffReports)) {
      state.staffReports = [];
    }
    state.staffReports.push(report);
    addActivity("REPORT", `Weekly auto report generated: ${id}`, "System");

    const inApp = !!state.settings?.notifications?.inAppAlerts;
    if (inApp) {
      notifyUserDeterministic("maxwel.papai", `NTF-WREP-${id}-max`, `New weekly PDF report generated: ${id}.`, { kind: "weekly_report", reportId: id });
      notifyUserDeterministic("susannah.leppanen", `NTF-WREP-${id}-sus`, `New weekly PDF report generated: ${id}.`, { kind: "weekly_report", reportId: id });
    }

    return true;
  } finally {
    isWeeklyReportAutomationRunning = false;
  }
}

function getOrCreateDeviceId() {
  try {
    const existing = String(localStorage.getItem(DEVICE_ID_KEY) || "").trim();
    if (existing) return existing;
    const next = `dev_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
    localStorage.setItem(DEVICE_ID_KEY, next);
    return next;
  } catch (_) {
    return `dev_mem_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
  }
}

function touchDeviceHeartbeat(options) {
  const user = getCurrentUser();
  if (!user) return false;
  if (!Array.isArray(state.deviceHeartbeats)) {
    state.deviceHeartbeats = [];
  }
  const deviceId = getOrCreateDeviceId();
  const id = `DEV-${deviceId}`;
  const now = Date.now();
  const ts = nowISO();
  const existing = state.deviceHeartbeats.find((h) => String(h?.id || "") === id);
  const base = existing ? existing : { id, deviceId, createdAt: ts };

  const lastSyncMs = new Date(String(base.lastSyncAt || "")).getTime();
  const canBumpSync = options?.kind === "sync" && (!Number.isFinite(lastSyncMs) || now - lastSyncMs >= HEARTBEAT_THROTTLE_MS);

  const next = {
    ...base,
    deviceId,
    username: String(user.username || "").trim().toLowerCase(),
    name: String(user.name || ""),
    role: String(user.role || ""),
    county: normalizeCounty(String(user.county || "")),
    facility: String(user.facility || ""),
    location: deriveActivityLocation(user),
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "",
    userAgent: String(navigator.userAgent || ""),
    platform: String(navigator.platform || ""),
    lastLoginAt: options?.kind === "login" ? ts : String(base.lastLoginAt || ""),
    lastSyncAt: canBumpSync ? ts : String(base.lastSyncAt || ""),
    lastSeenAt: ts,
    updatedAt: ts
  };

  if (existing) {
    Object.assign(existing, next);
  } else {
    state.deviceHeartbeats.push(next);
  }

  return canBumpSync || options?.kind === "login";
}

function startSmsAutomationLoop() {
  if (smsAutomationTimer) return;
  smsAutomationTimer = setInterval(() => {
    if (!getCurrentUser() || isSyncingFromServer) return;
    const changed = runSmsAutomation({ allowNotifications: true });
    if (changed) {
      saveState();
      renderAppIfIdle();
    }
  }, SMS_AUTOMATION_TICK_MS);

  if (getCurrentUser()) {
    const changed = runSmsAutomation({ allowNotifications: false });
    if (changed) {
      saveState();
      renderAppIfIdle();
    }
  }
}

function scheduleNextCheckinIso(fromIso, days) {
  const base = new Date(String(fromIso || ""));
  const now = new Date();
  const start = Number.isNaN(base.getTime()) ? now : base;
  const dt = new Date(start.getTime());
  dt.setDate(dt.getDate() + (Number(days) || 7));
  dt.setHours(9, 0, 0, 0);
  return dt.toISOString();
}

function upsertSmsOutboxItem(item) {
  if (!item || !item.id) return false;
  if (!Array.isArray(state.smsOutbox)) state.smsOutbox = [];
  const existing = state.smsOutbox.find((m) => String(m?.id || "") === String(item.id));
  if (existing) {
    Object.assign(existing, item, { updatedAt: nowISO() });
    return true;
  }
  state.smsOutbox.push({ ...item, createdAt: item.createdAt || nowISO(), updatedAt: item.updatedAt || nowISO() });
  return true;
}

function runSmsAutomation(options) {
  if (!Array.isArray(state.smsOutbox)) state.smsOutbox = [];
  const user = getCurrentUser();
  if (!user) return false;
  let changed = false;
  const now = Date.now();
  const cases = (state.cases || []).slice();

  // Ensure one queued check-in per open case on intervention/follow-up pathway.
  cases.forEach((c) => {
    if (!c || !c.caseId) return;
    const stage = String(c.stage || "").toLowerCase();
    if (!["intervention", "followup"].includes(stage)) return;
    if (!c.contactPhone) return;

    const caseId = String(c.caseId || "").trim().toUpperCase();
    const existingQueued = (state.smsOutbox || []).some((m) => !m.deletedAt && String(m.caseId || "").trim().toUpperCase() === caseId && String(m.kind || "") === "checkin" && String(m.status || "").toLowerCase() === "queued");
    if (existingQueued) return;

    const lastIntervention = Array.isArray(c.interventions) && c.interventions.length ? c.interventions[c.interventions.length - 1] : null;
    const anchor = lastIntervention?.ts || c.updatedAt || c.createdAt || nowISO();
    const scheduledAt = scheduleNextCheckinIso(anchor, 7);
    const id = `SMS-CHK-${caseId}-${scheduledAt.slice(0, 10)}`;

    const msg = `NEPAS Check-in: Please confirm progress with the assigned intervention for case ${caseId}. Reply to your clinic if support is needed.`;
    changed = upsertSmsOutboxItem({
      id,
      caseId,
      county: normalizeCounty(String(c.county || "")),
      facility: String(c.facility || ""),
      toPhone: String(c.contactPhone || ""),
      toPhoneMasked: maskPhone(c.contactPhone),
      message: msg,
      kind: "checkin",
      scheduledAt,
      status: "queued",
      sentAt: "",
      createdByUsername: "system",
      createdAt: nowISO(),
      updatedAt: nowISO()
    }) || changed;
  });

  // Demo-send due queued SMS.
  (state.smsOutbox || []).forEach((m) => {
    if (!m || m.deletedAt) return;
    if (String(m.status || "").toLowerCase() !== "queued") return;
    const due = new Date(String(m.scheduledAt || "")).getTime();
    if (!Number.isFinite(due) || due > now) return;
    m.status = "sent";
    m.sentAt = nowISO();
    m.updatedAt = m.sentAt;
    changed = true;

    if (options?.allowNotifications && state.settings?.notifications?.inAppAlerts) {
      notifyUserByUsername(user.username, `SMS check-in sent (demo) for ${m.caseId} to ${m.toPhoneMasked}.`, { kind: "sms_sent", caseId: m.caseId });
    }
    addActivity(m.caseId, "Automated SMS check-in sent (demo).", "System");
  });

  if (changed) {
    state.smsOutbox = normalizeSmsOutbox(state.smsOutbox);
  }
  return changed;
}

function startPulseCheckLoop() {
  if (pulseCheckTimer) return;
  pulseCheckTimer = setInterval(() => {
    const user = getCurrentUser();
    if (!user || !canSuperAdmin(user) || isSyncingFromServer) return;
    const changed = runPulseCheck({ allowNotifications: true });
    if (changed) {
      saveState();
      renderAppIfIdle();
    }
  }, PULSE_CHECK_TICK_MS);

  const user = getCurrentUser();
  if (user && canSuperAdmin(user)) {
    const changed = runPulseCheck({ allowNotifications: false });
    if (changed) {
      saveState();
      renderAppIfIdle();
    }
  }
}

function getHeartbeatLastSeenMs(hb) {
  const t1 = new Date(String(hb?.lastSyncAt || "")).getTime();
  const t2 = new Date(String(hb?.lastLoginAt || "")).getTime();
  const t3 = new Date(String(hb?.lastSeenAt || "")).getTime();
  const max = Math.max(Number.isFinite(t1) ? t1 : 0, Number.isFinite(t2) ? t2 : 0, Number.isFinite(t3) ? t3 : 0);
  return max > 0 ? max : 0;
}

function runPulseCheck(options) {
  if (!Array.isArray(state.deviceHeartbeats)) {
    state.deviceHeartbeats = [];
  }
  const user = getCurrentUser();
  if (!user || !canSuperAdmin(user)) {
    return false;
  }

  const now = Date.now();
  let changed = false;
  const inApp = !!state.settings?.notifications?.inAppAlerts;

  state.deviceHeartbeats.forEach((hb) => {
    if (!hb || !hb.id) return;
    const lastSeen = getHeartbeatLastSeenMs(hb);
    if (!lastSeen) return;
    const stale = now - lastSeen >= PULSE_STALE_MS;
    if (!stale) return;

    const lastAlert = new Date(String(hb.lastAlertAt || "")).getTime();
    if (Number.isFinite(lastAlert) && now - lastAlert < 24 * 60 * 60 * 1000) {
      return;
    }

    hb.lastAlertAt = nowISO();
    hb.updatedAt = hb.lastAlertAt;
    changed = true;

    if (options?.allowNotifications && inApp) {
      const msg = `System Health Alert: Device (${hb.facility || hb.location || hb.id}) last synced/login was ${formatDateTime(new Date(lastSeen).toISOString())} (48h+).`;
      notifyUserDeterministic("maxwel.papai", `NTF-PULSE-${hb.id}-max-${hb.lastAlertAt.slice(0, 10)}`, msg, { kind: "pulse_check", deviceId: hb.id });
      notifyUserDeterministic("steve.wafula", `NTF-PULSE-${hb.id}-stv-${hb.lastAlertAt.slice(0, 10)}`, msg, { kind: "pulse_check", deviceId: hb.id });
    }
  });

  if (changed) {
    state.deviceHeartbeats = normalizeDeviceHeartbeats(state.deviceHeartbeats);
  }
  return changed;
}

function hasNotificationWithId(id) {
  const fixedId = String(id || "").trim();
  if (!fixedId) return false;
  return (state.notifications || []).some((item) => String(item?.id || "") === fixedId);
}

function findCountyLeadUsers(county) {
  const normalizedCounty = normalizeCounty(String(county || ""));
  const preferredRoles = ["County Coordinator", "Cluster Supervisor"];
  const activeUsers = (state.users || []).filter((user) => user && user.active !== false);
  const countyLeads = activeUsers.filter((user) => normalizeCounty(String(user.county || "")) === normalizedCounty && preferredRoles.includes(String(user.role || "")));
  if (countyLeads.length > 0) {
    return countyLeads;
  }
  return activeUsers.filter((user) => ["maxwel.papai", "steve.wafula"].includes(String(user.username || "").trim().toLowerCase()));
}

function estimateStorageUsageBytes() {
  try {
    return new Blob([JSON.stringify(getSharedState() || {})]).size;
  } catch (_) {
    return JSON.stringify(getSharedState() || {}).length;
  }
}

function computeAssessmentKitForecastRows() {
  const stocks = state.settings?.logistics?.assessmentKitStock || {};
  const now = Date.now();
  const sinceMs = now - 30 * 24 * 60 * 60 * 1000;
  return OPERATING_COUNTIES.map((county) => {
    const stock = Math.max(0, Number(stocks[county] ?? 25));
    const assessed = (state.cases || []).filter((c) => normalizeCounty(String(c.county || "")) === county).filter((c) => {
      const t = getCaseAssessmentMs(c);
      return t && t >= sinceMs && t <= now;
    }).length;
    const ratePerDay = assessed / 30;
    const daysRemaining = ratePerDay > 0 ? stock / ratePerDay : Infinity;
    return { county, stock, assessedLast30d: assessed, ratePerDay, daysRemaining };
  });
}

function getCurrentIsoWeekStart(date) {
  const dt = date instanceof Date ? new Date(date.getTime()) : new Date();
  const day = dt.getDay();
  const diff = (day + 6) % 7;
  dt.setDate(dt.getDate() - diff);
  dt.setHours(0, 0, 0, 0);
  return dt;
}

function countAssessmentsBetween(startMs, endMs) {
  return (state.cases || []).filter((c) => {
    const t = getCaseAssessmentMs(c);
    return t && t >= startMs && t < endMs;
  }).length;
}

function ensureFridayPilotSnapshot() {
  const now = new Date();
  const day = now.getDay();
  if (day !== 5 || now.getHours() < 8) {
    return false;
  }
  const weekStart = getCurrentIsoWeekStart(now);
  const id = `FPS-${weekStart.toISOString().slice(0, 10)}`;
  if ((state.staffReports || []).some((report) => String(report?.id || "") === id)) {
    return false;
  }

  const currentWeekStartMs = weekStart.getTime();
  const lastWeekStartMs = currentWeekStartMs - 7 * 24 * 60 * 60 * 1000;
  const nextWeekStartMs = currentWeekStartMs + 7 * 24 * 60 * 60 * 1000;
  const thisWeekAssessments = countAssessmentsBetween(currentWeekStartMs, nextWeekStartMs);
  const lastWeekAssessments = countAssessmentsBetween(lastWeekStartMs, currentWeekStartMs);
  const delta = thisWeekAssessments - lastWeekAssessments;
  const lines = [
    "NEPAS Weekly Pilot Snapshot",
    `Week Starting: ${formatShortDate(weekStart.toISOString())}`,
    `Assessments this week: ${thisWeekAssessments}`,
    `Assessments last week: ${lastWeekAssessments}`,
    `Difference: ${delta >= 0 ? "+" : ""}${delta}`,
    "",
    "This automated Friday snapshot compares current-week assessment throughput to the previous week for PI oversight."
  ];
  const ts = nowISO();
  const fileName = `NEPAS_Weekly_Pilot_Snapshot_${weekStart.toISOString().slice(0, 10)}.pdf`;
  state.staffReports = Array.isArray(state.staffReports) ? state.staffReports : [];
  state.staffReports.push({
    id,
    type: "Weekly Pilot Snapshot",
    title: `Weekly Pilot Snapshot (${weekStart.toISOString().slice(0, 10)})`,
    details: lines.join("\n"),
    category: "Pilot Snapshot",
    countyOrigin: "National",
    submittedBy: "System",
    submittedByUsername: "system",
    submittedAt: ts,
    updatedAt: ts,
    status: "Approved",
    approvedBy: "System",
    approvedAt: ts,
    fileName,
    fileData: makeSimplePdfDataUrl(lines)
  });
  notifyUserDeterministic("maxwel.papai", `NTF-FRIDAY-SNAPSHOT-${id}-max`, `Weekly Pilot Snapshot generated: ${id}.`, { kind: "pilot_snapshot", reportId: id });
  notifyUserDeterministic("susannah.leppanen", `NTF-FRIDAY-SNAPSHOT-${id}-sus`, `Weekly Pilot Snapshot generated: ${id}.`, { kind: "pilot_snapshot", reportId: id });
  addActivity("REPORT", `Friday pilot snapshot generated: ${id}`, "System");
  return true;
}

function ensureMonthlyCountyStatusReports() {
  const now = new Date();
  if (now.getDate() > 7) {
    return false;
  }
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  let changed = false;
  OPERATING_COUNTIES.map((county) => normalizeCounty(county)).forEach((county) => {
    const id = `MONTHLY-COUNTY-${monthKey}-${county.replace(/\s+/g, "-").toUpperCase()}`;
    const exists = (state.staffReports || []).some((item) => String(item.id || "") === id);
    if (exists) {
      return;
    }
    const countyCases = (state.cases || []).filter((item) => normalizeCounty(String(item.county || "")) === county);
    const assessed = countyCases.filter((item) => Number.isFinite(Number(item.score)));
    const highRisk = assessed.filter((item) => isCaseHighRisk(item));
    const referred = countyCases.filter((item) => String(item.referralFacility || "").trim());
    const arrived = countyCases.filter((item) => String(item.arrivedAt || "").trim());
    const details = [
      `Monthly County Status Report: ${county}`,
      `Reporting month: ${monthKey}`,
      "",
      `Registered cases: ${countyCases.length}`,
      `Assessments completed: ${assessed.length}`,
      `High-Risk cases: ${highRisk.length}`,
      `Referrals documented: ${referred.length}`,
      `Arrivals documented: ${arrived.length}`,
      "",
      "This report was generated automatically by the NEPAS Agent for stakeholder monitoring."
    ].join("\n");
    state.staffReports.push({
      id,
      title: `Monthly County Status Report - ${county} (${monthKey})`,
      type: "Monthly County Status Report",
      details,
      countyOrigin: county,
      submittedBy: "NEPAS Agent",
      submittedByUsername: "nepas.agent",
      submittedAt: nowISO(),
      updatedAt: nowISO(),
      status: "Approved",
      approvedBy: "NEPAS Agent",
      approvedAt: nowISO(),
      archivedAt: "",
      fileName: `${id}.pdf`,
      fileData: makeTextPdfDataUrl(details),
      agentGenerated: true
    });
    changed = true;
  });
  return changed;
}

async function runCountySyncOutreachAutomation() {
  const now = Date.now();
  let changed = false;
  for (const hb of (state.deviceHeartbeats || [])) {
    if (!hb || !hb.id) continue;
    const lastSeen = getHeartbeatLastSeenMs(hb);
    if (!lastSeen || now - lastSeen < AGENT_SYNC_OUTREACH_STALE_MS) continue;
    const staleDateId = new Date(now).toISOString().slice(0, 10);
    const leads = findCountyLeadUsers(hb.county);
    for (const lead of leads) {
      const notifyId = `NTF-SYNC-OUTREACH-${hb.id}-${lead.username}-${staleDateId}`;
      if (hasNotificationWithId(notifyId)) {
        continue;
      }
      const message = `County sync check-in: ${hb.county || "Unassigned county"} has not synced for over 24 hours at ${hb.facility || hb.location || hb.id}. Please check the field device and confirm connectivity.`;
      notifyUserDeterministic(lead.username, notifyId, message, { kind: "sync_outreach", county: hb.county, deviceId: hb.id });
      await sendEmailJsEmail({
        toEmail: String(lead.email || "").trim().toLowerCase(),
        toName: String(lead.name || "County Lead"),
        username: String(lead.username || ""),
        subject: `NEPAS Sync Check-In: ${hb.county || "County"}`,
        message
      }).catch(() => {});
      changed = true;
    }
  }
  return changed;
}

function hasCompletedTrainingMaterial(materialId, username) {
  const fixedMaterial = String(materialId || "").trim();
  const fixedUser = String(username || "").trim().toLowerCase();
  return (state.trainingCompletions || []).some((entry) => String(entry.materialId || "") === fixedMaterial && String(entry.username || "").trim().toLowerCase() === fixedUser);
}

function markTrainingMaterialCompleted(materialId, user) {
  if (!user || !materialId) {
    return false;
  }
  if (!Array.isArray(state.trainingCompletions)) {
    state.trainingCompletions = [];
  }
  const username = String(user.username || "").trim().toLowerCase();
  if (hasCompletedTrainingMaterial(materialId, username)) {
    return false;
  }
  const record = {
    id: `TC-${materialId}-${username}`,
    materialId: String(materialId || "").trim(),
    username,
    name: String(user.name || ""),
    county: normalizeCounty(String(user.county || "")),
    completedAt: nowISO(),
    updatedAt: nowISO(),
    createdAt: nowISO()
  };
  state.trainingCompletions.push(record);
  addActivity("TRAINING", `Audio training completed: ${record.materialId}`, user.name);
  notifyUserByUsername(username, `Audio training material completed successfully.`, { kind: "training_completion", materialId: record.materialId });
  return true;
}

async function runTrainingCompletionReminderAutomation() {
  const materials = (state.trainingMaterials || []).filter((item) => item && !item.deletedAt);
  if (materials.length === 0) {
    return false;
  }
  let changed = false;
  const dateId = new Date().toISOString().slice(0, 10);
  for (const material of materials) {
    const publishedAt = new Date(String(material.ts || material.createdAt || "")).getTime();
    if (!Number.isFinite(publishedAt) || Date.now() - publishedAt < 48 * 60 * 60 * 1000) {
      continue;
    }
    const recipients = getTrainingAudienceRecipients(material.audienceKeys || material.audienceKey || material.audience, material.byUsername || "");
    for (const user of recipients) {
      if (hasCompletedTrainingMaterial(material.id, user.username)) {
        continue;
      }
      const notifyId = `NTF-AUDIO-REM-${material.id}-${user.username}-${dateId}`;
      if (hasNotificationWithId(notifyId)) {
        continue;
      }
      const materialKind = material.materialType === "audio" ? "audio training material" : "learning material";
      const message = `Reminder: please access the ${materialKind} "${material.title}" in the Training section.`;
      notifyUserDeterministic(user.username, notifyId, message, { kind: "training_material_reminder", materialId: material.id });
      changed = true;
    }
  }
  return changed;
}

async function runLiveSessionAutomation() {
  const user = getCurrentUser();
  const now = Date.now();
  let changed = false;
  state.trainings = normalizeTrainings(state.trainings || []);
  for (const session of state.trainings) {
    if (!session || String(session.sessionType || "") !== "live") {
      continue;
    }
    const startMs = new Date(String(session.startAt || "")).getTime();
    const endMs = session.endedAt ? new Date(String(session.endedAt || "")).getTime() : new Date(String(session.endAt || "")).getTime();
    session.reminders = session.reminders || { preSessionWhatsAppAt: "", postSessionWhatsAppAt: "" };
    const recipients = getLiveSessionRecipients(session);
    if (
      Number.isFinite(startMs) &&
      startMs - now <= LIVE_SESSION_REMINDER_WINDOW_MS &&
      startMs - now >= 0 &&
      !session.reminders.preSessionWhatsAppAt
    ) {
      recipients.forEach((recipient) => {
        notifyUserDeterministic(
          recipient.username,
          `NTF-LIVE-REM-${session.id}-${recipient.username}`,
          `Live session reminder: "${session.title}" starts at ${formatDateTime(session.startAt)}. Open Training to join the waiting room.`,
          { kind: "live_session_reminder", sessionId: session.id }
        );
      });
      if (user && isLiveSessionModerator(user, session)) {
        await notifyLiveSessionAudienceByWhatsApp(
          session,
          `"${session.title}" starts in about 15 minutes. Tap the link below to join the NEPAS waiting room.`,
          user.username
        );
      }
      session.reminders.preSessionWhatsAppAt = nowISO();
      session.updatedAt = nowISO();
      changed = true;
    }
    if (await processLiveSessionDelayMode(session, user, now, false)) {
      changed = true;
    }
    if (getLiveSessionPhase(session) === "live") {
      (session.participants || []).forEach((participant) => {
        const lastSeen = new Date(String(participant.lastSeenAt || participant.joinedAt || "")).getTime();
        if (Number.isFinite(lastSeen) && now - lastSeen > LIVE_SESSION_DROPOUT_GRACE_MS && participant.status !== "reconnecting") {
          participant.status = "reconnecting";
          participant.dropReason = "Likely Safaricom/Airtel timeout";
          changed = true;
        }
      });
    }
    if (
      (session.endedAt || (Number.isFinite(endMs) && now > endMs && session.trainerArrivedAt)) &&
      !session.endedAt
    ) {
      session.endedAt = nowISO();
      session.status = "Completed";
      session.delayMode = false;
      session.updatedAt = nowISO();
      changed = true;
    }
    if (
      session.endedAt &&
      new Date(String(session.endedAt || "")).getTime() + LIVE_SESSION_SUMMARY_DELAY_MS <= now &&
      !session.reminders.postSessionWhatsAppAt
    ) {
      const summaryLink = session.recordingLink || getLiveSessionJoinUrl(session.id);
      recipients.forEach((recipient) => {
        notifyUserDeterministic(
          recipient.username,
          `NTF-LIVE-SUMMARY-${session.id}-${recipient.username}`,
          `Thank you for joining "${session.title}". You can find the summary and recording here: ${summaryLink}`,
          { kind: "live_session_summary", sessionId: session.id }
        );
      });
      if (user && isLiveSessionModerator(user, session)) {
        await notifyLiveSessionAudienceByWhatsApp(
          session,
          `Thank you for joining the ${session.county || "NEPAS"} training. You can find the summary and recorded audio here: ${summaryLink}`,
          user.username
        );
      }
      session.reminders.postSessionWhatsAppAt = nowISO();
      session.updatedAt = nowISO();
      changed = true;
    }
  }
  return changed;
}

function runDiscussionAutomation() {
  const now = Date.now();
  let changed = false;
  state.discussionRooms = normalizeDiscussionRooms(state.discussionRooms || []);
  for (const room of state.discussionRooms) {
    if (!room || String(room.status || "") === "closed") {
      continue;
    }
    room.agentMessages = Array.isArray(room.agentMessages) ? room.agentMessages : [];
    room.attendance = Array.isArray(room.attendance) ? room.attendance : [];
    const endMs = new Date(String(room.endAt || "")).getTime();
    const activeAttendees = room.attendance.filter((entry) => String(entry.status || "") !== "left");

    if (String(room.type || "") === "breakout" && Number.isFinite(endMs) && endMs - now <= 5 * 60 * 1000 && endMs - now > 0 && !room.fiveMinuteNoticeAt) {
      room.agentMessages.push({
        id: `DISC-FIVE-${room.id}`,
        ts: nowISO(),
        text: "5 minutes remaining. Please appoint a scribe to summarize your conclusion."
      });
      room.fiveMinuteNoticeAt = nowISO();
      room.updatedAt = nowISO();
      changed = true;
    }

    if (String(room.status || "") === "live" && activeAttendees.length === 0 && room.startedAt) {
      room.status = "closed";
      room.endedAt = room.endedAt || nowISO();
      room.updatedAt = nowISO();
      changed = true;
    }

    if (Number.isFinite(endMs) && now > endMs && String(room.status || "") !== "closed") {
      room.status = "closed";
      room.endedAt = room.endedAt || nowISO();
      room.updatedAt = nowISO();
      changed = true;
    }

    if (String(room.status || "") === "closed" && room.recordingLink && !room.recordingPublishedAt) {
      state.trainingVideos = Array.isArray(state.trainingVideos) ? state.trainingVideos : [];
      const exists = state.trainingVideos.find((item) => String(item.sourceSessionId || "") === String(room.id || ""));
      if (!exists) {
        state.trainingVideos.push({
          id: `VID-DISC-${String(room.id || "").replace(/[^\w-]/g, "").slice(-12)}`,
          title: `${room.title} Recording`,
          videoId: extractBunnyVideoId(room.recordingLink),
          videoLink: room.recordingLink,
          externalUrl: room.recordingLink,
          notes: `Recorded discussion room for ${room.title}.`,
          createdAt: String(room.endedAt || room.updatedAt || nowISO()),
          updatedAt: nowISO(),
          by: room.createdByName || "Discussion Room",
          byUsername: room.createdByUsername || "discussion.room",
          sourceSessionId: room.id,
          deletedAt: ""
        });
      }
      room.recordingPublishedAt = nowISO();
      changed = true;
    }
  }
  return changed;
}

function ensureLiveSessionRecordingsPublished() {
  state.trainingVideos = Array.isArray(state.trainingVideos) ? state.trainingVideos : [];
  let changed = false;
  (state.trainings || []).forEach((session) => {
    if (!session || String(session.sessionType || "") !== "live") {
      return;
    }
    if (getLiveSessionPhase(session) !== "completed") {
      return;
    }
    const recordingLink = String(session.recordingLink || "").trim();
    if (!recordingLink) {
      return;
    }
    const existing = state.trainingVideos.find((item) => String(item.sourceSessionId || "") === String(session.id || ""));
    if (existing) {
      if (!existing.externalUrl) {
        existing.externalUrl = recordingLink;
        existing.updatedAt = nowISO();
        changed = true;
      }
      return;
    }
    state.trainingVideos.push({
      id: `VID-LIVE-${String(session.id || "").replace(/[^\w-]/g, "").slice(-12)}`,
      title: `${session.title} Recording`,
      videoId: extractBunnyVideoId(recordingLink),
      videoLink: recordingLink,
      externalUrl: recordingLink,
      notes: `Recorded live session from ${session.county || "NEPAS"} training.`,
      createdAt: String(session.endedAt || session.updatedAt || nowISO()),
      updatedAt: nowISO(),
      by: session.trainer || "NEPAS Live Session",
      byUsername: "live.session",
      sourceSessionId: session.id,
      deletedAt: ""
    });
    changed = true;
  });
  return changed;
}

async function runInfrastructureHealthAutomation() {
  const logistics = state.settings?.logistics || {};
  const storageLimitBytes = Math.max(1, Number(logistics.storageLimitMb || 1024) * 1024 * 1024);
  const threshold = Math.max(1, Number(logistics.storageAlertThresholdPct || 80)) / 100;
  const usageBytes = estimateStorageUsageBytes();
  let changed = false;
  const dateId = new Date().toISOString().slice(0, 10);
  if (usageBytes / storageLimitBytes >= threshold) {
    const pct = Math.round((usageBytes / storageLimitBytes) * 100);
    for (const username of ["maxwel.papai", "steve.wafula"]) {
      const notifyId = `NTF-STORAGE-${username}-${dateId}`;
      if (!hasNotificationWithId(notifyId)) {
        const message = `Infrastructure health alert: shared storage usage is at ${pct}% of the configured limit. Review cloud capacity and upgrade planning.`;
        notifyUserDeterministic(username, notifyId, message, { kind: "storage_alert", pct });
        changed = true;
      }
    }
  }

  const thresholdDays = Math.max(1, Number(logistics.kitAlertThresholdDays || 14));
  const warehouseEmail = String(logistics.warehouseEmail || "").trim().toLowerCase();
  for (const row of computeAssessmentKitForecastRows()) {
    if (!Number.isFinite(row.daysRemaining) || row.daysRemaining > thresholdDays) {
      continue;
    }
    const notifyId = `NTF-KIT-${row.county}-${dateId}`;
    if (hasNotificationWithId(notifyId)) {
      continue;
    }
    const message = `Resource allocation alert: ${row.county} may run out of assessment kits in about ${Math.max(0, Math.round(row.daysRemaining))} day(s) at the current assessment rate.`;
    notifyUserDeterministic("maxwel.papai", `${notifyId}-max`, message, { kind: "kit_alert", county: row.county });
    notifyUserDeterministic("steve.wafula", `${notifyId}-stv`, message, { kind: "kit_alert", county: row.county });
    if (warehouseEmail) {
      await sendEmailJsEmail({
        toEmail: warehouseEmail,
        toName: "Warehouse",
        subject: `NEPAS Assessment Kit Restock Alert: ${row.county}`,
        message
      }).catch(() => {});
    }
    changed = true;
  }
  return changed;
}

function startAgentAutomationLoop() {
  if (agentAutomationTimer) {
    return;
  }
  agentAutomationTimer = setInterval(async () => {
    const currentUser = getCurrentUser();
    if (!currentUser || !canRunAgentAutomation(currentUser) || isSyncingFromServer) {
      return;
    }
    let changed = false;
    changed = ensureFridayPilotSnapshot() || changed;
    changed = ensureMonthlyCountyStatusReports() || changed;
    changed = await runCountySyncOutreachAutomation() || changed;
    changed = await runTrainingCompletionReminderAutomation() || changed;
    changed = await runInfrastructureHealthAutomation() || changed;
    if (changed) {
      saveState();
      renderAppIfIdle();
    }
  }, AGENT_AUTOMATION_TICK_MS);

  if (canRunAgentAutomation(getCurrentUser())) {
    Promise.resolve().then(async () => {
      let changed = false;
      changed = ensureFridayPilotSnapshot() || changed;
      changed = ensureMonthlyCountyStatusReports() || changed;
      changed = await runCountySyncOutreachAutomation() || changed;
      changed = await runTrainingCompletionReminderAutomation() || changed;
      changed = await runInfrastructureHealthAutomation() || changed;
      if (changed) {
        saveState();
        renderAppIfIdle();
      }
    });
  }
}

function startLiveSessionAutomationLoop() {
  if (liveSessionAutomationTimer) {
    return;
  }
  liveSessionAutomationTimer = setInterval(async () => {
    const currentUser = getCurrentUser();
    if (!currentUser || !hasAccessForUser(currentUser, "training") || isSyncingFromServer) {
      return;
    }
    const changed = await runLiveSessionAutomation();
    const discussionChanged = runDiscussionAutomation();
    if (changed || discussionChanged) {
      saveState();
      renderAppIfIdle();
    }
  }, LIVE_SESSION_AUTOMATION_TICK_MS);

  if (getCurrentUser() && hasAccessForUser(getCurrentUser(), "training")) {
    Promise.resolve().then(async () => {
      const changed = await runLiveSessionAutomation();
      const discussionChanged = runDiscussionAutomation();
      if (changed || discussionChanged) {
        saveState();
        renderAppIfIdle();
      }
    });
  }
}

function canAccessIntelligence(user) {
  if (!user) return false;
  const role = String(user.role || "");
  return role === "Core Team" || role === "Super Admin";
}

function localDateId(date) {
  const dt = date instanceof Date ? date : new Date();
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function startAnalyticsLoop() {
  if (analyticsAutomationTimer) {
    return;
  }
  analyticsAutomationTimer = setInterval(() => {
    const user = getCurrentUser();
    if (!user || !canAccessIntelligence(user) || isSyncingFromServer) {
      return;
    }
    const changed = ensureAnalyticsSnapshot();
    if (changed) {
      saveState();
      renderAppIfIdle();
    }
  }, 60 * 60 * 1000);

  const user = getCurrentUser();
  if (user && canAccessIntelligence(user)) {
    const changed = ensureAnalyticsSnapshot();
    if (changed) {
      saveState();
      renderAppIfIdle();
    }
  }
}

function getCaseAssessmentMs(c) {
  if (!c || !c.score) {
    return 0;
  }
  const t = new Date(String(c.assessedAt || c.updatedAt || "")).getTime();
  return Number.isFinite(t) ? t : 0;
}

function mean(nums) {
  const n = nums.length;
  if (n === 0) return 0;
  return nums.reduce((s, v) => s + v, 0) / n;
}

function stddev(nums) {
  const n = nums.length;
  if (n <= 1) return 0;
  const m = mean(nums);
  const v = nums.reduce((s, x) => s + (x - m) * (x - m), 0) / (n - 1);
  return Math.sqrt(v);
}

function ensureAnalyticsSnapshot() {
  const user = getCurrentUser();
  if (!user || !canAccessIntelligence(user)) {
    return false;
  }
  if (!Array.isArray(state.analytics)) {
    state.analytics = [];
  }
  const latest = state.analytics[0];
  if (latest) {
    const t = new Date(String(latest.generatedAt || "")).getTime();
    if (Number.isFinite(t) && (Date.now() - t) < 24 * 60 * 60 * 1000) {
      return false;
    }
  }
  const id = `ANL-${localDateId(new Date())}`;
  const exists = (state.analytics || []).some((a) => String(a?.id || "") === id);
  if (exists) {
    return false;
  }

  const snapshot = computeAnalyticsSnapshot(new Date());
  state.analytics.unshift(snapshot);

  // Retain last 90 daily snapshots.
  const cutoff = Date.now() - 90 * 24 * 60 * 60 * 1000;
  state.analytics = normalizeAnalytics(state.analytics).filter((a) => {
    const t = new Date(String(a.generatedAt || "")).getTime();
    return !Number.isFinite(t) || t >= cutoff;
  });

  addActivity("ANALYTICS", `Analytics snapshot generated: ${snapshot.id} (${snapshot.trafficLight})`, "System");
  return true;
}

function computeAnalyticsSnapshot(now) {
  const dt = now instanceof Date ? now : new Date();
  const nowMs = dt.getTime();
  const periodDays = 30;
  const recentDays = 7;
  const baselineDays = 28;
  const startMs = nowMs - periodDays * 24 * 60 * 60 * 1000;
  const endMs = nowMs;
  const recentStartMs = nowMs - recentDays * 24 * 60 * 60 * 1000;
  const baselineStartMs = nowMs - (recentDays + baselineDays) * 24 * 60 * 60 * 1000;

  const cases = (state.cases || []).slice();
  const assessedInPeriod = cases.filter((c) => {
    const t = getCaseAssessmentMs(c);
    return t && t >= startMs && t <= endMs;
  });

  const countyMap = new Map();
  const userMap = new Map();
  const lowIntegrity = [];

  const isInRecent = (c) => {
    const t = getCaseAssessmentMs(c);
    return t && t >= recentStartMs && t <= endMs;
  };
  const isInBaseline = (c) => {
    const t = getCaseAssessmentMs(c);
    return t && t >= baselineStartMs && t < recentStartMs;
  };

  const referralDelayCases = [];
  const leakageByCounty = new Map();
  let leakageReferred = 0;
  let leakageArrived = 0;

  cases.forEach((c) => {
    if (!c || !c.caseId) return;

    // Integrity checks (intake + assessment).
    const integrity = computeClinicalIntegrity(c);
    if (integrity.low && lowIntegrity.length < 80) {
      lowIntegrity.push(integrity);
    }

    // Red alerts: severe referral with no documented arrival within 48h.
    const sev = String(c.severity || "").toLowerCase();
    const escalation = String(c.escalationStatus || "").toLowerCase() === "external referral" || String(c.stage || "").toLowerCase() === "escalation";
    if (sev === "severe" && escalation) {
      const arrived = !!String(c.arrivedAt || "").trim();
      if (!arrived) {
        const refTs = Array.isArray(c.referralTimeline) && c.referralTimeline.length ? String(c.referralTimeline[0]?.ts || "") : "";
        const refMs = new Date(refTs || String(c.assessedAt || c.updatedAt || "")).getTime();
        if (Number.isFinite(refMs) && refMs > 0 && nowMs - refMs >= 48 * 60 * 60 * 1000) {
          referralDelayCases.push(c.caseId);
        }
      }
    }

    // Leakage: high-risk flags that resulted in a documented hospital visit (arrivedAt).
    const assessedMs = getCaseAssessmentMs(c);
    if (assessedMs && assessedMs >= startMs && assessedMs <= endMs && isCaseHighRisk(c)) {
      const referred = !!String(c.referralFacility || "").trim();
      if (referred) {
        leakageReferred += 1;
        const arrived = !!String(c.arrivedAt || "").trim();
        if (arrived) {
          leakageArrived += 1;
        }
        const county = normalizeCounty(String(c.county || "Unassigned"));
        const v = leakageByCounty.get(county) || { referred: 0, arrived: 0 };
        v.referred += 1;
        if (arrived) v.arrived += 1;
        leakageByCounty.set(county, v);
      }
    }
  });

  assessedInPeriod.forEach((c) => {
    const county = normalizeCounty(String(c.county || "Unassigned"));
    const byCounty = countyMap.get(county) || {
      county,
      assessments: 0,
      highRisk: 0,
      recentAssessments: 0,
      recentHighRisk: 0,
      baselineAssessments: 0,
      baselineHighRisk: 0,
      lowIntegrity: 0
    };
    byCounty.assessments += 1;
    if (isCaseHighRisk(c)) byCounty.highRisk += 1;
    if (isInRecent(c)) {
      byCounty.recentAssessments += 1;
      if (isCaseHighRisk(c)) byCounty.recentHighRisk += 1;
    } else if (isInBaseline(c)) {
      byCounty.baselineAssessments += 1;
      if (isCaseHighRisk(c)) byCounty.baselineHighRisk += 1;
    }
    const integrity = computeClinicalIntegrity(c);
    if (integrity.low) byCounty.lowIntegrity += 1;
    countyMap.set(county, byCounty);

    const officer = String(c.assessedByUsername || c.createdByUsername || "").trim().toLowerCase() || "unknown";
    const byUser = userMap.get(officer) || {
      username: officer,
      name: String(c.assessedByName || c.createdByName || officer),
      county,
      assessments: 0,
      highRisk: 0,
      recentAssessments: 0,
      recentHighRisk: 0,
      baselineAssessments: 0,
      baselineHighRisk: 0,
      lowIntegrity: 0
    };
    byUser.assessments += 1;
    if (isCaseHighRisk(c)) byUser.highRisk += 1;
    if (isInRecent(c)) {
      byUser.recentAssessments += 1;
      if (isCaseHighRisk(c)) byUser.recentHighRisk += 1;
    } else if (isInBaseline(c)) {
      byUser.baselineAssessments += 1;
      if (isCaseHighRisk(c)) byUser.baselineHighRisk += 1;
    }
    if (integrity.low) byUser.lowIntegrity += 1;
    userMap.set(officer, byUser);
  });

  const countyMetrics = Array.from(countyMap.values()).map((m) => {
    const rate = m.assessments ? m.highRisk / m.assessments : 0;
    const recentRate = m.recentAssessments ? m.recentHighRisk / m.recentAssessments : 0;
    const baselineRate = m.baselineAssessments ? m.baselineHighRisk / m.baselineAssessments : 0;
    const impossible = m.recentAssessments >= 10 && (recentRate === 0 || recentRate === 1);
    return { ...m, rate, recentRate, baselineRate, impossible };
  });

  const userMetrics = Array.from(userMap.values()).map((m) => {
    const rate = m.assessments ? m.highRisk / m.assessments : 0;
    const recentRate = m.recentAssessments ? m.recentHighRisk / m.recentAssessments : 0;
    const baselineRate = m.baselineAssessments ? m.baselineHighRisk / m.baselineAssessments : 0;
    const impossible = m.recentAssessments >= 10 && (recentRate === 0 || recentRate === 1);
    return { ...m, rate, recentRate, baselineRate, impossible };
  });

  // Stddev anomaly detection (counties + users) using recent rates (n>=10).
  const countyRateSeries = countyMetrics.filter((m) => m.recentAssessments >= 10).map((m) => m.recentRate);
  const countyMean = mean(countyRateSeries);
  const countySd = stddev(countyRateSeries);
  countyMetrics.forEach((m) => {
    const z = countySd > 0 ? (m.recentRate - countyMean) / countySd : 0;
    m.z = z;
    m.anomaly = (m.recentAssessments >= 10 && (Math.abs(z) >= 2 || m.impossible)) ? "Yes" : "";
  });

  const userRateSeries = userMetrics.filter((m) => m.recentAssessments >= 10).map((m) => m.recentRate);
  const userMean = mean(userRateSeries);
  const userSd = stddev(userRateSeries);
  userMetrics.forEach((m) => {
    const z = userSd > 0 ? (m.recentRate - userMean) / userSd : 0;
    m.z = z;
    m.anomaly = (m.recentAssessments >= 10 && (Math.abs(z) >= 2 || m.impossible)) ? "Yes" : "";
  });

  const staleDevices = (state.deviceHeartbeats || []).filter((hb) => {
    const lastSeen = getHeartbeatLastSeenMs(hb);
    return lastSeen && (nowMs - lastSeen >= PULSE_STALE_MS);
  });
  const staleByCounty = new Set(staleDevices.map((hb) => normalizeCounty(String(hb.county || ""))).filter(Boolean));

  const redAlerts = [
    {
      level: "red",
      kind: "referral_delay",
      title: "Severe cases not documented as arrived within 48h",
      count: referralDelayCases.length,
      caseIds: referralDelayCases
    }
  ].filter((a) => a.count > 0);

  const anomalyCounties = countyMetrics.filter((m) => m.anomaly).map((m) => m.county);
  const anomalyUsers = userMetrics.filter((m) => m.anomaly).map((m) => m.username);
  const yellowAlerts = [
    {
      level: "yellow",
      kind: "qc_anomaly",
      title: "Quality control anomalies detected (stddev / impossible patterns)",
      count: anomalyCounties.length + anomalyUsers.length,
      meta: { counties: anomalyCounties, users: anomalyUsers }
    },
    {
      level: "yellow",
      kind: "sync_drop",
      title: "Sync drop detected (devices stale 48h+)",
      count: staleDevices.length,
      meta: { counties: Array.from(staleByCounty.values()) }
    }
  ].filter((a) => a.count > 0);

  const trafficLight = redAlerts.length ? "red" : (yellowAlerts.length ? "yellow" : "green");

  const leakageCountyRows = Array.from(leakageByCounty.entries()).map(([county, v]) => ({
    county,
    referred: v.referred,
    arrived: v.arrived,
    pct: v.referred ? (v.arrived / v.referred) : 0
  }));
  leakageCountyRows.sort((a, b) => b.pct - a.pct);

  const integrityLowCount = lowIntegrity.length;

  return {
    id: `ANL-${localDateId(dt)}`,
    generatedAt: dt.toISOString(),
    createdAt: dt.toISOString(),
    updatedAt: dt.toISOString(),
    trafficLight,
    periodStart: new Date(startMs).toISOString(),
    periodEnd: new Date(endMs).toISOString(),
    summary: {
      assessedInPeriod: assessedInPeriod.length,
      highRiskInPeriod: assessedInPeriod.filter((c) => isCaseHighRisk(c)).length,
      lowIntegrityInPeriod: integrityLowCount
    },
    alerts: [...redAlerts, ...yellowAlerts],
    countyMetrics: countyMetrics.sort((a, b) => String(a.county).localeCompare(String(b.county))),
    userMetrics: userMetrics.sort((a, b) => String(a.name).localeCompare(String(b.name))),
    leakage: {
      referred: leakageReferred,
      arrived: leakageArrived,
      pct: leakageReferred ? leakageArrived / leakageReferred : 0,
      byCounty: leakageCountyRows
    },
    integrity: {
      lowCount: integrityLowCount,
      lowRecords: lowIntegrity
    }
  };
}

function computeClinicalIntegrity(c) {
  const missing = [];
  const assessed = !!c.score;

  // Intake required fields.
  if (!String(c.dateOfBirth || "").trim()) missing.push("dateOfBirth");
  if (!String(c.contactPhone || "").trim()) missing.push("contactPhone");
  if (!String(c.county || "").trim()) missing.push("county");
  if (!String(c.facility || "").trim()) missing.push("facility");
  if (!String(c.location || "").trim()) missing.push("location");
  if (!String(c.source || "").trim()) missing.push("source");
  if (!String(c.caregiver || "").trim()) missing.push("caregiver");

  // Assessment required fields (if assessed).
  if (assessed) {
    if (!Number.isFinite(Number(c.score))) missing.push("clinicalScore");
    const scr = c.assessmentScreening || {};
    const reqKeys = ["communication", "behavior", "function"];
    reqKeys.forEach((k) => {
      const v = scr && scr[k];
      if (v === undefined || v === null || String(v) === "") missing.push(`assessmentScreening.${k}`);
    });
    const overall = String(c.assessmentInas?.fields?.inas_j_overall_risk || "").trim();
    if (!overall) missing.push("inasOverallRisk");
    if (!String(c.recommendation || "").trim()) missing.push("recommendation");
  }

  const total = assessed ? 7 + 4 : 7;
  const completeness = total ? (1 - (missing.length / total)) : 1;
  const low = assessed ? completeness < 0.8 : completeness < 0.75;

  return {
    caseId: c.caseId,
    county: normalizeCounty(String(c.county || "")),
    facility: String(c.facility || ""),
    stage: String(c.stage || ""),
    byUsername: String(c.assessedByUsername || c.createdByUsername || "").trim().toLowerCase(),
    byName: String(c.assessedByName || c.createdByName || ""),
    completeness,
    low,
    missing
  };
}

function localDateTimeToIso(localValue) {
  const raw = String(localValue || "").trim();
  if (!raw) {
    return "";
  }
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) {
    return "";
  }
  return dt.toISOString();
}

function isoToLocalDateTime(iso) {
  const dt = new Date(String(iso || ""));
  if (Number.isNaN(dt.getTime())) {
    return "";
  }
  return new Date(dt.getTime() - dt.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function recommendedFollowupIntervalDaysForCase(c, lastOutcome) {
  const base = Number(state.settings?.caseManagement?.followupIntervalDays || 14);
  const severity = String(c?.severity || "").toLowerCase();
  const outcome = String(lastOutcome || "").toLowerCase();

  if (outcome.includes("needs more")) {
    return 7;
  }
  if (severity === "severe") {
    return 3;
  }
  if (severity === "moderate") {
    return 7;
  }
  return Number.isFinite(base) && base > 0 ? base : 14;
}

function getCaseFollowupAnchorMs(c) {
  const logs = Array.isArray(c?.followups) ? c.followups : [];
  const last = logs.length ? logs[logs.length - 1] : null;
  const candidates = [last?.ts, c?.updatedAt, c?.registeredAt, c?.createdAt];
  for (const t of candidates) {
    const ms = new Date(String(t || "")).getTime();
    if (Number.isFinite(ms) && ms > 0) {
      return ms;
    }
  }
  return Date.now();
}

function defaultAppointmentAssigneeUsername(c) {
  // Default to the case creator if present and active; otherwise pick an active user in the same facility.
  const creator = String(c?.createdByUsername || "").trim().toLowerCase();
  const creatorUser = creator ? state.users.find((u) => String(u.username || "").trim().toLowerCase() === creator && u.active !== false) : null;
  if (creatorUser && hasAccessForUser(creatorUser, "followup")) {
    return creator;
  }
  const facility = String(c?.facility || "").trim();
  const candidates = (state.users || [])
    .filter((u) => u && u.active !== false && hasAccessForUser(u, "followup") && String(u.facility || "").trim() === facility)
    .map((u) => String(u.username || "").trim().toLowerCase())
    .filter(Boolean);
  return candidates[0] || "";
}

function hasAccessForUser(user, viewKey) {
  if (!user) {
    return false;
  }
  const perms = getRolePermissionsMap(state.settings);
  const allowed = perms[user.role] || [];
  return allowed.includes(viewKey);
}

function getOpenAppointmentsForCase(caseId, type) {
  const id = String(caseId || "").trim().toUpperCase();
  const t = String(type || "").trim().toLowerCase();
  return (state.appointments || []).filter((a) => {
    if (!a || typeof a !== "object") return false;
    if (String(a.caseId || "").trim().toUpperCase() !== id) return false;
    if (t && String(a.type || "").trim().toLowerCase() !== t) return false;
    const st = String(a.status || "").toLowerCase();
    return st === "scheduled" || st === "overdue";
  });
}

function runAppointmentAutomation(options) {
  const opts = options && typeof options === "object" ? options : {};
  const allowNotifications = !!opts.allowNotifications;

  if (isAppointmentAutomationRunning) {
    return false;
  }
  isAppointmentAutomationRunning = true;

  try {
    if (!Array.isArray(state.appointments)) {
      state.appointments = [];
    }

    const now = Date.now();
    let changed = false;

    // 1) Ensure next follow-up appointments exist for relevant cases.
    (state.cases || []).forEach((c) => {
      if (!c || c.stage === "closed") return;
      if (!["followup", "intervention"].includes(String(c.stage || "").toLowerCase())) return;

      const open = getOpenAppointmentsForCase(c.caseId, "followup");
      if (open.length > 0) {
        return;
      }

      const anchorMs = getCaseFollowupAnchorMs(c);
      const lastOutcome = Array.isArray(c.followups) && c.followups.length ? c.followups[c.followups.length - 1]?.outcome : "";
      const intervalDays = recommendedFollowupIntervalDaysForCase(c, lastOutcome);
      const dueMs = anchorMs + intervalDays * 24 * 60 * 60 * 1000;
      const dueAt = new Date(dueMs).toISOString();
      const apptId = `APT-FU-${String(c.caseId || "").trim().toUpperCase()}-${anchorMs}`;
      const assignedToUsername = defaultAppointmentAssigneeUsername(c);

      const existing = state.appointments.find((a) => String(a?.id || "") === apptId);
      const record = {
        id: apptId,
        caseId: String(c.caseId || "").trim().toUpperCase(),
        county: normalizeCounty(String(c.county || "")),
        facility: String(c.facility || ""),
        type: "followup",
        status: "scheduled",
        dueAt,
        assignedToUsername,
        createdByUsername: "system",
        notes: `Auto-scheduled follow-up (${intervalDays} days).`,
        reminders: { preAt: "", dueAt: "", overdueAt: "" },
        auto: true,
        locked: false,
        createdAt: nowISO(),
        updatedAt: nowISO(),
        completedAt: "",
        completedByUsername: "",
        cancelledAt: ""
      };
      if (existing) {
        Object.assign(existing, record);
      } else {
        state.appointments.push(record);
      }
      changed = true;

      if (allowNotifications && assignedToUsername) {
        const msg = `New appointment scheduled: ${c.caseId} follow-up due ${formatDateTime(dueAt)}.`;
        notifyUserDeterministic(assignedToUsername, `NTF-APPT-${apptId}-created-${assignedToUsername}`, msg, {
          kind: "appointment",
          apptId,
          caseId: c.caseId,
          reminderType: "created"
        });
      }
    });

    // 2) Mark overdue and send reminders.
    (state.appointments || []).forEach((a) => {
      if (!a || typeof a !== "object") return;
      const status = String(a.status || "scheduled").toLowerCase();
      if (status === "completed" || status === "cancelled") return;

      const dueMs = new Date(String(a.dueAt || "")).getTime();
      if (!Number.isFinite(dueMs)) return;

      const caseRecord = findCase(String(a.caseId || "").trim());
      const severity = String(caseRecord?.severity || "").toLowerCase();
      const preWindowMs = (severity === "severe" || severity === "moderate") ? 24 * 60 * 60 * 1000 : 2 * 24 * 60 * 60 * 1000;
      const to = String(a.assignedToUsername || "").trim().toLowerCase();
      const reminders = a.reminders && typeof a.reminders === "object" ? a.reminders : { preAt: "", dueAt: "", overdueAt: "" };

      if (status === "scheduled" && now > dueMs) {
        a.status = "overdue";
        a.updatedAt = nowISO();
        changed = true;
      }

      if (!allowNotifications || !to) {
        a.reminders = reminders;
        return;
      }

      // Pre-reminder
      if (!reminders.preAt && dueMs - now <= preWindowMs && dueMs - now > 0) {
        const msg = `Appointment reminder: ${a.caseId} is due on ${formatDateTime(a.dueAt)}.`;
        notifyUserDeterministic(to, `NTF-APPT-${a.id}-pre-${to}`, msg, { kind: "appointment", apptId: a.id, caseId: a.caseId, reminderType: "pre" });
        reminders.preAt = nowISO();
        a.updatedAt = nowISO();
        changed = true;
      }

      // Due reminder
      if (!reminders.dueAt && now >= dueMs && now - dueMs <= 6 * 60 * 60 * 1000) {
        const msg = `Appointment due now: ${a.caseId}. Please record follow-up once completed.`;
        notifyUserDeterministic(to, `NTF-APPT-${a.id}-due-${to}`, msg, { kind: "appointment", apptId: a.id, caseId: a.caseId, reminderType: "due" });
        reminders.dueAt = nowISO();
        a.updatedAt = nowISO();
        changed = true;
      }

      // Overdue reminder (once)
      if (String(a.status || "").toLowerCase() === "overdue" && !reminders.overdueAt && now - dueMs >= 6 * 60 * 60 * 1000) {
        const msg = `Appointment overdue: ${a.caseId}. Please follow up as soon as possible.`;
        notifyUserDeterministic(to, `NTF-APPT-${a.id}-overdue-${to}`, msg, { kind: "appointment", apptId: a.id, caseId: a.caseId, reminderType: "overdue" });
        reminders.overdueAt = nowISO();
        a.updatedAt = nowISO();
        changed = true;
      }

      a.reminders = reminders;
    });

    if (changed) {
      state.appointments = normalizeAppointments(state.appointments);
    }
    return changed;
  } finally {
    isAppointmentAutomationRunning = false;
  }
}

function renderFollowup() {
  const user = getCurrentUser();
  const followupCases = getVisibleCases(user).filter((c) => ["followup", "intervention", "escalation"].includes(c.stage));
  renderAgentDraftPanel("followup", followupCases, "followup");

  // Appointments (auto + manual scheduling)
  const appointmentSummary = document.getElementById("appointmentSummary");
  const appointmentCaseSelect = document.getElementById("appointmentCase");
  const appointmentTable = document.getElementById("appointmentTable");
  const relevantApptCases = followupCases.filter((c) => ["followup", "intervention"].includes(String(c.stage || "").toLowerCase()));
  const visibleCaseIds = new Set(relevantApptCases.map((c) => String(c.caseId || "").trim().toUpperCase()));
  const visibleAppointments = (state.appointments || [])
    .filter((a) => a && visibleCaseIds.has(String(a.caseId || "").trim().toUpperCase()))
    .slice()
    .sort((a, b) => String(a.dueAt || "").localeCompare(String(b.dueAt || "")));

  if (appointmentCaseSelect) {
    appointmentCaseSelect.innerHTML =
      `<option value="">Select case</option>` +
      relevantApptCases.map((c) => `<option value="${c.caseId}">${c.caseId}</option>`).join("");
  }

  if (appointmentSummary) {
    const now = Date.now();
    const open = visibleAppointments.filter((a) => ["scheduled", "overdue"].includes(String(a.status || "").toLowerCase())).length;
    const overdue = visibleAppointments.filter((a) => String(a.status || "").toLowerCase() === "overdue").length;
    const dueSoon = visibleAppointments.filter((a) => {
      const st = String(a.status || "").toLowerCase();
      if (st !== "scheduled") return false;
      const due = new Date(String(a.dueAt || "")).getTime();
      return Number.isFinite(due) && due - now <= 48 * 60 * 60 * 1000 && due - now > 0;
    }).length;
    appointmentSummary.innerHTML = [
      ["Open Appointments", open],
      ["Due Soon (48h)", dueSoon],
      ["Overdue", overdue]
    ]
      .map(([label, value]) => `<div class="kpi-card"><h4>${label}</h4><p>${value}</p></div>`)
      .join("");
  }

	  if (appointmentTable) {
    const openRows = visibleAppointments
      .filter((a) => ["scheduled", "overdue"].includes(String(a.status || "").toLowerCase()))
      .slice(0, 50);
    appointmentTable.innerHTML =
      openRows
        .map((a) => {
          const status = String(a.status || "").toLowerCase();
          const assignee = state.users.find((u) => String(u.username || "").trim().toLowerCase() === String(a.assignedToUsername || "").trim().toLowerCase());
          const assignedName = assignee ? assignee.name : (a.assignedToUsername || "-");
          return `<tr>
            <td>${escapeHtml(a.caseId)}</td>
            <td>${escapeHtml(title(a.type))}</td>
            <td>${escapeHtml(formatDateTime(a.dueAt))}</td>
            <td><span class="status ${status === "overdue" ? "severe" : "mild"}">${escapeHtml(title(status))}</span></td>
            <td>${escapeHtml(assignedName)}</td>
            <td>
              <button class="btn ghost" data-appt-action="complete" data-appt-id="${escapeHtml(a.id)}">Complete</button>
              <button class="btn ghost" data-appt-action="reschedule" data-appt-id="${escapeHtml(a.id)}">Reschedule</button>
              <button class="btn ghost" data-appt-action="cancel" data-appt-id="${escapeHtml(a.id)}">Cancel</button>
            </td>
          </tr>`;
        })
        .join("") || `<tr><td colspan="6" class="empty">No open appointments.</td></tr>`;

    appointmentTable.querySelectorAll("button[data-appt-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = String(btn.getAttribute("data-appt-id") || "");
        const appt = (state.appointments || []).find((a) => String(a?.id || "") === id);
        if (!appt) return;

        const action = String(btn.getAttribute("data-appt-action") || "");
        if (action === "complete") {
          // Jump to follow-up form and preselect the case.
          const followSel = document.getElementById("followupCase");
          if (followSel instanceof HTMLSelectElement) {
            followSel.value = appt.caseId;
          }
          const notesField = followupForm ? followupForm.querySelector("textarea[name='notes']") : null;
          if (notesField instanceof HTMLTextAreaElement) {
            notesField.focus();
          }
          return;
        }

        if (action === "reschedule") {
          if (!appointmentForm) return;
          const idField = appointmentForm.querySelector("input[name='appointmentId']");
          const caseField = appointmentForm.querySelector("select[name='caseId']");
          const dueField = appointmentForm.querySelector("input[name='dueAt']");
          const typeField = appointmentForm.querySelector("select[name='type']");
          const notesField = appointmentForm.querySelector("textarea[name='notes']");
          if (idField instanceof HTMLInputElement) idField.value = appt.id;
          if (caseField instanceof HTMLSelectElement) caseField.value = appt.caseId;
          if (dueField instanceof HTMLInputElement) dueField.value = isoToLocalDateTime(appt.dueAt);
          if (typeField instanceof HTMLSelectElement) typeField.value = String(appt.type || "followup");
          if (notesField instanceof HTMLTextAreaElement) notesField.value = String(appt.notes || "");
          dueField?.focus?.();
          return;
        }

        if (action === "cancel") {
          appt.status = "cancelled";
          appt.cancelledAt = nowISO();
          appt.updatedAt = nowISO();
          addActivity(appt.caseId, "Appointment cancelled", user.name);
          saveState();
          renderApp();
        }
      });
    });
	  }

	  renderSmsOutboxPanel(user, followupCases);

	  const select = document.getElementById("followupCase");
  select.innerHTML = `<option value="">Select case</option>` + followupCases.map((c) => `<option value="${c.caseId}">${c.caseId}</option>`).join("");

  const tbody = document.getElementById("followupTable");
  tbody.innerHTML = followupCases
    .map((c) => {
      const logs = Array.isArray(c.followups) ? c.followups : [];
      const last = logs[logs.length - 1];
      return `<tr>
        <td>${c.caseId}</td>
        <td>${last ? last.outcome : "-"}</td>
        <td>${logs.length}</td>
        <td>${title(c.stage)}</td>
      </tr>`;
    })
    .join("") || `<tr><td colspan="4" class="empty">No follow-up records yet.</td></tr>`;
}

function renderSmsOutboxPanel(user, followupCases) {
  if (!smsOutboxSummary || !smsOutboxTable || !user) {
    return;
  }
  const visibleCaseIds = new Set((followupCases || []).map((c) => String(c.caseId || "").trim().toUpperCase()));
  const items = (state.smsOutbox || [])
    .filter((m) => m && !m.deletedAt && visibleCaseIds.has(String(m.caseId || "").trim().toUpperCase()))
    .slice()
    .sort((a, b) => String(b.scheduledAt || "").localeCompare(String(a.scheduledAt || "")));

  const queued = items.filter((m) => String(m.status || "").toLowerCase() === "queued").length;
  const sent = items.filter((m) => String(m.status || "").toLowerCase() === "sent").length;
  smsOutboxSummary.innerHTML = [
    ["Queued SMS", queued],
    ["Sent (Demo)", sent]
  ]
    .map(([label, value]) => `<div class="kpi-card"><h4>${label}</h4><p>${value}</p></div>`)
    .join("");

  smsOutboxTable.innerHTML =
    items
      .slice(0, 50)
      .map((m) => `<tr>
        <td>${escapeHtml(m.caseId)}</td>
        <td>${escapeHtml(m.toPhoneMasked || maskPhone(m.toPhone))}</td>
        <td>${escapeHtml(formatDateTime(m.scheduledAt))}</td>
        <td><span class="status ${String(m.status || "").toLowerCase() === "sent" ? "mild" : "moderate"}">${escapeHtml(title(m.status))}</span></td>
        <td class="mono">${escapeHtml(String(m.message || "").slice(0, 90))}${String(m.message || "").length > 90 ? "..." : ""}</td>
      </tr>`)
      .join("") || `<tr><td colspan="5" class="empty">No SMS check-ins yet.</td></tr>`;
}

function renderSupport() {
  const user = getCurrentUser();
  if (!canAccessSupport(user)) {
    return;
  }
  const supportCases = getVisibleCases(user);

  const select = document.getElementById("supportCase");
  select.innerHTML = `<option value="">Select case</option>` + supportCases.map((c) => `<option value="${c.caseId}">${c.caseId}</option>`).join("");

  const tbody = document.getElementById("supportTable");
  tbody.innerHTML = supportCases
    .map((c) => {
      const supportLogs = Array.isArray(c.support) ? c.support : [];
      const latest = supportLogs[supportLogs.length - 1];
      return `<tr>
        <td>${c.caseId}</td>
        <td>${latest ? latest.service : "-"}</td>
        <td>${supportLogs.length}</td>
        <td>${formatDateTime(c.updatedAt)}</td>
      </tr>`;
    })
      .join("") || `<tr><td colspan="4" class="empty">No caregiver support entries yet.</td></tr>`;
}

function getLiveSessionPhase(session) {
  if (!session || String(session.sessionType || "") !== "live") {
    return "standard";
  }
  if (session.endedAt || String(session.status || "").trim().toLowerCase() === "completed") {
    return "completed";
  }
  if (session.trainerArrivedAt || String(session.status || "").trim().toLowerCase() === "ongoing") {
    return "live";
  }
  return "waiting";
}

function isLiveSessionDelayMode(session) {
  return !!(session && session.delayMode && getLiveSessionPhase(session) === "waiting");
}

function getLiveSessionDelayState(session) {
  if (!session || typeof session !== "object") {
    return {
      enabledAt: "",
      holdMessageAt: "",
      lastActivityAt: "",
      nextActivityIndex: 0,
      currentActivityKey: "",
      promptLog: [],
      pulseEntries: [],
      lieResponses: [],
      scenarioResponses: [],
      expertQuestions: []
    };
  }
  session.delayState = session.delayState && typeof session.delayState === "object" ? session.delayState : {};
  session.delayState.enabledAt = String(session.delayState.enabledAt || "").trim();
  session.delayState.holdMessageAt = String(session.delayState.holdMessageAt || "").trim();
  session.delayState.lastActivityAt = String(session.delayState.lastActivityAt || "").trim();
  session.delayState.nextActivityIndex = Number.isFinite(Number(session.delayState.nextActivityIndex)) ? Number(session.delayState.nextActivityIndex) : 0;
  session.delayState.currentActivityKey = String(session.delayState.currentActivityKey || "").trim();
  session.delayState.promptLog = Array.isArray(session.delayState.promptLog) ? session.delayState.promptLog : [];
  session.delayState.pulseEntries = Array.isArray(session.delayState.pulseEntries) ? session.delayState.pulseEntries : [];
  session.delayState.lieResponses = Array.isArray(session.delayState.lieResponses) ? session.delayState.lieResponses : [];
  session.delayState.scenarioResponses = Array.isArray(session.delayState.scenarioResponses) ? session.delayState.scenarioResponses : [];
  session.delayState.expertQuestions = Array.isArray(session.delayState.expertQuestions) ? session.delayState.expertQuestions : [];
  return session.delayState;
}

function getLiveSessionDelayActivity(session, index) {
  const safeIndex = Math.max(0, Number(index || 0)) % LIVE_SESSION_DELAY_SEQUENCE.length;
  const county = String(session?.county || "your county").trim() || "your county";
  const title = String(session?.title || "NEPAS Live Session").trim();
  const items = {
    pulse: {
      key: "pulse",
      label: "Pulse Check",
      intro: "While we wait for the technical setup, tell the Agent in one word what is hardest during a home screening in your county.",
      message: `NEPAS Delay Mode: Pulse Check for "${title}". Reply with WORD: <one word>. Prompt: In one word, what is the biggest challenge you face during a home screening in ${county}?`
    },
    lie: {
      key: "lie",
      label: "Two Truths and a Clinical Lie",
      intro: "Pick the single statement that is not correct and the Agent will send you a quick pro tip.",
      correctAnswer: "2",
      message: `NEPAS Delay Mode: Two Truths and a Clinical Lie for "${title}". Reply with LIE 1, LIE 2, or LIE 3.\n1. The live session waiting room stays locked until the trainer arrives.\n2. Severe neurodevelopmental cases should remain in county follow-up without escalation.\n3. Attendance pings help protect trainees who drop out because of network issues.`
    },
    scenario: {
      key: "scenario",
      label: "60-Second Scenario",
      intro: "Record a quick first response for a concerned parent. Voice notes are best, but typed replies also count.",
      message: `NEPAS Delay Mode: 60-Second Scenario for "${title}". A parent says: "My child is 2 years old, avoids eye contact, and gets distressed by loud sounds." Reply with a WhatsApp voice note or type SCENARIO: <your first response>. Best responses will be shared during discussion.`
    },
    expert: {
      key: "expert",
      label: "Ask the Expert",
      intro: "Send a question for the trainer or PI. We will queue it for the live discussion start.",
      message: `NEPAS Delay Mode: Ask the Expert for "${title}". Send QUESTION: <your question> and we will add it to the anonymous queue for the trainer and core team.`
    }
  };
  return items[LIVE_SESSION_DELAY_SEQUENCE[safeIndex]] || items.pulse;
}

function buildLiveSessionDelayWordCloud(delayState) {
  const counts = new Map();
  (delayState?.pulseEntries || []).forEach((entry) => {
    const key = String(entry.word || "").trim().toLowerCase();
    if (!key) {
      return;
    }
    counts.set(key, (counts.get(key) || 0) + 1);
  });
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 12)
    .map(([word, count]) => ({ word, count }));
}

function renderLiveSessionWaitingRoom(session, user) {
  if (!trainingLiveSessionWaiting) {
    return;
  }
  const moderator = isLiveSessionModerator(user, session);
  if (!isLiveSessionDelayMode(session)) {
    trainingLiveSessionWaiting.innerHTML = `
      <h4>Waiting for Trainer</h4>
      <p>The live NEPAS session is locked until the trainer arrives. Stay on this page and we will open the room as soon as Prof Susannah starts the session.</p>
    `;
    return;
  }
  const delayState = getLiveSessionDelayState(session);
  const activePrompt = getLiveSessionDelayActivity(session, Math.max(0, LIVE_SESSION_DELAY_SEQUENCE.indexOf(delayState.currentActivityKey)));
  const wordCloud = buildLiveSessionDelayWordCloud(delayState);
  const expertQuestions = (delayState.expertQuestions || []).slice().sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || ""))).slice(0, 4);
  const promptLog = (delayState.promptLog || []).slice().sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || ""))).slice(0, 4);
  trainingLiveSessionWaiting.innerHTML = `
    <div class="live-session-delay-head">
      <div>
        <span class="tag warning">Delay Mode Active</span>
        <h4>Waiting Room Activities Are Live</h4>
        <p>The trainer has not started the room yet. The Agent is keeping trainees engaged with short WhatsApp activities every 5 minutes.</p>
      </div>
    </div>
    <div class="live-session-delay-grid">
      <article class="live-session-delay-card">
        <h5>Current Prompt</h5>
        <p><strong>${escapeHtml(activePrompt.label)}</strong></p>
        <p>${escapeHtml(activePrompt.intro)}</p>
        <small>${delayState.lastActivityAt ? `Last sent ${formatDateTime(delayState.lastActivityAt)}` : "Prompt is ready to send."}</small>
      </article>
      <article class="live-session-delay-card">
        <h5>Pulse Check Word Cloud</h5>
        <div class="live-session-word-cloud">
          ${wordCloud.length ? wordCloud.map((entry) => `<span class="live-session-word-chip" style="font-size:${Math.min(1.4, 0.92 + entry.count * 0.1)}rem">${escapeHtml(entry.word)} <strong>${entry.count}</strong></span>`).join("") : `<span class="muted">Words from trainees will appear here as replies arrive.</span>`}
        </div>
      </article>
      <article class="live-session-delay-card">
        <h5>Activity Responses</h5>
        <ul class="live-session-delay-stats">
          <li>Clinical lie answers: <strong>${(delayState.lieResponses || []).length}</strong></li>
          <li>Scenario replies: <strong>${(delayState.scenarioResponses || []).length}</strong></li>
          <li>Expert questions: <strong>${(delayState.expertQuestions || []).length}</strong></li>
        </ul>
      </article>
      <article class="live-session-delay-card">
        <h5>Ask the Expert Queue</h5>
        ${expertQuestions.length ? `<ul class="live-session-delay-queue">${expertQuestions.map((entry) => `<li><strong>${moderator ? escapeHtml(entry.name || "Anonymous") : "Anonymous"}</strong><span>${escapeHtml(entry.question)}</span></li>`).join("")}</ul>` : `<p class="muted">Questions from trainees will stack here for the trainer and PI.</p>`}
      </article>
    </div>
    ${promptLog.length ? `<div class="live-session-delay-log"><h5>Sent During Delay</h5><ul>${promptLog.map((entry) => `<li><strong>${escapeHtml(entry.label)}</strong><span>${formatDateTime(entry.ts)}</span></li>`).join("")}</ul></div>` : ""}
  `;
}

async function processLiveSessionDelayMode(session, moderatorUser, now = Date.now(), force = false) {
  if (!session || !isLiveSessionDelayMode(session)) {
    return false;
  }
  const delayState = getLiveSessionDelayState(session);
  let changed = false;
  if (!delayState.enabledAt) {
    delayState.enabledAt = nowISO();
    changed = true;
  }
  if (!moderatorUser || !isLiveSessionModerator(moderatorUser, session)) {
    return changed;
  }
  if (!delayState.holdMessageAt) {
    await notifyLiveSessionAudienceByWhatsApp(
      session,
      `Hold tight. "${session.title}" is in delay mode while the trainer completes setup. We will keep you engaged here and send the join link the moment the room opens.`,
      moderatorUser.username
    );
    delayState.holdMessageAt = nowISO();
    session.updatedAt = nowISO();
    changed = true;
  }
  const lastPromptMs = new Date(String(delayState.lastActivityAt || "")).getTime();
  if (!force && Number.isFinite(lastPromptMs) && now - lastPromptMs < LIVE_SESSION_DELAY_ACTIVITY_MS) {
    return changed;
  }
  const activity = getLiveSessionDelayActivity(session, delayState.nextActivityIndex || 0);
  const recipients = getLiveSessionRecipients(session, moderatorUser.username);
  const cycleStamp = Date.now();
  recipients.forEach((recipient) => {
    notifyUserDeterministic(
      recipient.username,
      `NTF-LIVE-DELAY-${session.id}-${activity.key}-${cycleStamp}-${recipient.username}`,
      `${activity.label}: ${activity.intro}`,
      { kind: "live_session_delay", sessionId: session.id, delayActivity: activity.key }
    );
  });
  await notifyLiveSessionAudienceByWhatsApp(session, activity.message, moderatorUser.username);
  delayState.lastActivityAt = nowISO();
  delayState.currentActivityKey = activity.key;
  delayState.nextActivityIndex = (Number(delayState.nextActivityIndex || 0) + 1) % LIVE_SESSION_DELAY_SEQUENCE.length;
  delayState.promptLog = Array.isArray(delayState.promptLog) ? delayState.promptLog : [];
  delayState.promptLog.push({
    id: `DLY-${session.id}-${cycleStamp}`,
    key: activity.key,
    label: activity.label,
    ts: nowISO()
  });
  delayState.promptLog = delayState.promptLog.slice(-12);
  session.updatedAt = nowISO();
  return true;
}

async function setLiveSessionDelayMode(sessionId, enabled) {
  const session = (state.trainings || []).find((item) => String(item.id || "") === String(sessionId || ""));
  const user = getCurrentUser();
  if (!session || !user || !isLiveSessionModerator(user, session)) {
    return;
  }
  session.delayMode = !!enabled;
  if (enabled) {
    session.status = "Delayed";
    const delayState = getLiveSessionDelayState(session);
    delayState.enabledAt = delayState.enabledAt || nowISO();
    delayState.lastActivityAt = "";
    delayState.currentActivityKey = "";
    session.updatedAt = nowISO();
    addActivity("TRAINING", `Delay mode enabled for live session: ${session.title}`, user.name);
    saveState();
    await processLiveSessionDelayMode(session, user, Date.now(), true);
    notifyUserByUsername(user.username, `Delay mode is now active for "${session.title}".`);
  } else {
    session.status = "Upcoming";
    session.delayMode = false;
    session.updatedAt = nowISO();
    addActivity("TRAINING", `Delay mode cleared for live session: ${session.title}`, user.name);
    notifyUserByUsername(user.username, `Delay mode stopped for "${session.title}".`);
  }
  saveState();
  openLiveTrainingSessionPanel(sessionId);
  renderApp();
}

function shouldUserSeeLiveSession(user, session) {
  if (!user || !session || String(session.sessionType || "") !== "live") {
    return false;
  }
  const audienceOk = isUserInTrainingAudience(user, session.audienceKeys || session.audience || "all-staff");
  if (!audienceOk && !isLiveSessionModerator(user, session)) {
    return false;
  }
  const countyScope = normalizeCounty(String(session.county || "").trim());
  if (!countyScope) {
    return true;
  }
  if (isLiveSessionModerator(user, session)) {
    return true;
  }
  return normalizeCounty(String(user.county || "").trim()) === countyScope;
}

function getVisibleLiveTrainingSessions(user, sessions) {
  return (sessions || []).filter((session) => {
    if (String(session.sessionType || "") !== "live") {
      return false;
    }
    if (!shouldUserSeeLiveSession(user, session)) {
      return false;
    }
    return getLiveSessionPhase(session) !== "completed";
  });
}

function getCompletedLiveTrainingSessions(user, sessions) {
  return (sessions || []).filter((session) => {
    if (String(session.sessionType || "") !== "live") {
      return false;
    }
    if (!shouldUserSeeLiveSession(user, session)) {
      return false;
    }
    return getLiveSessionPhase(session) === "completed";
  });
}

function isLiveSessionModerator(user, session) {
  if (!user) {
    return false;
  }
  const username = String(user.username || "").trim().toLowerCase();
  return isTrainer(user) || ["maxwel.papai", "steve.wafula"].includes(username) || user.role === "Core Team";
}

function getLiveSessionJoinUrl(sessionId) {
  const url = new URL(window.location.href);
  url.hash = `live-session=${encodeURIComponent(String(sessionId || "").trim())}`;
  return url.toString();
}

function getRequestedLiveSessionId() {
  const hash = String(window.location.hash || "").trim();
  const prefix = "#live-session=";
  if (!hash.startsWith(prefix)) {
    return "";
  }
  try {
    return decodeURIComponent(hash.slice(prefix.length));
  } catch (_) {
    return hash.slice(prefix.length);
  }
}

function clearRequestedLiveSessionId() {
  if (String(window.location.hash || "").startsWith("#live-session=")) {
    history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
  }
}

function detectWeakConnection() {
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!connection) {
    return false;
  }
  const effectiveType = String(connection.effectiveType || "").toLowerCase();
  const downlink = Number(connection.downlink || 0);
  return ["slow-2g", "2g"].includes(effectiveType) || (effectiveType === "3g" && downlink > 0 && downlink < 1.2);
}

function getLiveSessionRecipients(session, excludeUsername = "") {
  const countyScope = normalizeCounty(String(session?.county || "").trim());
  return getTrainingAudienceRecipients(session?.audienceKeys || session?.audience || "all-staff", excludeUsername)
    .filter((user) => !countyScope || normalizeCounty(String(user.county || "").trim()) === countyScope);
}

function getLiveSessionWhatsAppRecipients(session, excludeUsername = "") {
  return getLiveSessionRecipients(session, excludeUsername)
    .filter((user) => normalizeWhatsAppNumber(String(user.whatsapp || "").trim()));
}

async function notifyLiveSessionAudienceByWhatsApp(session, message, excludeUsername = "") {
  const recipients = getLiveSessionWhatsAppRecipients(session, excludeUsername);
  let sent = 0;
  for (const user of recipients) {
    const result = await sendWhatsAppMessage(
      user.whatsapp,
      `NEPAS Live Session\n\n${message}\n\nAuto-login link:\n${getLiveSessionJoinUrl(session.id)}`
    );
    if (result.ok) {
      sent += 1;
    }
  }
  return { ok: true, sent, total: recipients.length };
}

function upsertLiveSessionAttendance(sessionId, user, patch = {}) {
  const session = (state.trainings || []).find((item) => String(item.id || "") === String(sessionId || ""));
  if (!session || String(session.sessionType || "") !== "live" || !user) {
    return false;
  }
  session.participants = Array.isArray(session.participants) ? session.participants : [];
  const username = String(user.username || "").trim().toLowerCase();
  let record = session.participants.find((item) => String(item.username || "") === username);
  const ts = nowISO();
  if (!record) {
    record = {
      username,
      name: user.name,
      county: normalizeCounty(String(user.county || "").trim()),
      joinedAt: patch.joinedAt || ts,
      leftAt: "",
      lastSeenAt: patch.lastSeenAt || ts,
      status: "joined",
      dropReason: ""
    };
    session.participants.push(record);
  }
  Object.assign(record, patch);
  if (!record.joinedAt) {
    record.joinedAt = ts;
  }
  record.lastSeenAt = patch.lastSeenAt || ts;
  session.updatedAt = ts;
  return true;
}

function buildLiveSessionMeta(session) {
  const county = session.county ? `${session.county} â€¢ ` : "";
  const audience = getTrainingAudienceLabels(session.audienceKeys || session.audience || "all-staff");
  const start = session.startAt ? formatDateTime(session.startAt) : session.date || "-";
  return `${county}${audience} â€¢ ${start}`;
}

function buildLiveSessionQuestionFlag(text, user) {
  const raw = String(text || "").trim();
  if (!raw) {
    return null;
  }
  const keywords = ["audio", "video", "mute", "hear", "screen", "network", "bandwidth", "login", "link", "echo"];
  const lower = raw.toLowerCase();
  if (!keywords.some((keyword) => lower.includes(keyword))) {
    return null;
  }
  return {
    id: `FLAG-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    by: String(user?.name || "Participant"),
    username: String(user?.username || "").trim().toLowerCase(),
    text: raw,
    ts: nowISO()
  };
}

function getCurrentMonthKey() {
  return new Date().toISOString().slice(0, 7);
}

function hashString(text) {
  return String(text || "").split("").reduce((acc, ch) => ((acc << 5) - acc) + ch.charCodeAt(0), 0) >>> 0;
}

function buildPseudoQrSvg(seedText) {
  const size = 21;
  const cell = 6;
  const seed = hashString(seedText);
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size * cell} ${size * cell}" width="${size * cell}" height="${size * cell}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#ffffff"/>`;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const finder = ((x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13));
      const edge = x === 0 || y === 0 || x === size - 1 || y === size - 1;
      const value = finder
        ? ((x % 6 === 0 || y % 6 === 0 || (x > 1 && x < 5 && y > 1 && y < 5)) ? 1 : 0)
        : (((seed >> ((x + y) % 24)) + x * 7 + y * 11) % 2);
      if (value && !edge) {
        svg += `<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}" fill="#1d3f6b"/>`;
      }
    }
  }
  svg += `</svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function getUserTrainingBadges(user) {
  const username = String(user?.username || "").trim().toLowerCase();
  const completionCount = (state.trainingCompletions || []).filter((entry) => String(entry.username || "").trim().toLowerCase() === username).length;
  const bestSimulation = Math.max(0, ...(state.trainingSimulations || []).filter((entry) => String(entry.username || "").trim().toLowerCase() === username).map((entry) => Number(entry.score || 0)));
  const microCount = (state.microLearningProgress || []).filter((entry) => String(entry.username || "").trim().toLowerCase() === username && !!entry.correct).length;
  const competency = getUserCompetencyScore(user);
  const badges = [];
  if (completionCount >= 2) {
    badges.push({ name: "Master Screener", tone: "mild", detail: `${completionCount} modules completed` });
  }
  if (bestSimulation >= 80) {
    badges.push({ name: "Neuro-Specialist", tone: "info", detail: `Best simulator score ${bestSimulation}%` });
  }
  if (microCount >= MICRO_LEARNING_LESSONS.length) {
    badges.push({ name: "Voice Note Finisher", tone: "warning", detail: "All micro-learning levels unlocked" });
  }
  if (isMentorUser(user)) {
    badges.push({ name: "Senior Mentor", tone: "info", detail: `Competency score ${competency}%` });
  }
  if (!badges.length) {
    badges.push({ name: "In Progress", tone: "muted", detail: "Complete more modules to unlock badges" });
  }
  return badges;
}

function getTrainingCourseById(courseId) {
  return CCAN_TRAINING_COURSES.find((course) => String(course.id || "") === String(courseId || "")) || null;
}

function getCourseMilestoneId(courseId, milestone) {
  return `course:${String(courseId || "").trim()}:${String(milestone || "").trim().toLowerCase()}`;
}

function hasCourseMilestone(user, courseId, milestone) {
  return !!user && hasCompletedTrainingMaterial(getCourseMilestoneId(courseId, milestone), String(user.username || "").trim().toLowerCase());
}

function markCourseMilestone(courseId, milestone, user) {
  if (!user || !courseId) {
    return false;
  }
  const materialId = getCourseMilestoneId(courseId, milestone);
  const username = String(user.username || "").trim().toLowerCase();
  if (!Array.isArray(state.trainingCompletions)) {
    state.trainingCompletions = [];
  }
  if (hasCompletedTrainingMaterial(materialId, username)) {
    return false;
  }
  state.trainingCompletions.push({
    id: `TC-${materialId}-${username}`,
    materialId,
    username,
    name: String(user.name || ""),
    county: normalizeCounty(String(user.county || "")),
    completedAt: nowISO(),
    updatedAt: nowISO(),
    createdAt: nowISO()
  });
  addActivity("TRAINING", `Course milestone recorded: ${courseId} (${milestone})`, user.name);
  return true;
}

function getTrainingAgentWhatsAppNumber() {
  const cfg = window.NEPAS_WHATSAPP || {};
  const direct = normalizeWhatsAppNumber(String(cfg.agentNumber || cfg.trainingAgentNumber || cfg.sandboxNumber || "").trim());
  return direct || "14155238886";
}

function isCourseUnlockedForUser(user, course) {
  if (!course) {
    return false;
  }
  const prereqs = Array.isArray(course.prerequisites) ? course.prerequisites : [];
  if (!course.lockedByDefault && prereqs.length === 0) {
    return true;
  }
  return prereqs.every((courseId) => hasCourseMilestone(user, courseId, "complete"));
}

function getTrainingCourseProgress(user, course) {
  const started = hasCourseMilestone(user, course.id, "started");
  const practical = hasCourseMilestone(user, course.id, "practical");
  const completed = hasCourseMilestone(user, course.id, "complete");
  let progress = completed ? 100 : practical ? 60 : started ? 20 : Number(course.defaultProgress || 0);
  if (!isCourseUnlockedForUser(user, course) && course.lockedByDefault) {
    progress = 0;
  }
  const fullPathwayComplete = CCAN_TRAINING_COURSES.every((entry) => !entry.lockedByDefault || hasCourseMilestone(user, entry.id, "complete"));
  const actionLabel = fullPathwayComplete && course.id === "course-public-health-neuroscience"
    ? "Download Certificate"
    : progress > 0
      ? "Resume"
      : "Start";
  return {
    progress,
    started,
    practical,
    completed,
    unlocked: isCourseUnlockedForUser(user, course),
    fullPathwayComplete,
    actionLabel
  };
}

function ensureCcanFullPathwayCertificate(user) {
  if (!user) {
    return null;
  }
  const allComplete = CCAN_TRAINING_COURSES.every((course) => hasCourseMilestone(user, course.id, "complete"));
  if (!allComplete) {
    return null;
  }
  return ensureTrainingCertificate(user, "ccan-full-pathway", "CCAN Full Pathway Completion");
}

function doesTextMatchCourse(text, course) {
  const hay = String(text || "").trim().toLowerCase();
  if (!hay || !course) {
    return false;
  }
  const courseTerms = [course.title, course.subtitle].concat(course.discussionKeywords || []).filter(Boolean);
  return courseTerms.some((term) => hay.includes(String(term || "").trim().toLowerCase()));
}

function findNextCourseLiveSession(user, course) {
  return getVisibleLiveTrainingSessions(user, state.trainings || [])
    .filter((session) => doesTextMatchCourse(`${session.title} ${session.notes || ""} ${session.description || ""}`, course))
    .sort((a, b) => String(a.startAt || "").localeCompare(String(b.startAt || "")))[0] || null;
}

function findCourseDiscussionRooms(user, course) {
  return getVisibleDiscussionRooms(user)
    .filter((room) => doesTextMatchCourse(`${room.title} ${room.topic || ""} ${room.prompt || ""}`, course));
}

function formatCountdownTo(isoValue) {
  const targetMs = new Date(String(isoValue || "")).getTime();
  if (!Number.isFinite(targetMs)) {
    return "Schedule pending";
  }
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return "Starting now";
  }
  const totalMinutes = Math.ceil(diff / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) {
    return `${days}d ${hours}h`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

function openCourseWhatsAppHandshake(course, user) {
  if (!course || !user) {
    return;
  }
  const changed = markCourseMilestone(course.id, "started", user);
  const number = getTrainingAgentWhatsAppNumber();
  openWhatsAppLink(number, `I am ready to start the practicals for ${course.title}.`);
  notifyUserByUsername(String(user.username || "").trim().toLowerCase(), `WhatsApp handshake opened for ${course.title}.`, {
    kind: "course_handshake",
    courseId: course.id
  });
  if (changed) {
    saveState();
  }
}

function getCourseModuleList(course) {
  const id = String(course?.id || "");
  const map = {
    "course-child-development": [
      "Physical Growth & Motor Skills",
      "Cognitive Milestones",
      "Social & Emotional Development",
      "Language Development",
      "Understanding Family & Culture",
      "Early Childhood Health Basics"
    ],
    "course-developmental-disorders": [
      "Motor Delay Recognition",
      "Language Delay Pathways",
      "Global Development Review",
      "Support Planning Basics",
      "Family Counselling Foundations",
      "Inclusive Intervention Mapping"
    ],
    "course-neurodevelopmental-disorders": [
      "Autism Spectrum Indicators",
      "ADHD and Attention Profiles",
      "Dyslexia and Dyscalculia",
      "Intellectual Disabilities",
      "Inclusive Support Strategies",
      "Referral and Follow-up Planning"
    ],
    "course-dyslexia-spectrum": [
      "Reading Profiles",
      "Phonological Processing",
      "Fluency and Spelling",
      "Screening and Early Support",
      "Classroom Inclusion",
      "Caregiver and Learner Resilience"
    ],
    "course-affective-neuroscience": [
      "Emotion Regulation",
      "Stress and Resilience",
      "Empathy and Social Processing",
      "Anxiety and Mood Signals",
      "Supportive Environments",
      "Applied Mental Health Tools"
    ],
    "course-public-health-neuroscience": [
      "Public Health Framing",
      "Brain and Behaviour Systems",
      "Community Case Translation",
      "Policy and Program Design",
      "Digital Innovation for Scale",
      "Capstone Integration"
    ]
  };
  return map[id] || (course?.activeLearning || []).slice(0, 6);
}

function getCourseFaqItems(course) {
  const title = String(course?.title || "this course").trim();
  const audience = Array.isArray(course?.targetAudience) ? course.targetAudience : [];
  const firstAudience = audience[0] || "health practitioners";
  return [
    {
      question: `Who should take ${title}?`,
      answer: `${title} is designed mainly for ${audience.join(", ") || firstAudience}. It is intended for trainees who need structured theory, practical direction, and a clear next step into discussion or field application.`
    },
    {
      question: "What happens after I click Interested?",
      answer: `The system opens the NEPAS WhatsApp agent with a course-specific message for ${title}. The agent can then push the right practicals, voice quizzes, or simulation activities for that course.`
    },
    {
      question: "How do I know the course is relevant to my role?",
      answer: "Use the Target Audience Check and Active Learning Content sections. They show whether the course is best suited for educators, caregivers, clinicians, community practitioners, or policy and program teams."
    },
    {
      question: "When will the next live workshop appear?",
      answer: "If a workshop has already been scheduled for this course, it appears in the course page and also under Live Sessions. If none is scheduled yet, the course can still be started independently."
    },
    {
      question: "How do advanced modules unlock?",
      answer: "Advanced courses remain locked until the foundation pathway is completed. Once the required modules are marked complete, the advanced course opens automatically."
    }
  ];
}

function renderTrainingCoursePage(user, course, progressState) {
  const modules = getCourseModuleList(course);
  const faqItems = getCourseFaqItems(course);
  const completedCount = Math.min(modules.length, Math.round((Number(progressState?.progress || 0) / 100) * modules.length));
  const nextModule = modules[Math.min(completedCount, Math.max(0, modules.length - 1))] || modules[0] || "Next Module";
  const liveForCourse = findNextCourseLiveSession(user, course);
  const discussionsForCourse = findCourseDiscussionRooms(user, course);
  const courseCertificate = progressState?.fullPathwayComplete ? ensureCcanFullPathwayCertificate(user) : null;
  const tabs = [
    { key: "overview", label: "Overview" },
    { key: "modules", label: "Modules" },
    { key: "discussion", label: "Discussion" },
    { key: "resources", label: "Resources" },
    { key: "faq", label: "FAQ" }
  ];
  const visibleAudience = course.targetAudience.slice(0, 4);
  const overviewBlock = `
    <section class="training-course-main-card">
      <div class="training-course-next-module">
        <div class="training-course-next-module-icon"></div>
        <div class="training-course-next-module-copy">
          <h5>${escapeHtml(nextModule)}</h5>
          <p>${escapeHtml(course.activeLearning[0] || course.summary)}</p>
        </div>
        <button class="btn primary" type="button" data-course-handshake="${escapeAttr(course.id)}" ${progressState?.unlocked ? "" : "disabled"}>Interested</button>
      </div>
      <div class="training-course-concepts">
        <h5>Key Concepts</h5>
        <ul>
          ${course.objectives.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        </ul>
      </div>
    </section>
  `;
  const modulesBlock = `
    <section class="training-course-main-card">
      <h5>Course Modules</h5>
      <div class="training-course-module-grid">
        ${modules.map((module, index) => {
          const done = index < completedCount;
          const current = index === completedCount && completedCount < modules.length;
          return `<article class="training-course-module-card ${done ? "done" : current ? "current" : ""}">
            <div class="training-course-module-thumb ${escapeAttr(course.courseTheme || "blue")}">
              <span>${done ? "Done" : current ? "Now" : `M${index + 1}`}</span>
            </div>
            <div class="training-course-module-card-body">
              <strong>${escapeHtml(module)}</strong>
              <small>${done ? "Completed" : current ? "Current focus" : "Upcoming module"}</small>
              <button class="btn ghost" type="button" data-course-handshake="${escapeAttr(course.id)}" ${progressState?.unlocked ? "" : "disabled"}>${done ? "Review" : current ? "Continue" : "Preview"}</button>
            </div>
          </article>`;
        }).join("")}
      </div>
    </section>
  `;
  const discussionBlock = `
    <section class="training-course-side-card">
      <h5>Discussion</h5>
      <p>Have a question for this course?</p>
      <button class="btn primary" type="button" data-course-discussion="${escapeAttr(course.id)}">Join the Discussion</button>
    </section>
  `;
  const resourcesBlock = `
    <section class="training-course-side-card">
      <h5>Resources</h5>
      <p>${escapeHtml(course.resourcesHint)}</p>
      <button class="btn ghost" type="button" data-course-resources="${escapeAttr(course.id)}">Open Resources</button>
    </section>
  `;
  const faqBlock = `
    <section class="training-course-main-card">
      <h5>FAQ</h5>
      <div class="training-course-faq-list">
        ${faqItems.map((item, index) => `
          <article class="training-course-faq-item ${activeTrainingCourseFaqIndex === index ? "open" : ""}">
            <button type="button" class="training-course-faq-toggle" data-course-faq-toggle="${index}" aria-expanded="${activeTrainingCourseFaqIndex === index ? "true" : "false"}">
              <span>${escapeHtml(item.question)}</span>
            </button>
            <div class="training-course-faq-answer" ${activeTrainingCourseFaqIndex === index ? "" : "hidden"}>
              <p>${escapeHtml(item.answer)}</p>
            </div>
          </article>
        `).join("")}
      </div>
      <div class="training-course-faq-actions">
        <button class="btn primary" type="button" data-course-handshake="${escapeAttr(course.id)}" ${progressState?.unlocked ? "" : "disabled"}>Interested</button>
        <button class="btn ghost" type="button" data-course-mentor="${escapeAttr(course.id)}" ${!progressState?.unlocked && !isMentorUser(user) ? "disabled" : ""}>Mentor</button>
      </div>
    </section>
  `;
  const mainSection = activeTrainingCourseSection === "modules"
    ? modulesBlock
    : activeTrainingCourseSection === "discussion"
      ? discussionBlock
      : activeTrainingCourseSection === "resources"
        ? resourcesBlock
        : activeTrainingCourseSection === "faq"
          ? faqBlock
          : overviewBlock;

  return `
    <section class="training-course-page">
      <div class="training-course-breadcrumbs">
        <button type="button" class="btn ghost" data-close-course-page>&larr;</button>
        <span>Dashboard / Courses / <strong>${escapeHtml(course.title)}</strong></span>
        <span class="training-course-estimate">Estimated time: 2 hours-left</span>
      </div>
      <div class="training-course-header">
        <div class="training-course-header-copy">
          <h2>${escapeHtml(course.title)}</h2>
          <p>${visibleAudience.map((item) => escapeHtml(item)).join("  ")}</p>
        </div>
        <div class="training-course-header-graphic"></div>
      </div>
      <nav class="training-course-tabs" aria-label="Course sections">
        ${tabs.map((tab) => `<button type="button" class="tab ${activeTrainingCourseSection === tab.key ? "active" : ""}" data-course-tab="${escapeAttr(tab.key)}">${escapeHtml(tab.label)}</button>`).join("")}
      </nav>
      <div class="training-course-title-block">
        <div>
          <h3>${escapeHtml(course.title)}</h3>
          <p>${course.targetAudience.map((item) => escapeHtml(item)).join(", ")}</p>
        </div>
      </div>
      <section class="training-course-progress-strip">
        <div class="training-course-progress-main">
          <button class="btn primary" type="button" data-course-handshake="${escapeAttr(course.id)}" ${progressState?.unlocked ? "" : "disabled"}>${progressState?.progress > 0 ? "Resume Course" : "Interested"}</button>
          <span>${progressState?.progress}% + ${completedCount}/${modules.length} Modules Completed</span>
          <div class="progress-bar"><span style="width:${progressState?.progress || 0}%"></span></div>
        </div>
        <div class="training-course-points">
          <strong>Earn 100 Points</strong>
          <small>Plus a certificate upon completion</small>
        </div>
      </section>
      <div class="training-course-layout">
        <section class="training-course-primary">
          ${mainSection}
          <section class="panel training-course-recommended">
            <h4>Recommended for You</h4>
            <div class="training-overview-thumb-grid">
              <article class="training-overview-thumb live">
                <div class="training-overview-thumb-media live"><span>LIVE</span></div>
                <div class="training-overview-thumb-body">
                  <h5>${escapeHtml(liveForCourse?.title || "Inclusive Classroom Screening")}</h5>
                  <p>${escapeHtml(liveForCourse ? buildLiveSessionMeta(liveForCourse) : "No live workshop is scheduled yet for this module.")}</p>
                  <button class="btn primary training-cta" type="button" ${liveForCourse ? `data-course-live="${escapeAttr(course.id)}"` : "disabled"}>${liveForCourse ? "Continue" : "Waiting"}</button>
                </div>
              </article>
              <article class="training-overview-thumb discussion">
                <div class="training-overview-thumb-media discussion"><span>DISCUSS</span></div>
                <div class="training-overview-thumb-body">
                  <h5>${escapeHtml(discussionsForCourse[0]?.title || "Course Discussion")}</h5>
                  <p>${escapeHtml(discussionsForCourse[0]?.prompt || `Discussion for ${course.title}`)}</p>
                  <button class="btn primary training-cta" type="button" data-course-discussion="${escapeAttr(course.id)}">Continue</button>
                </div>
              </article>
            </div>
          </section>
        </section>
        <aside class="training-course-sidebar">
          <section class="training-course-side-card instructor">
            <h5>Instructor</h5>
            <div class="training-course-instructor">
              <img src="avatr.png" alt="Instructor" />
              <div>
                <strong>Prof Susannah Leppanen</strong>
                <small>Neurodevelopmental Specialist</small>
              </div>
            </div>
            <div class="training-course-side-actions">
              <button class="btn ghost" type="button" data-course-handshake="${escapeAttr(course.id)}" ${progressState?.unlocked ? "" : "disabled"}>Message</button>
              ${courseCertificate && progressState?.fullPathwayComplete ? `<button class="btn ghost" type="button" data-course-certificate="${escapeAttr(courseCertificate.id)}">Mark as Complete</button>` : `<button class="btn ghost" type="button" data-course-complete="${escapeAttr(course.id)}" ${progressState?.unlocked ? "" : "disabled"}>Mark as Complete</button>`}
            </div>
            <div class="training-course-mini-progress">
              <div class="progress-bar"><span style="width:${progressState?.progress || 0}%"></span></div>
              <span>${completedCount} / ${modules.length}</span>
            </div>
          </section>
          <section class="training-course-side-card">
            <h5>Course Modules</h5>
            <div class="training-course-sidebar-modules">
              ${modules.map((module, index) => {
                const done = index < completedCount;
                const current = index === completedCount && completedCount < modules.length;
                return `<article class="training-course-sidebar-module ${done ? "done" : current ? "current" : ""}">
                  <span>${done ? "✓" : current ? "•" : "|"}</span>
                  <div>
                    <strong>${escapeHtml(module)}</strong>
                    <small>${done ? "Done" : current ? "In progress" : "Estimated 20 min"}</small>
                  </div>
                </article>`;
              }).join("")}
            </div>
          </section>
          <section class="training-course-side-card">
            <h5>Notes</h5>
            <textarea placeholder="Take notes here..."></textarea>
          </section>
        </aside>
      </div>
    </section>
  `;
}

function buildCountyTrainingLeaderboard() {
  const monthKey = getCurrentMonthKey();
  const eligibleByCounty = new Map();
  (state.users || []).forEach((user) => {
    if (!user || user.active === false || !hasAccessForUser(user, "training")) {
      return;
    }
    const county = normalizeCounty(String(user.county || "").trim());
    if (!county) {
      return;
    }
    const list = eligibleByCounty.get(county) || [];
    list.push(String(user.username || "").trim().toLowerCase());
    eligibleByCounty.set(county, list);
  });
  return Array.from(eligibleByCounty.entries()).map(([county, usernames]) => {
    const uniqueUsers = Array.from(new Set(usernames));
    const completedUsers = new Set(
      []
        .concat((state.trainingCompletions || []).filter((entry) => String(entry.completedAt || "").slice(0, 7) === monthKey).map((entry) => String(entry.username || "").trim().toLowerCase()))
        .concat((state.microLearningProgress || []).filter((entry) => String(entry.updatedAt || "").slice(0, 7) === monthKey && !!entry.correct).map((entry) => String(entry.username || "").trim().toLowerCase()))
    );
    const completed = uniqueUsers.filter((username) => completedUsers.has(username)).length;
    const rate = uniqueUsers.length ? Math.round((completed / uniqueUsers.length) * 100) : 0;
    return { county, eligible: uniqueUsers.length, completed, rate };
  }).sort((a, b) => b.rate - a.rate || b.completed - a.completed || a.county.localeCompare(b.county));
}

function getMicroLessonProgress(user) {
  const username = String(user?.username || "").trim().toLowerCase();
  return (state.microLearningProgress || []).filter((entry) => String(entry.username || "").trim().toLowerCase() === username);
}

function canManageDiscussionBreakouts(user) {
  return isTrainer(user);
}

function getOnlineDiscussionPeers(user, scope = "county") {
  const username = String(user?.username || "").trim().toLowerCase();
  const userCounty = normalizeCounty(String(user?.county || "").trim());
  const now = Date.now();
  const onlineUsernames = new Set(
    (state.deviceHeartbeats || [])
      .filter((hb) => {
        const seen = new Date(String(hb?.lastSeenAt || hb?.updatedAt || "")).getTime();
        return Number.isFinite(seen) && now - seen <= DISCUSSION_ONLINE_MS;
      })
      .map((hb) => String(hb?.username || "").trim().toLowerCase())
      .filter(Boolean)
  );
  return (state.users || [])
    .filter((peer) => {
      if (!peer || peer.active === false) return false;
      const peerUsername = String(peer.username || "").trim().toLowerCase();
      if (!peerUsername || peerUsername === username || !onlineUsernames.has(peerUsername)) return false;
      if (!hasAccessForUser(peer, "training")) return false;
      if (scope === "county" && userCounty && normalizeCounty(String(peer.county || "").trim()) !== userCounty) return false;
      return true;
    })
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
}

function getVisibleDiscussionRooms(user) {
  const username = String(user?.username || "").trim().toLowerCase();
  return (state.discussionRooms || [])
    .filter((room) => {
      const participants = Array.isArray(room.participants) ? room.participants : [];
      const invited = Array.isArray(room.invitedUsernames) ? room.invitedUsernames : [];
      return participants.includes(username) || invited.includes(username) || room.createdByUsername === username || canManageDiscussionBreakouts(user);
    })
    .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
}

function upsertDiscussionAttendance(roomId, user, patch = {}) {
  const room = (state.discussionRooms || []).find((entry) => String(entry.id || "") === String(roomId || ""));
  if (!room || !user) {
    return false;
  }
  room.attendance = Array.isArray(room.attendance) ? room.attendance : [];
  const username = String(user.username || "").trim().toLowerCase();
  let record = room.attendance.find((entry) => String(entry.username || "") === username);
  const ts = nowISO();
  if (!record) {
    record = {
      username,
      name: String(user.name || ""),
      county: normalizeCounty(String(user.county || "").trim()),
      joinTime: patch.joinTime || ts,
      lastSeenAt: patch.lastSeenAt || ts,
      leftAt: "",
      status: "joined",
      createdAt: ts,
      updatedAt: ts
    };
    room.attendance.push(record);
  }
  Object.assign(record, patch);
  record.lastSeenAt = patch.lastSeenAt || ts;
  record.updatedAt = ts;
  room.updatedAt = ts;
  return true;
}

function isDiscussionRoomModerator(user, room) {
  const username = String(user?.username || "").trim().toLowerCase();
  return room?.createdByUsername === username || canManageDiscussionBreakouts(user);
}

function buildDiscussionInviteLink(roomId) {
  const url = new URL(window.location.href);
  url.hash = `discussion-room=${encodeURIComponent(String(roomId || "").trim())}`;
  return url.toString();
}

function buildDiscussionJitsiUrl(room, user, audioOnly) {
  const roomName = encodeURIComponent(String(room.roomName || `nepas-discussion-${room.id}`).trim());
  const displayName = encodeURIComponent(`${String(user?.name || user?.username || "NEPAS Staff").trim()} | ${String(user?.username || "").trim()}`);
  return `https://meet.jit.si/${roomName}#config.prejoinPage.enabled=false&config.disableDeepLinking=true&config.startWithAudioMuted=false&config.startWithVideoMuted=${audioOnly ? "true" : "false"}&config.startAudioOnly=${audioOnly ? "true" : "false"}&userInfo.displayName=%22${displayName}%22`;
}

async function requestRealtimeMediaPermission(mode = "video") {
  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
    return true;
  }
  const wantsVideo = mode === "video";
  let stream = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: wantsVideo
    });
    return true;
  } catch (_) {
    return false;
  } finally {
    if (stream && typeof stream.getTracks === "function") {
      stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (_) {}
      });
    }
  }
}

async function primeJitsiMedia(api, mode, username) {
  if (!api || typeof api.executeCommand !== "function") {
    return;
  }
  try {
    const audioMuted = typeof api.isAudioMuted === "function" ? await api.isAudioMuted() : false;
    if (audioMuted) {
      api.executeCommand("toggleAudio");
    }
    if (mode === "video") {
      const videoMuted = typeof api.isVideoMuted === "function" ? await api.isVideoMuted() : false;
      if (videoMuted) {
        api.executeCommand("toggleVideo");
      }
    }
  } catch (_) {
    notifyUserByUsername(username, "Live room opened, but camera or microphone could not be activated automatically. Use the room controls if needed.");
  }
}

function getLatestWhisperEntry(entries, user) {
  const username = String(user?.username || "").trim().toLowerCase();
  return (Array.isArray(entries) ? entries : [])
    .filter((entry) => String(entry?.username || "").trim().toLowerCase() === username)
    .slice()
    .sort((a, b) => String(b?.ts || "").localeCompare(String(a?.ts || "")))[0] || null;
}

async function saveAudioWhisperEntry(target, user, file) {
  if (!target || !user || !(file instanceof File) || file.size === 0) {
    return null;
  }
  const dataUrl = await readFileAsDataUrl(file);
  const transcript = await transcribeSuccessStoryAudio(file, dataUrl);
  target.whisperNotes = Array.isArray(target.whisperNotes) ? target.whisperNotes : [];
  const entry = {
    id: createId("whisper"),
    username: String(user.username || "").trim().toLowerCase(),
    name: String(user.name || ""),
    fileName: String(file.name || "audio-note.webm"),
    mimeType: String(file.type || "audio/webm"),
    audioData: dataUrl,
    transcript,
    ts: nowISO()
  };
  target.whisperNotes.push(entry);
  target.updatedAt = nowISO();
  saveState();
  return entry;
}

async function sendDiscussionInvites(room, recipients, sender, { sendEmail = false, sendWhatsApp = true } = {}) {
  const link = buildDiscussionInviteLink(room.id);
  const message = room.type === "peer"
    ? `Habari, your colleague ${sender.name} has invited you to a quick discussion room: "${room.title}". Click here to join: ${link}`
    : `You have been assigned to a breakout discussion. Topic: "${room.topic || room.title}". Your group should meet before ${formatDateTime(room.endAt || room.startAt)}. Join your room here: ${link}`;
  recipients.forEach((recipient) => {
    notifyUserByUsername(recipient.username, message, { kind: "discussion_invite", roomId: room.id });
  });
  if (sendWhatsApp) {
    for (const recipient of recipients) {
      if (recipient.whatsapp) {
        await sendWhatsAppMessage(recipient.whatsapp, message);
      }
    }
  }
  if (sendEmail) {
    for (const recipient of recipients) {
      if (!recipient.email) continue;
      await sendEmailJsEmail({
        toEmail: recipient.email,
        toName: recipient.name,
        username: recipient.username,
        subject: room.type === "peer" ? `NEPAS Peer Discussion: ${room.title}` : `NEPAS Breakout Discussion: ${room.topic || room.title}`,
        message,
        emailType: "discussion"
      }).catch(() => {});
    }
  }
}

function getCompletedMicroLessonIds(user) {
  return new Set(getMicroLessonProgress(user).filter((entry) => !!entry.correct).map((entry) => String(entry.lessonId || "").trim()));
}

function isMicroLessonUnlocked(user, lesson) {
  const level = Number(lesson?.level || 1);
  if (level <= 1) {
    return true;
  }
  const completedIds = getCompletedMicroLessonIds(user);
  const previous = MICRO_LEARNING_LESSONS.find((item) => Number(item.level || 0) === level - 1);
  return previous ? completedIds.has(previous.id) : true;
}

function ensureTrainingCertificate(user, moduleKey, moduleTitle) {
  if (!user || !moduleKey) {
    return null;
  }
  state.trainingCertificates = Array.isArray(state.trainingCertificates) ? state.trainingCertificates : [];
  const username = String(user.username || "").trim().toLowerCase();
  const existing = state.trainingCertificates.find((entry) => String(entry.username || "").trim().toLowerCase() === username && String(entry.moduleKey || "") === String(moduleKey || ""));
  if (existing) {
    return existing;
  }
  const verificationCode = `NEPAS-${String(moduleKey || "").toUpperCase()}-${String(Date.now()).slice(-6)}`;
  const record = {
    id: `CERT-${Date.now().toString(36).toUpperCase()}`,
    username,
    name: String(user.name || ""),
    county: normalizeCounty(String(user.county || "")),
    moduleKey: String(moduleKey || ""),
    moduleTitle: String(moduleTitle || "NEPAS Training Module"),
    verificationCode,
    qrData: buildPseudoQrSvg(verificationCode),
    issuedAt: nowISO(),
    createdAt: nowISO(),
    updatedAt: nowISO()
  };
  state.trainingCertificates.push(record);
  notifyUserByUsername(username, `Certificate generated: ${record.moduleTitle}.`, { kind: "training_certificate", certificateId: record.id });
  return record;
}

function getTrainingScenarioById(id) {
  return TRAINING_SIMULATOR_SCENARIOS.find((item) => item.id === id) || TRAINING_SIMULATOR_SCENARIOS[0];
}

function getCountyGreeting(county) {
  const normalized = normalizeCounty(String(county || ""));
  if (normalized === "Kilifi County") {
    return "Habari za asubuhi! Let's support our community today.";
  }
  if (normalized === "Nairobi County") {
    return "Sasa! Ready to update your clinical records?";
  }
  return "Hello. How can the NEPAS Agent assist you today?";
}

function getCountyParentPersona(county) {
  const normalized = normalizeCounty(String(county || ""));
  if (normalized === "Kilifi County") {
    return { label: "a polite parent from Kilifi", phrase: "Habari, nurse" };
  }
  if (normalized === "Nairobi County") {
    return { label: "a polite parent from Nairobi", phrase: "Sasa daktari" };
  }
  return { label: `a polite parent from ${normalized || "Kenya"}`, phrase: "Hello clinician" };
}

function getUserCompetencyScore(user) {
  if (!user) {
    return 0;
  }
  const username = String(user.username || "").trim().toLowerCase();
  const bestSimulation = Math.max(0, ...(state.trainingSimulations || []).filter((entry) => String(entry.username || "").trim().toLowerCase() === username).map((entry) => Number(entry.score || 0)));
  const microScore = Math.min(100, ((state.microLearningProgress || []).filter((entry) => String(entry.username || "").trim().toLowerCase() === username && !!entry.correct).length / Math.max(1, MICRO_LEARNING_LESSONS.length)) * 100);
  const storyScore = Math.min(100, ((state.successStories || []).filter((entry) => String(entry.staffId || "").trim().toLowerCase() === username).length) * 10);
  return Math.round(bestSimulation * 0.6 + microScore * 0.3 + Math.min(100, storyScore) * 0.1);
}

function isMentorUser(user) {
  if (!user) {
    return false;
  }
  return String(user.mentorTier || "").trim().toLowerCase() === "senior mentor" || getUserCompetencyScore(user) >= 90;
}

function updateMentorTier(user) {
  if (!user) {
    return;
  }
  const score = getUserCompetencyScore(user);
  user.competencyScore = score;
  if (score >= 90 && String(user.mentorTier || "").trim() !== "Senior Mentor") {
    user.mentorTier = "Senior Mentor";
    user.mentorUnlockedAt = nowISO();
    notifyUserByUsername(user.username, "Congratulations! You have reached Mentor status.", { kind: "mentor_tier", username: user.username });
    addActivity("TRAINING", `Mentor tier unlocked (${score}%)`, user.name);
  }
}

function generateReferralToken(caseRecord) {
  const seed = String(caseRecord.caseId || Date.now());
  let total = 0;
  for (let i = 0; i < seed.length; i += 1) {
    total += seed.charCodeAt(i) * (i + 3);
  }
  return String((1000 + (total % 9000))).padStart(4, "0");
}

function ensureReferralToken(caseRecord, byName = "System") {
  if (!caseRecord) {
    return "";
  }
  caseRecord.referralToken = String(caseRecord.referralToken || "").trim() || generateReferralToken(caseRecord);
  if (!caseRecord.referralTokenIssuedAt) {
    caseRecord.referralTokenIssuedAt = nowISO();
    pushReferralTimeline(caseRecord, `Referral Token Issued (${caseRecord.referralToken})`, byName);
    const notifyTo = String(caseRecord.createdByUsername || caseRecord.assessedByUsername || "").trim().toLowerCase();
    if (notifyTo) {
      notifyUserByUsername(notifyTo, `Referral token for ${caseRecord.caseId}: ${caseRecord.referralToken}. Share this code with the receiving referral team.`, {
        kind: "referral_token",
        caseId: caseRecord.caseId
      });
    }
  }
  return caseRecord.referralToken;
}

function getReferralHandshakeUrl(token) {
  const cleanToken = String(token || "").trim();
  if (!cleanToken) {
    return "";
  }
  const url = new URL(window.location.href);
  url.hash = `referral-token=${encodeURIComponent(cleanToken)}`;
  return url.toString();
}

function getRequestedReferralToken() {
  const hash = String(window.location.hash || "").trim();
  const prefix = "#referral-token=";
  if (!hash.startsWith(prefix)) {
    return "";
  }
  try {
    return decodeURIComponent(hash.slice(prefix.length));
  } catch (_) {
    return hash.slice(prefix.length);
  }
}

function clearRequestedReferralToken() {
  if (String(window.location.hash || "").startsWith("#referral-token=")) {
    history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
  }
}

function getSuccessStoryForCase(caseId) {
  const normalized = String(caseId || "").trim().toUpperCase();
  return (state.successStories || []).find((entry) => String(entry.caseId || "").trim().toUpperCase() === normalized) || null;
}

function canCollectSuccessStory(user, caseRecord) {
  if (!user || !caseRecord || !caseRecord.referralClosedAt) {
    return false;
  }
  if (user.role === "Core Team" || user.role === "Super Admin") {
    return true;
  }
  const username = String(user.username || "").trim().toLowerCase();
  return [
    String(caseRecord.createdByUsername || "").trim().toLowerCase(),
    String(caseRecord.assessedByUsername || "").trim().toLowerCase()
  ].includes(username);
}

async function transcribeSuccessStoryAudio(file, audioData = "") {
  if (!(file instanceof File) || file.size === 0) {
    return "";
  }
  const dataUrl = String(audioData || "").trim() || await readFileAsDataUrl(file);
  if (!dataUrl) {
    return "";
  }
  try {
    const response = await fetch(withNoCache("/api/story/transcribe"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: String(file.name || "story-audio.webm"),
        mimeType: String(file.type || ""),
        dataUrl
      })
    });
    const payload = await response.json().catch(() => ({}));
    if (response.ok && payload?.transcript) {
      return String(payload.transcript || "").trim();
    }
    const fallbackReason = String(payload?.error || "").trim();
    if (fallbackReason) {
      return `Voice note stored. Transcription is waiting for the NEPAS server: ${fallbackReason}`;
    }
  } catch (_) {
    // Local file / static hosting fallback: keep the story save flow working even without the server endpoint.
  }
  return `Voice note stored for "${file.name}". Transcription will appear once the NEPAS server is available.`;
}

function buildSuccessStoryReportLines(stories, generatedByName) {
  const safeStories = normalizeSuccessStories(Array.isArray(stories) ? stories : []);
  const countyCounts = new Map();
  safeStories.forEach((story) => {
    const county = normalizeCounty(String(story.county || "Unassigned"));
    countyCounts.set(county, (countyCounts.get(county) || 0) + 1);
  });
  const countyLines = Array.from(countyCounts.entries())
    .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
    .map(([county, total]) => `${county}: ${total} stor${total === 1 ? "y" : "ies"}`);
  const lines = [
    "NEPAS Story Wall Impact Report",
    "Prepared for the Principal Investigator / Council of Governors",
    `Generated: ${formatDateTime(nowISO())}`,
    `Prepared by: ${generatedByName || "NEPAS"}`,
    "",
    `Total success stories: ${safeStories.length}`,
    `Counties represented: ${countyCounts.size}`,
    ""
  ];
  if (countyLines.length) {
    lines.push("County coverage:");
    countyLines.forEach((line) => lines.push(`- ${line}`));
    lines.push("");
  }
  safeStories.slice(0, 24).forEach((story, index) => {
    lines.push(`${index + 1}. ${story.caseId} | ${story.county || "-"} | ${story.staffName || story.staffId}`);
    lines.push(`   Impact summary: ${story.impactSummary || story.transcription || "Voice note captured."}`);
    if (story.parentQuote) {
      lines.push(`   Parent quote: ${story.parentQuote}`);
    }
    lines.push(`   Updated: ${formatDateTime(story.updatedAt)}`);
    lines.push("");
  });
  if (!safeStories.length) {
    lines.push("No success stories have been captured yet.");
  }
  return lines;
}

function exportSuccessStoryWallReport() {
  const user = getCurrentUser();
  if (!user || !["Core Team", "Super Admin"].includes(String(user.role || "").trim())) {
    return;
  }
  const stories = normalizeSuccessStories(state.successStories || []);
  const ts = nowISO();
  const id = `STORY-WALL-${new Date(ts).toISOString().replace(/[:.]/g, "").slice(0, 15)}`;
  const lines = buildSuccessStoryReportLines(stories, user.name);
  state.staffReports = Array.isArray(state.staffReports) ? state.staffReports : [];
  state.staffReports.push({
    id,
    type: "Story Wall Impact Report",
    title: `Story Wall Impact Report (${new Date(ts).toISOString().slice(0, 10)})`,
    details: lines.join("\n"),
    category: "PI / COG Impact Stories",
    countyOrigin: "National",
    submittedBy: user.name,
    submittedByUsername: String(user.username || "").trim().toLowerCase(),
    submittedAt: ts,
    updatedAt: ts,
    status: "Approved",
    approvedBy: user.name,
    approvedAt: ts,
    fileName: `${id}.pdf`,
    fileData: makeSimplePdfDataUrl(lines),
    agentGenerated: true
  });
  notifyUserByUsername(String(user.username || "").trim().toLowerCase(), "Story Wall report exported to Reports.", {
    kind: "story_wall_report",
    reportId: id
  });
  addActivity("REPORT", `Story Wall report exported (${id})`, user.name);
  saveState();
  renderApp();
}

async function saveSuccessStory(caseId, form) {
  const user = getCurrentUser();
  const caseRecord = findCase(caseId);
  if (!user || !caseRecord || !(form instanceof HTMLFormElement)) {
    return;
  }
  const data = new FormData(form);
  const impactSummary = String(data.get("impactSummary") || "").trim();
  const parentQuote = String(data.get("parentQuote") || "").trim();
  const audioFile = data.get("audioFile");
  if (!impactSummary && !(audioFile instanceof File && audioFile.size > 0)) {
    alert("Add a short impact summary or a voice note before saving the story.");
    return;
  }
  const existing = getSuccessStoryForCase(caseId);
  const audioData = audioFile instanceof File && audioFile.size > 0 ? await readFileAsDataUrl(audioFile) : "";
  const transcription = audioData ? await transcribeSuccessStoryAudio(audioFile, audioData) : (existing?.transcription || "");
  state.successStories = Array.isArray(state.successStories) ? state.successStories : [];
  const record = existing || {
    id: `STORY-${Date.now().toString(36).toUpperCase()}`,
    caseId: String(caseRecord.caseId || "").trim().toUpperCase(),
    county: normalizeCounty(String(caseRecord.county || "")),
    facility: String(caseRecord.facility || ""),
    staffId: String(user.username || "").trim().toLowerCase(),
    staffName: String(user.name || ""),
    createdAt: nowISO()
  };
  record.impactSummary = impactSummary || record.impactSummary || "";
  record.parentQuote = parentQuote || record.parentQuote || "";
  if (audioData) {
    record.audioData = audioData;
    record.audioDataStripped = false;
  }
  record.transcription = transcription;
  record.source = audioData ? "voice-note" : "manual";
  record.updatedAt = nowISO();
  if (!existing) {
    state.successStories.push(record);
  }
  activeSuccessStoryCaseId = "";
  notifyUserByUsername(user.username, `Success story saved for ${caseRecord.caseId}.`, { kind: "success_story", caseId: caseRecord.caseId });
  addActivity(caseRecord.caseId, "Success story captured", user.name);
  saveState();
  renderApp();
}

function renderSuccessStoryWall(user) {
  if (!user || !["Core Team", "Super Admin"].includes(String(user.role || "").trim())) {
    return "";
  }
  const stories = normalizeSuccessStories(state.successStories || []).slice(0, 6);
  return `
    <section class="panel story-wall">
      <div class="training-section-head compact">
        <h4>Story Wall</h4>
        <div class="story-wall-head-actions">
          <span class="tag info">${stories.length}</span>
          <button type="button" class="btn ghost" data-export-story-wall>Export to PI/COG Report</button>
        </div>
      </div>
      <div class="story-wall-grid">
        ${stories.length ? stories.map((story) => `
          <article class="story-card">
            <div class="story-card-top">
              <strong>${escapeHtml(story.county || "-")}</strong>
              <span>${escapeHtml(story.caseId || "-")}</span>
            </div>
            <p>${escapeHtml(story.impactSummary || story.transcription || "Voice note story captured.")}</p>
            ${story.parentQuote ? `<blockquote>${escapeHtml(story.parentQuote)}</blockquote>` : ""}
            <small>${escapeHtml(story.staffName || story.staffId)} | ${formatDateTime(story.updatedAt)}</small>
          </article>
        `).join("") : `<p class="empty">No success stories captured yet.</p>`}
      </div>
    </section>
  `;
}

function renderMentorMiniDashboard(user) {
  if (!isMentorUser(user)) {
    return "";
  }
  const mentorCounty = normalizeCounty(String(user.county || ""));
  const peers = (state.users || []).filter((peer) => {
    if (!peer || peer.active === false) {
      return false;
    }
    if (String(peer.username || "").trim().toLowerCase() === String(user.username || "").trim().toLowerCase()) {
      return false;
    }
    return normalizeCounty(String(peer.county || "")) === mentorCounty || String(peer.cluster || "") === String(user.cluster || "");
  }).slice(0, 8);
  const pendingVoiceNotes = (state.successStories || []).filter((story) => !story.mentorVerifiedAt).slice(0, 6);
  return `
    <section class="panel mentor-wall">
      <div class="training-section-head compact">
        <h4>Mentor Desk</h4>
        <span class="tag mild">/monitor_team</span>
      </div>
      <div class="mentor-grid">
        <div>
          <h5>Team Progress</h5>
          <ul class="mentor-list">
            ${peers.length ? peers.map((peer) => `<li><strong>${escapeHtml(peer.name)}</strong><span>${escapeHtml(peer.county || peer.cluster || "-")} | ${getUserCompetencyScore(peer)}%</span></li>`).join("") : `<li class="empty">No junior peers found in your scope.</li>`}
          </ul>
        </div>
        <div>
          <h5>Voice Notes To Verify</h5>
          <ul class="mentor-list">
            ${pendingVoiceNotes.length ? pendingVoiceNotes.map((story) => `<li><strong>${escapeHtml(story.caseId)}</strong><span>${escapeHtml(story.county)} | ${story.audioData ? "Audio attached" : "Text story"}</span><span class="mentor-actions">${story.audioData ? `<button class="btn ghost" type="button" data-play-story-audio="${escapeAttr(story.id)}">Play</button>` : ""}<button class="btn primary" type="button" data-verify-story="${escapeAttr(story.id)}">Verify</button></span></li>`).join("") : `<li class="empty">No pending voice notes.</li>`}
          </ul>
        </div>
      </div>
    </section>
  `;
}

function resetTrainingSimulatorDraft(scenarioId) {
  const scenario = getTrainingScenarioById(scenarioId);
  const persona = getCountyParentPersona(getCurrentUser()?.county);
  trainingSimulatorDraft = {
    scenarioId: scenario.id,
    messages: [
      {
        role: "agent",
        text: `${scenario.caregiverLabel} (${persona.label}): ${persona.phrase}. ${scenario.opening}`
      }
    ],
    askedDomains: [],
    completed: false,
    result: null
  };
}

function buildSimulatorReply(scenario, question) {
  const persona = getCountyParentPersona(getCurrentUser()?.county);
  const lower = String(question || "").toLowerCase();
  const matchedDomains = Object.entries(scenario.domains || {})
    .filter(([, domain]) => (domain.keywords || []).some((keyword) => lower.includes(keyword)))
    .map(([key]) => key);
  const uniqueDomains = Array.from(new Set(matchedDomains));
  const replies = uniqueDomains.map((key) => scenario.domains[key]?.response).filter(Boolean);
  return {
    domains: uniqueDomains,
    text: replies.length
      ? `${persona.phrase}. ${replies.join(" ")}`
      : `${persona.phrase}. I'm not sure how to explain that, but I'm worried because these changes are affecting my child's daily life.`
  };
}

function completeTrainingSimulation(user) {
  if (!user || !trainingSimulatorDraft || trainingSimulatorDraft.completed) {
    return;
  }
  state.trainingSimulations = Array.isArray(state.trainingSimulations) ? state.trainingSimulations : [];
  const scenario = getTrainingScenarioById(trainingSimulatorDraft.scenarioId);
  const askedDomains = Array.from(new Set(trainingSimulatorDraft.askedDomains || []));
  const covered = scenario.requiredDomains.filter((domain) => askedDomains.includes(domain));
  const missing = scenario.requiredDomains.filter((domain) => !askedDomains.includes(domain));
  const score = Math.round((covered.length / Math.max(1, scenario.requiredDomains.length)) * 100);
  const feedback = missing.length
    ? `You identified ${covered.length} of ${scenario.requiredDomains.length} key areas. You still need to ask about ${missing.join(", ")}. Review ${scenario.manualSections.join(", ")}.`
    : `Strong screening flow. You covered all required areas for this scenario. Review ${scenario.manualSections.join(", ")} to reinforce the protocol.`;
  const result = { score, feedback, missing, covered };
  trainingSimulatorDraft.completed = true;
  trainingSimulatorDraft.result = result;
  trainingSimulatorDraft.messages.push({ role: "agent", text: feedback });
  state.trainingSimulations.push({
    id: `SIM-${Date.now().toString(36).toUpperCase()}`,
    username: String(user.username || "").trim().toLowerCase(),
    name: String(user.name || ""),
    scenarioId: scenario.id,
    scenarioTitle: scenario.title,
    score,
    askedDomains,
    missingDomains: missing,
    coveredDomains: covered,
    completedAt: nowISO(),
    createdAt: nowISO(),
    updatedAt: nowISO()
  });
  addActivity("TRAINING", `AI patient simulator completed: ${scenario.title} (${score}%)`, user.name);
  saveState();
}

function ensureTrainingHubShell(user) {
  const trainingView = document.getElementById("view-training");
  if (!(trainingView instanceof HTMLElement)) {
    return {};
  }

  let shell = trainingView.querySelector("#trainingHubShell");
  if (!shell) {
    shell = document.createElement("div");
    shell.id = "trainingHubShell";
    shell.className = "training-shell";
    shell.innerHTML = `
      <aside class="training-shell-sidebar">
        <div class="training-shell-brand">
          <div class="training-shell-brand-mark">
            <img src="CCAN%20logo.jpg" alt="CCAN Training" />
          </div>
        </div>
        <nav id="trainingHubSidebarNav" class="training-shell-nav" aria-label="Training navigation"></nav>
      </aside>
      <section class="training-shell-content">
        <header id="trainingHubTopbar" class="training-shell-topbar"></header>
        <div id="trainingHubContentBody" class="training-shell-body"></div>
      </section>
    `;
    trainingView.appendChild(shell);
  }

  const body = shell.querySelector("#trainingHubContentBody");
  const sidebarNav = shell.querySelector("#trainingHubSidebarNav");
  const topbar = shell.querySelector("#trainingHubTopbar");
  if (!(body instanceof HTMLElement) || !(sidebarNav instanceof HTMLElement) || !(topbar instanceof HTMLElement)) {
    return {};
  }

  const nodesToMove = [
    document.getElementById("trainingSummary"),
    document.getElementById("trainingTabMenu"),
    document.getElementById("trainingSectionMonitor"),
    document.getElementById("trainingSectionMaterials"),
    document.getElementById("trainingSectionVideos"),
    document.getElementById("trainingSectionUpdates"),
    document.getElementById("trainingSectionUploads")
  ];
  nodesToMove.forEach((node) => {
    if (node instanceof HTMLElement && node.parentElement !== body) {
      body.appendChild(node);
    }
  });

  const unreadCount = (state.notifications || []).filter((item) => !item.read && String(item.username || "").trim().toLowerCase() === String(user?.username || "").trim().toLowerCase()).length;
  const notificationItems = getUserNotifications(user).slice(0, 12);
  const trainingOnlyMode = isTrainingOnlyUser(user);
  topbar.innerHTML = `
    <div class="training-shell-topbar-title-wrap">
      <div class="training-shell-topbar-title">CCAN Training Hub</div>
    </div>
    <div class="training-shell-topbar-actions">
      ${trainingOnlyMode ? "" : `<button type="button" id="trainingShellBackBtn" class="btn ghost training-shell-back" aria-label="Return to NEPAS workspace">NEPAS</button>`}
      <div class="training-shell-action-wrap">
        <button type="button" id="trainingShellHelpBtn" class="training-shell-icon training-shell-help-btn" aria-label="Help"><span>Help</span></button>
        <div id="trainingShellHelpMenu" class="training-shell-menu panel" hidden>
          <button type="button" class="btn ghost" data-help-contact="max">Maxwel</button>
          <button type="button" class="btn ghost" data-help-contact="steve">Steve</button>
        </div>
      </div>
      <div class="training-shell-action-wrap">
        <button type="button" id="trainingShellNotificationsBtn" class="training-shell-icon training-shell-icon-bell" aria-label="Notifications"><span>&#128276;</span>${unreadCount ? `<em>${Math.min(unreadCount, 9)}</em>` : ""}</button>
        <div id="trainingShellNotificationsPanel" class="training-shell-menu training-shell-notifications panel" hidden>
          <div class="notifications-head">
            <strong>Notifications</strong>
            <button id="trainingShellMarkRead" class="btn ghost" type="button">Mark All Read</button>
          </div>
          <div class="notifications-list">
            ${notificationItems.map((n) => `<div class="notification-item ${n.readAt ? "" : "unread"}"><p>${escapeHtml(n.message || "")}</p><small>${escapeHtml(formatDateTime(n.ts))}</small></div>`).join("") || `<p class="empty">No notifications.</p>`}
          </div>
        </div>
      </div>
      <div class="training-shell-user-wrap">
        <button type="button" id="trainingShellProfileBtn" class="training-shell-user training-shell-user-btn" aria-label="Profile menu">
        <img src="avatr.png" alt="${escapeAttr(user?.name || "User")}" onerror="this.style.display='none'; this.nextElementSibling.style.display='grid';" />
        <span class="training-shell-user-fallback" style="display:none;">${escapeHtml(String(user?.name || "N").trim().charAt(0) || "N")}</span>
        <div class="training-shell-user-text">
          <strong>${escapeHtml(user?.name || "Training User")}</strong>
          <small>${escapeHtml(user?.role || "Staff")}</small>
        </div>
        <span class="training-shell-user-caret">&#9662;</span>
        </button>
        <div id="trainingShellProfileMenu" class="training-shell-menu training-shell-profile-menu panel" hidden>
          <button id="trainingShellLogoutBtn" type="button" class="btn primary">Sign Out</button>
        </div>
      </div>
    </div>
  `;

  topbar.querySelectorAll("#trainingShellHelpMenu [data-help-contact]").forEach((button) => {
    button.addEventListener("click", () => {
      openHelpContact(String(button.getAttribute("data-help-contact") || ""));
      const menu = topbar.querySelector("#trainingShellHelpMenu");
      if (menu instanceof HTMLElement) {
        menu.hidden = true;
      }
    });
  });
  topbar.querySelector("#trainingShellBackBtn")?.addEventListener("click", () => {
    activeView = "dashboard";
    renderApp();
  });
  topbar.querySelector("#trainingShellLogoutBtn")?.addEventListener("click", () => {
    handleLogout();
  });
  const closeTrainingShellMenus = (exceptId = "") => {
    ["trainingShellHelpMenu", "trainingShellNotificationsPanel", "trainingShellProfileMenu"].forEach((id) => {
      const node = topbar.querySelector(`#${id}`);
      if (node instanceof HTMLElement && id !== exceptId) {
        node.hidden = true;
      }
      if (trainingShellMenuHideTimers[id]) {
        window.clearTimeout(trainingShellMenuHideTimers[id]);
        delete trainingShellMenuHideTimers[id];
      }
      if (trainingShellMenuHardHideTimers[id]) {
        window.clearTimeout(trainingShellMenuHardHideTimers[id]);
        delete trainingShellMenuHardHideTimers[id];
      }
    });
  };
  const scheduleTrainingShellMenuHide = (id, delayMs = 1200) => {
    if (trainingShellMenuHideTimers[id]) {
      window.clearTimeout(trainingShellMenuHideTimers[id]);
    }
    trainingShellMenuHideTimers[id] = window.setTimeout(() => {
      const node = topbar.querySelector(`#${id}`);
      if (node instanceof HTMLElement) {
        node.hidden = true;
      }
      delete trainingShellMenuHideTimers[id];
    }, delayMs);
  };
  const scheduleTrainingShellHardHide = (id, delayMs = 2200) => {
    if (trainingShellMenuHardHideTimers[id]) {
      window.clearTimeout(trainingShellMenuHardHideTimers[id]);
    }
    trainingShellMenuHardHideTimers[id] = window.setTimeout(() => {
      const node = topbar.querySelector(`#${id}`);
      if (node instanceof HTMLElement) {
        node.hidden = true;
      }
      delete trainingShellMenuHardHideTimers[id];
      if (trainingShellMenuHideTimers[id]) {
        window.clearTimeout(trainingShellMenuHideTimers[id]);
        delete trainingShellMenuHideTimers[id];
      }
    }, delayMs);
  };
  const clearTrainingShellMenuHide = (id) => {
    if (trainingShellMenuHideTimers[id]) {
      window.clearTimeout(trainingShellMenuHideTimers[id]);
      delete trainingShellMenuHideTimers[id];
    }
  };
  const bindTrainingShellMenu = (buttonId, menuId, delayMs = 1200) => {
    const button = topbar.querySelector(`#${buttonId}`);
    const menu = topbar.querySelector(`#${menuId}`);
    if (!(button instanceof HTMLElement) || !(menu instanceof HTMLElement)) {
      return;
    }
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      const shouldOpen = menu.hidden;
      closeTrainingShellMenus(shouldOpen ? menuId : "");
      menu.hidden = !shouldOpen;
      if (shouldOpen) {
        scheduleTrainingShellMenuHide(menuId, delayMs);
        scheduleTrainingShellHardHide(menuId, Math.max(delayMs + 1200, 2200));
      }
    });
    [button, menu].forEach((node) => {
      node.addEventListener("mouseenter", () => clearTrainingShellMenuHide(menuId));
      node.addEventListener("mouseleave", () => scheduleTrainingShellMenuHide(menuId, delayMs));
    });
  };
  bindTrainingShellMenu("trainingShellHelpBtn", "trainingShellHelpMenu", 1000);
  bindTrainingShellMenu("trainingShellNotificationsBtn", "trainingShellNotificationsPanel", 1200);
  bindTrainingShellMenu("trainingShellProfileBtn", "trainingShellProfileMenu", 1000);
  topbar.querySelector("#trainingShellMarkRead")?.addEventListener("click", () => {
    handleMarkNotificationsRead();
    renderApp();
  });

  return { shell, body, sidebarNav, topbar };
}

function renderTrainingOnlyHub(user, visibleMaterials, visibleUpdates, sessions) {
  const summary = document.getElementById("trainingSummary");
  const monitorSection = document.getElementById("trainingSectionMonitor");
  const completedMaterialIds = new Set(
    (state.trainingCompletions || [])
      .filter((item) => String(item.username || "").trim().toLowerCase() === String(user.username || "").trim().toLowerCase())
      .map((item) => String(item.materialId || "").trim())
  );
  const totalCourses = Math.max(1, visibleMaterials.length + (state.trainingVideos || []).filter((v) => !v.deletedAt).length);
  const completedCourses = visibleMaterials.filter((item) => completedMaterialIds.has(String(item.id || ""))).length;
  const approvedUploads = (state.trainingSubmissions || []).filter((item) => !item.deletedAt && item.status === "Approved" && String(item.submittedByUsername || "").trim().toLowerCase() === String(user.username || "").trim().toLowerCase()).length;
  const progressPct = Math.min(100, Math.round((completedCourses / totalCourses) * 100));
  const leaderboard = buildCountyTrainingLeaderboard().slice(0, 6);
  const badges = getUserTrainingBadges(user);
  const latestSimulation = (state.trainingSimulations || [])
    .filter((entry) => String(entry.username || "").trim().toLowerCase() === String(user.username || "").trim().toLowerCase())
    .slice()
    .sort((a, b) => String(b.completedAt || "").localeCompare(String(a.completedAt || "")))[0];
  if (summary) {
    summary.innerHTML = "";
    summary.hidden = true;
  }
  if (monitorSection) {
    let panel = document.getElementById("trainingOnlyHubPanel");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "trainingOnlyHubPanel";
      monitorSection.prepend(panel);
    }
    const courseCards = CCAN_TRAINING_COURSES.map((course) => {
      const progressState = getTrainingCourseProgress(user, course);
      const lockedClass = progressState.unlocked ? "" : " locked";
      const actionLabel = progressState.fullPathwayComplete && course.id === "course-public-health-neuroscience"
        ? "Download Certificate"
        : progressState.unlocked
          ? "Open Course"
          : "Locked";
      return `
        <article class="training-course-card training-course-card--dashboard${lockedClass}" data-open-course="${escapeAttr(course.id)}">
          <div class="training-course-media training-course-media--dashboard ${escapeAttr(course.courseTheme || "blue")}">
            <span class="training-course-media-badge">${escapeHtml(progressState.unlocked ? "Course" : "Locked")}</span>
            <div class="training-course-media-illustration ${escapeAttr(course.courseTheme || "blue")}">
              <span class="training-course-media-orb"></span>
              <span class="training-course-media-head"></span>
              <span class="training-course-media-brain"></span>
              <span class="training-course-media-accent"></span>
            </div>
          </div>
          <div class="training-course-body">
            <h4>${escapeHtml(course.title)}</h4>
            <p>${escapeHtml(course.subtitle)}</p>
            ${progressState.progress > 0 ? `
              <div class="training-course-progress-row">
                <div class="progress-bar"><span style="width:${progressState.progress}%"></span></div>
                <strong>${progressState.progress}%</strong>
              </div>
            ` : `<div class="training-course-progress-row empty"><span></span><strong>${progressState.unlocked ? "" : "Locked"}</strong></div>`}
            <button class="btn primary training-cta" type="button" data-course-primary-action="${escapeAttr(course.id)}" ${progressState.unlocked ? "" : "disabled"}>${escapeHtml(actionLabel)} <span aria-hidden="true">&rsaquo;</span></button>
            <small class="training-course-format">${progressState.unlocked ? "Open module dashboard" : "Complete foundation modules first"}</small>
          </div>
        </article>
      `;
    }).join("");
    const assistantCards = visibleUpdates.slice(0, 4).map((item) => `<li>${escapeHtml(item.message)}</li>`).join("");
    const leaderboardTop = leaderboard.slice(0, 2);
    const upcomingLiveCards = getVisibleLiveTrainingSessions(user, state.trainings || [])
      .filter((session) => getLiveSessionPhase(session) === "waiting")
      .slice(0, 3);
    const upcomingDiscussionCards = getVisibleDiscussionRooms(user)
      .filter((room) => String(room.status || "").trim().toLowerCase() === "pending")
      .slice(0, 3);

    function renderOverviewThumbCards(items, type) {
      if (!items.length) {
        const label = type === "live" ? "live sessions" : type === "discussion" ? "discussion rooms" : "assigned learning path items";
        return `<p class="empty">No ${label} are waiting for you right now.</p>`;
      }
      return `
        <div class="training-overview-thumb-grid">
          ${items.map((item) => {
            if (type === "live") {
              return `
                <article class="training-overview-thumb live">
                  <div class="training-overview-thumb-media live"><span>LIVE</span></div>
                  <div class="training-overview-thumb-body">
                    <h5>${escapeHtml(item.title || "Live Session")}</h5>
                    <p>${escapeHtml(item.county || "Multi-county")} | ${formatDateTime(item.startAt)}</p>
                    <button class="btn primary training-cta" type="button" data-open-live-session="${escapeAttr(item.id)}">Open Waiting Room</button>
                  </div>
                </article>
              `;
            }
            if (type === "discussion") {
              return `
                <article class="training-overview-thumb discussion">
                  <div class="training-overview-thumb-media discussion"><span>DISCUSS</span></div>
                  <div class="training-overview-thumb-body">
                    <h5>${escapeHtml(item.title || "Discussion Room")}</h5>
                    <p>${escapeHtml(item.prompt || item.topic || "Trainer-led or peer discussion room")}</p>
                    <div class="training-thumb-actions">
                      <button class="btn primary training-cta" type="button" data-open-discussion-room="${escapeAttr(item.id)}" data-room-mode="video">Video Waiting Room</button>
                      <button class="btn ghost training-cta" type="button" data-open-discussion-room="${escapeAttr(item.id)}" data-room-mode="audio">Audio + Whisper</button>
                    </div>
                  </div>
                </article>
              `;
            }
            return "";
          }).join("")}
        </div>
      `;
    }

    const activeCourse = getTrainingCourseById(activeTrainingCourseId);
    const activeCourseState = activeCourse ? getTrainingCourseProgress(user, activeCourse) : null;
    const liveForCourse = activeCourse ? findNextCourseLiveSession(user, activeCourse) : null;
    const discussionsForCourse = activeCourse ? findCourseDiscussionRooms(user, activeCourse) : [];
    const courseCertificate = activeCourseState?.fullPathwayComplete ? ensureCcanFullPathwayCertificate(user) : null;

    if (activeCourse && activeCourseState) {
      panel.innerHTML = renderTrainingCoursePage(user, activeCourse, activeCourseState);
    } else {
      panel.innerHTML = `
      <div class="training-dashboard-hero training-dashboard-hero-graphic" role="img" aria-label="Welcome to Your Training Hub banner">
        <div class="training-dashboard-hero-copy">
          <h2>Welcome to Your Training Hub!</h2>
          <p>Clean, furdance, progress, and up to-bne.</p>
        </div>
        <div class="training-dashboard-hero-illustration" aria-hidden="true">
          <span class="training-dashboard-hero-cloud"></span>
          <span class="training-dashboard-hero-card"></span>
          <span class="training-dashboard-hero-card secondary"></span>
          <span class="training-dashboard-hero-figure figure-a">
            <span class="training-dashboard-hero-head"></span>
            <span class="training-dashboard-hero-body"></span>
          </span>
          <span class="training-dashboard-hero-figure figure-b">
            <span class="training-dashboard-hero-head"></span>
            <span class="training-dashboard-hero-body"></span>
          </span>
          <span class="training-dashboard-hero-figure figure-c">
            <span class="training-dashboard-hero-head"></span>
            <span class="training-dashboard-hero-body"></span>
          </span>
        </div>
      </div>
      <div class="training-dashboard-grid">
        <section class="training-main-column">
          <section class="panel training-material-showcase">
            <div class="training-section-head">
              <h4>Courses</h4>
            </div>
            <section class="training-path-grid">
            ${courseCards}
          </section>
          </section>
          <section class="panel training-recommended">
            <div class="training-section-head">
              <h4>Upcoming Live</h4>
            </div>
            ${renderOverviewThumbCards(upcomingLiveCards, "live")}
          </section>
          <section class="panel training-recommended">
            <div class="training-section-head">
              <h4>Upcoming Discussion</h4>
            </div>
            ${renderOverviewThumbCards(upcomingDiscussionCards, "discussion")}
          </section>
        </section>
        <aside class="training-side-column training-overview-rail">
          <section class="panel training-overview-card">
            <h4>Training Overview</h4>
            <div class="training-badge-stack">
              ${badges.slice(0, 2).map((badge) => `
                <article class="training-overview-badge">
                  <span class="training-overview-badge-icon ${escapeAttr(badge.tone || "info")}"></span>
                  <div>
                    <strong>${escapeHtml(badge.name)}</strong>
                    <p>${escapeHtml(badge.detail || "")}</p>
                  </div>
                </article>
              `).join("") || `<p class="empty">Complete modules to earn badges.</p>`}
            </div>
            ${latestSimulation ? `<small>Latest AI patient score: ${escapeHtml(String(latestSimulation.score || 0))}%</small>` : ""}
          </section>
          <section class="panel training-overview-card">
            <h4>Training Updates</h4>
            <ul>${assistantCards || `<li>No new tips right now.</li>`}</ul>
          </section>
          <section class="panel training-overview-card">
            <h4>Resume Learning</h4>
            <p>${completedCourses > 0 ? "Continue from your latest approved material." : "Start with the latest assigned material."}</p>
            <p class="muted">Approved uploads: ${approvedUploads} | Progress: ${progressPct}%</p>
            <button class="btn primary training-cta" type="button" data-training-open-tab="materials">${completedCourses > 0 ? "Resume" : "Start"}</button>
          </section>
          <section class="panel training-overview-card training-leaderboard-card">
            <div class="training-section-head compact">
              <h4>Leaderboard This Month</h4>
            </div>
            <div class="training-leaderboard-list training-leaderboard-list-compact">
              ${leaderboardTop.length ? leaderboardTop.map((entry, index) => `
                <article class="training-leaderboard-row compact">
                  <div>
                    <strong>#${index + 1} ${escapeHtml(entry.county)}</strong>
                    <p>${entry.completed}/${entry.eligible} staff completed training this month</p>
                  </div>
                  <span class="tag ${index === 0 ? "mild" : "info"}">${entry.rate}%</span>
                </article>
              `).join("") : `<p class="empty">Leaderboard data will appear after training completions are recorded.</p>`}
            </div>
            <div class="training-approved-uploads">
              <div class="training-approved-uploads-head">
                <span>Approved Uploads: ${approvedUploads}</span>
                <strong>${progressPct}%</strong>
              </div>
              <div class="progress-bar"><span style="width:${progressPct}%"></span></div>
            </div>
          </section>
        </aside>
      </div>
    `;
    }
    panel.querySelectorAll("[data-training-open-tab]").forEach((button) => {
      button.addEventListener("click", () => {
        trainingTabKey = String(button.getAttribute("data-training-open-tab") || "materials");
        renderApp();
      });
    });
    panel.querySelectorAll("[data-open-course]").forEach((card) => {
      card.addEventListener("click", (event) => {
        if (event.target instanceof HTMLElement && event.target.closest("button")) {
          return;
        }
        activeTrainingCourseId = String(card.getAttribute("data-open-course") || "");
        activeTrainingCourseFaqIndex = 0;
        renderApp();
      });
    });
    panel.querySelectorAll("[data-course-primary-action]").forEach((button) => {
      button.addEventListener("click", () => {
        const course = getTrainingCourseById(String(button.getAttribute("data-course-primary-action") || ""));
        const stateNow = course ? getTrainingCourseProgress(user, course) : null;
        if (!course || !stateNow?.unlocked) {
          return;
        }
        if (stateNow.fullPathwayComplete && course.id === "course-public-health-neuroscience") {
          const certificate = ensureCcanFullPathwayCertificate(user);
          if (certificate) {
            printTrainingCertificate(certificate);
          }
          return;
        }
        activeTrainingCourseId = course.id;
        activeTrainingCourseSection = "overview";
        activeTrainingCourseFaqIndex = 0;
        renderApp();
      });
    });
    panel.querySelectorAll("[data-course-handshake]").forEach((button) => {
      button.addEventListener("click", () => {
        const course = getTrainingCourseById(String(button.getAttribute("data-course-handshake") || ""));
        if (!course) {
          return;
        }
        openCourseWhatsAppHandshake(course, user);
      });
    });
    panel.querySelectorAll("[data-course-resources]").forEach((button) => {
      button.addEventListener("click", () => {
        const course = getTrainingCourseById(String(button.getAttribute("data-course-resources") || ""));
        if (!course) {
          return;
        }
        activeTrainingCourseId = course.id;
        activeTrainingCourseSection = "resources";
        markCourseMilestone(course.id, "practical", user);
        trainingTabKey = "materials";
        saveState();
        renderApp();
      });
    });
    panel.querySelectorAll("[data-course-discussion]").forEach((button) => {
      button.addEventListener("click", () => {
        const courseId = String(button.getAttribute("data-course-discussion") || "");
        activeTrainingCourseId = courseId;
        activeTrainingCourseSection = "discussion";
        trainingCourseDiscussionFilterId = courseId;
        discussionSubtabKey = "pending";
        trainingTabKey = "discussion";
        renderApp();
      });
    });
    panel.querySelectorAll("[data-course-live]").forEach((button) => {
      button.addEventListener("click", () => {
        const courseId = String(button.getAttribute("data-course-live") || "");
        activeTrainingCourseId = courseId;
        activeTrainingCourseSection = "overview";
        trainingCourseLiveFilterId = courseId;
        liveSessionsSubtabKey = "pending";
        trainingTabKey = "live";
        renderApp();
      });
    });
    panel.querySelectorAll("[data-course-mentor]").forEach((button) => {
      button.addEventListener("click", () => {
        const course = getTrainingCourseById(String(button.getAttribute("data-course-mentor") || ""));
        if (!course) {
          return;
        }
        activeTrainingCourseId = course.id;
        activeTrainingCourseSection = "faq";
        markCourseMilestone(course.id, "complete", user);
        ensureCcanFullPathwayCertificate(user);
        trainingCourseDiscussionFilterId = course.id;
        trainingTabKey = "discussion";
        saveState();
        renderApp();
      });
    });
    panel.querySelectorAll("[data-course-certificate]").forEach((button) => {
      button.addEventListener("click", () => {
        const certificate = (state.trainingCertificates || []).find((entry) => String(entry.id || "") === String(button.getAttribute("data-course-certificate") || ""));
        printTrainingCertificate(certificate);
      });
    });
    panel.querySelectorAll("[data-close-course-page]").forEach((button) => {
      button.addEventListener("click", () => {
        activeTrainingCourseId = "";
        activeTrainingCourseSection = "overview";
        activeTrainingCourseFaqIndex = 0;
        renderApp();
      });
    });
    panel.querySelectorAll("[data-course-tab]").forEach((button) => {
      button.addEventListener("click", () => {
        activeTrainingCourseSection = String(button.getAttribute("data-course-tab") || "overview");
        if (activeTrainingCourseSection === "faq" && activeTrainingCourseFaqIndex < 0) {
          activeTrainingCourseFaqIndex = 0;
        }
        renderApp();
      });
    });
    panel.querySelectorAll("[data-course-faq-toggle]").forEach((button) => {
      button.addEventListener("click", () => {
        const index = Number(button.getAttribute("data-course-faq-toggle") || "0");
        activeTrainingCourseFaqIndex = Number.isFinite(index) ? index : 0;
        renderApp();
      });
    });
    panel.querySelectorAll("[data-open-live-session]").forEach((button) => {
      button.addEventListener("click", () => {
        liveJitsiMode = String(button.getAttribute("data-room-mode") || "video");
        trainingTabKey = "live";
        renderApp();
        openLiveTrainingSessionPanel(String(button.getAttribute("data-open-live-session") || "").trim());
      });
    });
    panel.querySelectorAll("[data-open-discussion-room]").forEach((button) => {
      button.addEventListener("click", () => {
        discussionJitsiMode = String(button.getAttribute("data-room-mode") || "video");
        openDiscussionRoomPanel(String(button.getAttribute("data-open-discussion-room") || "").trim());
      });
    });
  }
}

function renderTrainingSimulator(user) {
  const monitorSection = document.getElementById("trainingSectionMonitor");
  if (!monitorSection) {
    return;
  }
  let panel = document.getElementById("trainingSimulatorPanel");
  if (trainingTabKey !== "simulator") {
    if (panel) {
      panel.remove();
    }
    return;
  }
  if (!trainingSimulatorDraft) {
    resetTrainingSimulatorDraft(TRAINING_SIMULATOR_SCENARIOS[0].id);
  }
  if (!panel) {
    panel = document.createElement("section");
    panel.id = "trainingSimulatorPanel";
    panel.className = "panel training-simulator-panel";
    monitorSection.prepend(panel);
  }
  const scenario = getTrainingScenarioById(trainingSimulatorDraft.scenarioId);
  panel.innerHTML = `
    <div class="training-simulator-head">
      <div>
        <h4>AI Patient Simulator</h4>
        <p class="muted">Roleplay with a caregiver, ask the right screening questions, then score your own coverage before real clinical submission.</p>
      </div>
      <label>Scenario
        <select id="trainingSimulatorScenario">
          ${TRAINING_SIMULATOR_SCENARIOS.map((item) => `<option value="${escapeAttr(item.id)}" ${item.id === scenario.id ? "selected" : ""}>${escapeHtml(item.title)}</option>`).join("")}
        </select>
      </label>
    </div>
    <div class="training-simulator-meta">
      <span class="tag info">${escapeHtml(scenario.caregiverLabel)}</span>
      <span class="tag warning">${escapeHtml(scenario.childLabel)}</span>
      <span class="tag mild">${(trainingSimulatorDraft.askedDomains || []).length}/${scenario.requiredDomains.length} domains covered</span>
    </div>
    <div class="training-simulator-chat">
      ${(trainingSimulatorDraft.messages || []).map((message) => `
        <article class="training-sim-msg ${message.role === "user" ? "user" : "agent"}">
          <strong>${message.role === "user" ? "Officer" : "AI Patient"}</strong>
          <p>${escapeHtml(message.text || "")}</p>
        </article>
      `).join("")}
    </div>
    <form id="trainingSimulatorForm" class="training-simulator-form">
      <input id="trainingSimulatorInput" type="text" placeholder="Ask a screening question..." ${trainingSimulatorDraft.completed ? "disabled" : ""} />
      <button type="submit" class="btn primary" ${trainingSimulatorDraft.completed ? "disabled" : ""}>Send</button>
      <button type="button" class="btn ghost" id="trainingSimulatorScore">End Roleplay & Score</button>
      <button type="button" class="btn ghost" id="trainingSimulatorReset">New Scenario</button>
    </form>
    ${trainingSimulatorDraft.result ? `
      <section class="training-simulator-feedback">
        <h5>Feedback</h5>
        <p><strong>Score:</strong> ${trainingSimulatorDraft.result.score}%</p>
        <p>${escapeHtml(trainingSimulatorDraft.result.feedback || "")}</p>
      </section>
    ` : ""}
  `;
  const scenarioSelect = panel.querySelector("#trainingSimulatorScenario");
  if (scenarioSelect instanceof HTMLSelectElement) {
    scenarioSelect.addEventListener("change", () => {
      resetTrainingSimulatorDraft(scenarioSelect.value);
      renderApp();
    });
  }
  const form = panel.querySelector("#trainingSimulatorForm");
  const input = panel.querySelector("#trainingSimulatorInput");
  if (form instanceof HTMLFormElement && input instanceof HTMLInputElement) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const question = String(input.value || "").trim();
      if (!question || trainingSimulatorDraft.completed) {
        return;
      }
      const reply = buildSimulatorReply(scenario, question);
      trainingSimulatorDraft.messages.push({ role: "user", text: question });
      trainingSimulatorDraft.messages.push({ role: "agent", text: reply.text });
      trainingSimulatorDraft.askedDomains = Array.from(new Set([...(trainingSimulatorDraft.askedDomains || []), ...(reply.domains || [])]));
      input.value = "";
      renderApp();
    });
  }
  const scoreButton = panel.querySelector("#trainingSimulatorScore");
  if (scoreButton instanceof HTMLButtonElement) {
    scoreButton.addEventListener("click", () => {
      completeTrainingSimulation(user);
      renderApp();
    });
  }
  const resetButton = panel.querySelector("#trainingSimulatorReset");
  if (resetButton instanceof HTMLButtonElement) {
    resetButton.addEventListener("click", () => {
      resetTrainingSimulatorDraft(scenario.id);
      renderApp();
    });
  }
}

function renderMicroLearning(user) {
  const monitorSection = document.getElementById("trainingSectionMonitor");
  if (!monitorSection) {
    return;
  }
  let panel = document.getElementById("trainingMicroLearningPanel");
  if (trainingTabKey !== "micro") {
    if (panel) {
      panel.remove();
    }
    return;
  }
  if (!panel) {
    panel = document.createElement("section");
    panel.id = "trainingMicroLearningPanel";
    panel.className = "panel training-micro-panel";
    monitorSection.prepend(panel);
  }
  const completedIds = getCompletedMicroLessonIds(user);
  const completedCount = completedIds.size;
  panel.innerHTML = `
    <div class="training-micro-head">
      <div>
        <h4>Micro-Learning</h4>
        <p class="muted">Short voice-note style lessons with one A/B/C question per level. Correct answers unlock the next lesson.</p>
      </div>
      <span class="tag info">${completedCount}/${MICRO_LEARNING_LESSONS.length} completed</span>
    </div>
    <div class="training-library-grid">
      ${MICRO_LEARNING_LESSONS.map((lesson) => {
        const unlocked = isMicroLessonUnlocked(user, lesson);
        const done = completedIds.has(lesson.id);
        const progress = (state.microLearningProgress || []).find((entry) => String(entry.username || "").trim().toLowerCase() === String(user.username || "").trim().toLowerCase() && String(entry.lessonId || "") === lesson.id);
        return `
          <article class="training-thumb-card audio ${!unlocked ? "locked" : ""}">
            <div class="training-thumb-media"><span>LEVEL ${lesson.level}</span></div>
            <div class="training-thumb-body">
              <div class="training-thumb-top">
                <h5>${escapeHtml(lesson.title)}</h5>
                <span class="training-chip">${done ? "Unlocked" : unlocked ? "Ready" : "Locked"}</span>
              </div>
              <p>${escapeHtml(lesson.question)}</p>
              <div class="training-micro-options">
                ${lesson.options.map((option) => `
                  <label class="check">
                    <input type="radio" name="micro-${escapeAttr(lesson.id)}" value="${escapeAttr(option.charAt(0))}" ${!unlocked || done ? "disabled" : ""} ${progress?.answer === option.charAt(0) ? "checked" : ""} />
                    ${escapeHtml(option)}
                  </label>
                `).join("")}
              </div>
              <div class="training-thumb-actions">
                <button type="button" class="btn ghost" data-open-micro-whatsapp="${escapeAttr(lesson.id)}" ${!unlocked ? "disabled" : ""}>Open WhatsApp Prompt</button>
                <button type="button" class="btn primary" data-submit-micro="${escapeAttr(lesson.id)}" ${!unlocked || done ? "disabled" : ""}>Submit Answer</button>
              </div>
              ${done ? `<small class="muted">${escapeHtml(lesson.explanation)}</small>` : progress && !progress.correct ? `<small class="danger-text">Last attempt: ${escapeHtml(progress.answer || "-")} was incorrect.</small>` : ""}
            </div>
          </article>
        `;
      }).join("")}
    </div>
  `;
  panel.querySelectorAll("[data-open-micro-whatsapp]").forEach((button) => {
    button.addEventListener("click", () => {
      const lesson = MICRO_LEARNING_LESSONS.find((item) => item.id === button.getAttribute("data-open-micro-whatsapp"));
      if (!lesson) {
        return;
      }
      if (!user?.whatsapp) {
        alert("Add a WhatsApp number to this account first.");
        return;
      }
      openWhatsAppLink(user.whatsapp, `NEPAS Micro-Learning Level ${lesson.level}: ${lesson.title}. Voice note recap: review the lesson in NEPAS, then answer this question in the system. ${lesson.question} Options: ${lesson.options.join(" | ")}`);
    });
  });
  panel.querySelectorAll("[data-submit-micro]").forEach((button) => {
    button.addEventListener("click", () => {
      const lesson = MICRO_LEARNING_LESSONS.find((item) => item.id === button.getAttribute("data-submit-micro"));
      if (!lesson) {
        return;
      }
      const chosen = panel.querySelector(`input[name="micro-${lesson.id}"]:checked`);
      if (!(chosen instanceof HTMLInputElement)) {
        return;
      }
      state.microLearningProgress = Array.isArray(state.microLearningProgress) ? state.microLearningProgress : [];
      const username = String(user.username || "").trim().toLowerCase();
      const existing = state.microLearningProgress.find((entry) => String(entry.username || "").trim().toLowerCase() === username && String(entry.lessonId || "") === lesson.id);
      const correct = String(chosen.value || "").trim().toUpperCase() === String(lesson.correctAnswer || "").trim().toUpperCase();
      const record = existing || {
        id: `ML-${lesson.id}-${username}`,
        lessonId: lesson.id,
        username,
        name: String(user.name || ""),
        county: normalizeCounty(String(user.county || "")),
        createdAt: nowISO()
      };
      record.answer = String(chosen.value || "").trim().toUpperCase();
      record.correct = correct;
      record.updatedAt = nowISO();
      if (!existing) {
        state.microLearningProgress.push(record);
      }
      if (correct && lesson.level === MICRO_LEARNING_LESSONS.length) {
        ensureTrainingCertificate(user, "micro-learning-track", "NEPAS Micro-Learning Completion");
      }
      notifyUserByUsername(user.username, correct ? `Correct. Level ${lesson.level} completed.` : `Not correct yet for ${lesson.title}. Try again.`, { kind: "micro_learning", lessonId: lesson.id });
      saveState();
      renderApp();
    });
  });
}

function printTrainingCertificate(certificate) {
  if (!certificate) {
    return;
  }
  const popup = window.open("", "_blank", "width=900,height=700");
  if (!popup) {
    return;
  }
  popup.document.write(`
    <html>
      <head>
        <title>${escapeHtml(certificate.moduleTitle)}</title>
        <style>
          body { font-family: Georgia, serif; padding: 28px; color: #18385f; }
          .cert { border: 4px solid #2d6fb2; border-radius: 20px; padding: 36px; }
          .cert-head { display:flex; justify-content:space-between; align-items:center; gap:20px; }
          .cert-head img { height:72px; }
          .cert h1 { margin: 18px 0 8px; font-size: 2rem; }
          .cert h2 { margin: 0 0 12px; font-size: 1.3rem; color:#2d6fb2; }
          .cert p { font-size: 1rem; line-height:1.5; }
          .cert-foot { margin-top: 24px; display:flex; justify-content:space-between; align-items:flex-end; gap:20px; }
          .cert-qr { text-align:center; }
          .cert-qr img { width:126px; height:126px; }
          .small { color:#567495; font-size:0.9rem; }
        </style>
      </head>
      <body>
        <section class="cert">
          <div class="cert-head">
            <img src="nepas%20logo.jpg" alt="NEPAS" />
            <div class="small">Issued ${escapeHtml(formatDateTime(certificate.issuedAt))}</div>
          </div>
          <h1>Certificate of Completion</h1>
          <h2>${escapeHtml(certificate.moduleTitle)}</h2>
          <p>This certifies that <strong>${escapeHtml(certificate.name)}</strong> successfully completed the NEPAS training requirement for <strong>${escapeHtml(certificate.moduleTitle)}</strong>.</p>
          <p>County: ${escapeHtml(certificate.county || "-")}</p>
          <div class="cert-foot">
            <div>
              <p><strong>Issued by:</strong> NEPAS Training Hub</p>
              <p><strong>Verification Code:</strong> ${escapeHtml(certificate.verificationCode)}</p>
            </div>
            <div class="cert-qr">
              <img src="${certificate.qrData}" alt="Verification QR" />
              <div class="small">Verification badge</div>
            </div>
          </div>
        </section>
        <script>window.onload = () => window.print();</script>
      </body>
    </html>
  `);
  popup.document.close();
}

function renderTrainingCertificates(user) {
  const monitorSection = document.getElementById("trainingSectionMonitor");
  if (!monitorSection) {
    return;
  }
  let panel = document.getElementById("trainingCertificatesPanel");
  if (trainingTabKey !== "certificates") {
    if (panel) {
      panel.remove();
    }
    return;
  }
  if (!panel) {
    panel = document.createElement("section");
    panel.id = "trainingCertificatesPanel";
    panel.className = "panel training-cert-panel";
    monitorSection.prepend(panel);
  }
  const certs = (state.trainingCertificates || [])
    .filter((entry) => String(entry.username || "").trim().toLowerCase() === String(user.username || "").trim().toLowerCase())
    .slice()
    .sort((a, b) => String(b.issuedAt || "").localeCompare(String(a.issuedAt || "")));
  panel.innerHTML = `
    <div class="training-cert-head">
      <div>
        <h4>Certificates</h4>
        <p class="muted">Certificates are generated automatically when a module quiz or learning track is completed successfully.</p>
      </div>
      <span class="tag info">${certs.length} earned</span>
    </div>
    <div class="training-library-grid">
      ${certs.length ? certs.map((certificate) => `
        <article class="training-thumb-card pdf">
          <div class="training-thumb-media"><span>CERTIFICATE</span></div>
          <div class="training-thumb-body">
            <div class="training-thumb-top">
              <h5>${escapeHtml(certificate.moduleTitle)}</h5>
              <span class="training-chip">Verified</span>
            </div>
            <p>Issued to ${escapeHtml(certificate.name)} on ${escapeHtml(formatDateTime(certificate.issuedAt))}.</p>
            <div class="training-thumb-meta">
              <span>${escapeHtml(certificate.verificationCode)}</span>
              <span>${escapeHtml(certificate.county || "-")}</span>
            </div>
            <div class="training-thumb-actions">
              <button type="button" class="btn primary" data-print-certificate="${escapeAttr(certificate.id)}">Print / Save PDF</button>
            </div>
          </div>
        </article>
      `).join("") : `<p class="empty">No certificates generated yet. Complete a final micro-learning level or module quiz to trigger one automatically.</p>`}
    </div>
  `;
  panel.querySelectorAll("[data-print-certificate]").forEach((button) => {
    button.addEventListener("click", () => {
      const certificate = (state.trainingCertificates || []).find((entry) => String(entry.id || "") === String(button.getAttribute("data-print-certificate") || ""));
      printTrainingCertificate(certificate);
    });
  });
}

function renderDiscussionPanel(user) {
  const monitorSection = document.getElementById("trainingSectionMonitor");
  if (!monitorSection) {
    return;
  }
  let panel = document.getElementById("trainingDiscussionPanel");
  if (trainingTabKey !== "discussion") {
    if (panel) {
      panel.remove();
    }
    return;
  }
  if (!panel) {
    panel = document.createElement("section");
    panel.id = "trainingDiscussionPanel";
    panel.className = "panel training-discussion-panel";
    monitorSection.prepend(panel);
  }
  const filterCourse = getTrainingCourseById(trainingCourseDiscussionFilterId);
  const visibleRooms = getVisibleDiscussionRooms(user).filter((room) => !filterCourse || doesTextMatchCourse(`${room.title} ${room.topic || ""} ${room.prompt || ""}`, filterCourse));
  const liveRooms = visibleRooms.filter((room) => String(room.status || "").trim().toLowerCase() === "live");
  const pendingRooms = visibleRooms.filter((room) => String(room.status || "").trim().toLowerCase() === "pending");
  const countyPeers = getOnlineDiscussionPeers(user, "county");
  const allPeers = getOnlineDiscussionPeers(user, "all");
  const breakoutTargets = (state.users || [])
    .filter((peer) => peer && peer.active !== false && hasAccessForUser(peer, "training") && String(peer.username || "").trim().toLowerCase() !== String(user.username || "").trim().toLowerCase())
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
  const requestedDiscussionId = (() => {
    const hash = String(window.location.hash || "");
    const prefix = "#discussion-room=";
    return hash.startsWith(prefix) ? decodeURIComponent(hash.slice(prefix.length)) : "";
  })();
  if (requestedDiscussionId && !activeDiscussionRoomId) {
    activeDiscussionRoomId = requestedDiscussionId;
  }

  function renderRoomCards(items, emptyText) {
    if (!items.length) {
      return `<p class="empty">${escapeHtml(emptyText)}</p>`;
    }
    return `<div class="training-live-overview-grid">${items.map((room) => {
      const participantCount = Array.from(new Set([...(room.participants || []), ...(room.invitedUsernames || [])])).length;
      return `
        <article class="training-live-card ${escapeAttr(room.status || "pending")}">
          <div class="training-live-card-top">
            <span class="tag ${room.type === "peer" ? "info" : "warning"}">${room.type === "peer" ? "Peer Discussion" : "Breakout Assignment"}</span>
          </div>
          <h5>${escapeHtml(room.title || room.topic || "Discussion Room")}</h5>
          <p>${escapeHtml(room.prompt || room.topic || "Collaborative discussion room.")}</p>
          <div class="training-live-card-meta">
            <span>${escapeHtml(room.countyScope || "All Counties")}</span>
            <span>${participantCount} participant${participantCount === 1 ? "" : "s"}</span>
          </div>
          <div class="training-live-card-actions">
            <button type="button" class="btn primary" data-open-discussion-room="${escapeAttr(room.id)}" data-room-mode="video">${room.status === "pending" ? "Video Waiting Room" : "Open Video"}</button>
            <button type="button" class="btn ghost" data-open-discussion-room="${escapeAttr(room.id)}" data-room-mode="audio">${room.status === "pending" ? "Audio + Whisper" : "Open Audio"}</button>
          </div>
        </article>
      `;
    }).join("")}</div>`;
  }

  panel.innerHTML = `
    <div class="training-live-overview-head">
      <div>
        <h4>Discussion Panel</h4>
        <p class="muted">Peer-led county discussions and trainer-assigned breakout rooms run inside secure NEPAS discussion spaces.</p>
      </div>
    </div>
    <section class="panel training-room-mode-panel">
      <article class="training-room-mode-card">
        <h5>Video Mode</h5>
        <p>Full room with camera and screen interaction when bandwidth is stable.</p>
      </article>
      <article class="training-room-mode-card">
        <h5>Audio + Whisper</h5>
        <p>Low-bandwidth room with AI Whisper transcript support for spoken notes.</p>
      </article>
    </section>
    ${filterCourse ? `<div class="training-filter-banner"><span class="tag info">Filtered for ${escapeHtml(filterCourse.title)}</span><button type="button" class="btn ghost" data-clear-discussion-filter>Show All</button></div>` : ""}
    <div class="training-discussion-grid">
      <section class="panel training-discussion-card">
        <h5>Start a Peer Discussion</h5>
        <p class="muted">Invite online peers from your county or across all counties into a quick discussion room.</p>
        <form id="discussionPeerForm" class="form-grid">
          <label>Room Title<input name="title" placeholder="Kilifi Field Challenges" required /></label>
          <label>Peer Scope
            <select name="scope">
              <option value="county">My County Only</option>
              <option value="all">All Counties</option>
            </select>
          </label>
          <label>Preferred Room Mode
            <select name="roomMode">
              <option value="video">Video</option>
              <option value="audio">Audio + Whisper</option>
            </select>
          </label>
          <label class="full">Online Peers
            <select id="discussionPeerSelect" name="participants" multiple size="6" required>
              ${countyPeers.map((peer) => `<option value="${escapeAttr(peer.username)}">${escapeHtml(peer.name)} | ${escapeHtml(peer.county || "-")} | ${escapeHtml(peer.role || "")}</option>`).join("")}
            </select>
          </label>
          <label class="full">Discussion Topic<textarea name="topic" rows="2" placeholder="What are the biggest field screening challenges you are seeing?"></textarea></label>
          <button type="submit" class="btn primary">Send Invites</button>
        </form>
      </section>
      ${canManageDiscussionBreakouts(user) ? `
        <section class="panel training-discussion-card">
          <h5>Trainer Breakout Assignment</h5>
          <p class="muted">Assign a structured discussion with a prompt, selected participants, and time limit.</p>
          <form id="discussionBreakoutForm" class="form-grid">
            <label>Topic<input name="topic" placeholder="Case Study: Screening for Autism in 3-Year-Olds" required /></label>
            <label>Time Limit (minutes)<input name="timeLimit" type="number" min="10" step="5" value="20" required /></label>
            <label>Preferred Room Mode
              <select name="roomMode">
                <option value="video">Video</option>
                <option value="audio">Audio + Whisper</option>
              </select>
            </label>
            <label class="full">Prompt<textarea name="prompt" rows="2" placeholder="Discuss the three primary social indicators from the manual." required></textarea></label>
            <label>Meeting Deadline<input name="endAt" type="datetime-local" required /></label>
            <label class="full">Participants
              <select name="participants" multiple size="6" required>
                ${breakoutTargets.map((peer) => `<option value="${escapeAttr(peer.username)}">${escapeHtml(peer.name)} | ${escapeHtml(peer.county || "-")} | ${escapeHtml(peer.role || "")}</option>`).join("")}
              </select>
            </label>
            <button type="submit" class="btn primary">Create Breakout</button>
          </form>
        </section>
      ` : ""}
    </div>
    <nav class="training-live-subtabs" aria-label="Discussion room subtabs">
      <button type="button" class="tab ${discussionSubtabKey === "live" ? "active" : ""}" data-discussion-subtab="live">Live Session ${liveRooms.length}</button>
      <button type="button" class="tab ${discussionSubtabKey === "pending" ? "active" : ""}" data-discussion-subtab="pending">Pending ${pendingRooms.length}</button>
    </nav>
    <section class="training-live-bucket" ${discussionSubtabKey !== "live" ? "hidden" : ""}>
      <div class="training-live-bucket-head">
        <h5>Live Session</h5>
        <p class="muted">Rooms that are already active and ready for collaboration.</p>
      </div>
      ${renderRoomCards(liveRooms, "No discussion room is live for you right now.")}
    </section>
    <section class="training-live-bucket" ${discussionSubtabKey !== "pending" ? "hidden" : ""}>
      <div class="training-live-bucket-head">
        <h5>Pending</h5>
        <p class="muted">Waiting rooms and assigned discussions that are not yet fully started.</p>
      </div>
      ${renderRoomCards(pendingRooms, "No pending discussion room is assigned to you right now.")}
    </section>
    <section id="discussionRoomPanel" class="panel training-discussion-room" hidden></section>
  `;

  const peerForm = panel.querySelector("#discussionPeerForm");
  const peerSelect = panel.querySelector("#discussionPeerSelect");
  const scopeSelect = peerForm?.querySelector("select[name='scope']");
  if (scopeSelect instanceof HTMLSelectElement && peerSelect instanceof HTMLSelectElement) {
    scopeSelect.addEventListener("change", () => {
      const source = scopeSelect.value === "all" ? allPeers : countyPeers;
      peerSelect.innerHTML = source.map((peer) => `<option value="${escapeAttr(peer.username)}">${escapeHtml(peer.name)} | ${escapeHtml(peer.county || "-")} | ${escapeHtml(peer.role || "")}</option>`).join("");
    });
  }
  if (peerForm instanceof HTMLFormElement) {
    peerForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const formData = new FormData(peerForm);
      const selected = Array.from(peerForm.querySelector("select[name='participants']")?.selectedOptions || []).map((option) => String(option.value || "").trim().toLowerCase()).filter(Boolean);
      if (!selected.length) {
        return;
      }
      const room = {
        id: `DISC-${Date.now().toString(36).toUpperCase()}`,
        type: "peer",
        status: "live",
        title: String(formData.get("title") || "").trim() || "Peer Discussion",
        topic: String(formData.get("topic") || "").trim(),
        prompt: String(formData.get("topic") || "").trim(),
        countyScope: scopeSelect?.value === "all" ? "" : normalizeCounty(String(user.county || "")),
        roomName: `nepas-peer-${Date.now().toString(36)}`,
        createdByUsername: String(user.username || "").trim().toLowerCase(),
        createdByName: String(user.name || ""),
        preferredMode: String(formData.get("roomMode") || "video"),
        participants: [String(user.username || "").trim().toLowerCase(), ...selected],
        invitedUsernames: selected,
        attendance: [],
        agentMessages: [],
        startAt: nowISO(),
        startedAt: nowISO(),
        endAt: "",
        endedAt: "",
        summary: {},
        summaryReview: {},
        createdAt: nowISO(),
        updatedAt: nowISO()
      };
      state.discussionRooms = Array.isArray(state.discussionRooms) ? state.discussionRooms : [];
      state.discussionRooms.push(room);
      const recipients = (state.users || []).filter((peer) => selected.includes(String(peer.username || "").trim().toLowerCase()));
      await sendDiscussionInvites(room, recipients, user, { sendWhatsApp: true, sendEmail: false });
      addActivity("TRAINING", `Peer discussion created: ${room.id}`, user.name);
      activeDiscussionRoomId = room.id;
      discussionJitsiMode = String(room.preferredMode || "video");
      saveState();
      renderApp();
    });
  }
  const breakoutForm = panel.querySelector("#discussionBreakoutForm");
  if (breakoutForm instanceof HTMLFormElement) {
    breakoutForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const formData = new FormData(breakoutForm);
      const selected = Array.from(breakoutForm.querySelector("select[name='participants']")?.selectedOptions || []).map((option) => String(option.value || "").trim().toLowerCase()).filter(Boolean);
      if (!selected.length) {
        return;
      }
      const timeLimit = Math.max(10, Number(formData.get("timeLimit") || 20));
      const endAt = String(formData.get("endAt") || "").trim();
      const room = {
        id: `DISC-${Date.now().toString(36).toUpperCase()}`,
        type: "breakout",
        status: "pending",
        title: String(formData.get("topic") || "").trim() || "Breakout Discussion",
        topic: String(formData.get("topic") || "").trim(),
        prompt: String(formData.get("prompt") || "").trim(),
        countyScope: "",
        roomName: `nepas-breakout-${Date.now().toString(36)}`,
        createdByUsername: String(user.username || "").trim().toLowerCase(),
        createdByName: String(user.name || ""),
        preferredMode: String(formData.get("roomMode") || "video"),
        participants: selected,
        invitedUsernames: selected,
        attendance: [],
        agentMessages: [
          {
            id: `MSG-${Date.now()}`,
            ts: nowISO(),
            text: `Trainer Prompt: ${String(formData.get("prompt") || "").trim()}`
          }
        ],
        startAt: nowISO(),
        startedAt: "",
        endAt,
        timeLimitMinutes: timeLimit,
        endedAt: "",
        summary: {},
        summaryReview: {},
        createdAt: nowISO(),
        updatedAt: nowISO()
      };
      state.discussionRooms = Array.isArray(state.discussionRooms) ? state.discussionRooms : [];
      state.discussionRooms.push(room);
      const recipients = (state.users || []).filter((peer) => selected.includes(String(peer.username || "").trim().toLowerCase()));
      await sendDiscussionInvites(room, recipients, user, { sendWhatsApp: true, sendEmail: true });
      addActivity("TRAINING", `Breakout discussion created: ${room.id}`, user.name);
      activeDiscussionRoomId = room.id;
      discussionJitsiMode = String(room.preferredMode || "video");
      saveState();
      renderApp();
    });
  }
  panel.querySelectorAll("[data-discussion-subtab]").forEach((button) => {
    button.addEventListener("click", () => {
      discussionSubtabKey = String(button.getAttribute("data-discussion-subtab") || "live");
      renderApp();
    });
  });
  panel.querySelectorAll("[data-clear-discussion-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      trainingCourseDiscussionFilterId = "";
      renderApp();
    });
  });
  panel.querySelectorAll("[data-open-discussion-room]").forEach((button) => {
    button.addEventListener("click", () => {
      discussionJitsiMode = String(button.getAttribute("data-room-mode") || "video");
      openDiscussionRoomPanel(String(button.getAttribute("data-open-discussion-room") || "").trim());
    });
  });
  renderDiscussionRoomPanel(user, panel.querySelector("#discussionRoomPanel"));
}

function openDiscussionRoomPanel(roomId) {
  const room = (state.discussionRooms || []).find((entry) => String(entry.id || "") === String(roomId || "").trim());
  if (!room) {
    return;
  }
  activeDiscussionRoomId = room.id;
  trainingTabKey = "discussion";
  discussionSubtabKey = String(room.status || "").trim().toLowerCase() === "pending" ? "pending" : "live";
  history.replaceState(null, "", `${window.location.pathname}${window.location.search}#discussion-room=${encodeURIComponent(room.id)}`);
  renderApp();
}

function renderDiscussionRoomPanel(user, panel) {
  if (!(panel instanceof HTMLElement)) {
    return;
  }
  const room = (state.discussionRooms || []).find((entry) => String(entry.id || "") === String(activeDiscussionRoomId || ""));
  if (!room) {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;
  const moderator = isDiscussionRoomModerator(user, room);
  const weak = detectWeakConnection();
  const isPending = String(room.status || "") === "pending";
  const summary = room.summary && room.summary.text ? room.summary : null;
  const lastNotice = (room.agentMessages || []).slice().sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")))[0];
  const latestWhisper = getLatestWhisperEntry(room.whisperNotes, user);
  panel.innerHTML = `
    <div class="video-modal-head">
      <div>
        <strong>${escapeHtml(room.title || room.topic || "Discussion Room")}</strong>
        <p class="muted">${escapeHtml(room.type === "peer" ? "Peer Discussion Room" : "Trainer Breakout Room")} | ${escapeHtml(room.countyScope || "All Counties")}</p>
      </div>
      <button type="button" class="btn ghost" id="discussionRoomClose">Close</button>
    </div>
    <div class="live-session-notice">
      <span class="tag ${isPending ? "warning" : "danger"}">${isPending ? "Waiting Room" : "Live Room"}</span>
      <p>${escapeHtml(room.prompt || room.topic || "Collaborative discussion in progress.")}</p>
    </div>
    <div class="live-session-alert" ${weak ? "" : "hidden"}>${weak ? "Weak connection detected. Use Join Audio + Whisper to save data." : ""}</div>
    <div class="live-session-waiting" ${isPending ? "" : "hidden"}>
      <h4>Waiting for Discussion Start</h4>
      <p>This room is ready, but it stays in waiting mode until a participant joins and the discussion starts.</p>
    </div>
    <div class="training-discussion-meta">
      <span class="tag info">Participants ${(room.participants || []).length}</span>
      ${lastNotice ? `<span class="tag warning">${escapeHtml(lastNotice.text)}</span>` : ""}
    </div>
    <div class="live-session-embed" ${isPending ? "hidden" : ""}>
      <div id="discussionJitsiHost" class="live-session-jitsi-host"></div>
    </div>
    <div class="live-session-controls">
      <div class="live-session-control-bar">
        <button type="button" class="btn primary" id="discussionJoinVideoBtn">${isPending ? "Join Video & Start" : "Join Video"}</button>
        <button type="button" class="btn ghost" id="discussionJoinAudioBtn">${isPending ? "Join Audio + Whisper" : "Audio + Whisper"}</button>
        ${moderator ? `<button type="button" class="btn ghost" id="discussionMuteAll">Mute All</button>` : ""}
        ${moderator ? `<button type="button" class="btn ghost" id="discussionScribeBtn">${room.summary?.scribeUsername ? "Scribe Assigned" : "I am Scribe"}</button>` : `<button type="button" class="btn ghost" id="discussionScribeBtn">${room.summary?.scribeUsername === String(user.username || "").trim().toLowerCase() ? "I am Scribe" : "Become Scribe"}</button>`}
        ${moderator ? `<button type="button" class="btn danger" id="discussionEndBtn">End Discussion</button>` : ""}
      </div>
    </div>
    <section class="panel live-session-whisper-card">
      <h5>Audio Version / AI Whisper</h5>
      <p class="muted">Use audio mode for low bandwidth. Upload a short audio note and NEPAS will transcribe it with AI Whisper when the server is available.</p>
      <form id="discussionWhisperForm" class="form-grid">
        <label class="full">Audio Note<input type="file" name="audio" accept="audio/*" /></label>
        <button type="submit" class="btn ghost">Transcribe with Whisper</button>
      </form>
      <textarea readonly placeholder="Your latest Whisper transcript will appear here.">${escapeHtml(latestWhisper?.transcript || "")}</textarea>
    </section>
    <section class="panel training-discussion-summary">
      <h5>Summary Submission</h5>
      <p class="muted">${room.summary?.scribeUsername ? `Scribe: ${escapeHtml((state.users || []).find((u) => String(u.username || "").trim().toLowerCase() === room.summary.scribeUsername)?.name || room.summary.scribeUsername)}` : "Assign a scribe before closing the discussion."}</p>
      <form id="discussionSummaryForm" class="form-grid">
        <label class="full">Two-Sentence Summary<textarea name="summary" rows="3" placeholder="Summarize the group conclusion in two sentences." ${room.summary?.scribeUsername && room.summary.scribeUsername !== String(user.username || "").trim().toLowerCase() ? "disabled" : ""}>${escapeHtml(summary?.text || "")}</textarea></label>
        <button type="submit" class="btn primary" ${room.summary?.scribeUsername && room.summary.scribeUsername !== String(user.username || "").trim().toLowerCase() ? "disabled" : ""}>Submit Summary</button>
      </form>
    </section>
  `;
  panel.querySelector("#discussionRoomClose")?.addEventListener("click", () => {
    activeDiscussionRoomId = "";
    if (discussionJitsiApi && typeof discussionJitsiApi.dispose === "function") {
      try { discussionJitsiApi.dispose(); } catch (_) {}
    }
    discussionJitsiApi = null;
    discussionJitsiRoomId = "";
    renderApp();
  });
  const joinDiscussionRoom = async (mode = "video") => {
    const allowed = await requestRealtimeMediaPermission(mode);
    if (!allowed) {
      notifyUserByUsername(user.username, mode === "video"
        ? "Camera or microphone access was blocked. Allow device access, then try Join Video again."
        : "Microphone access was blocked. Allow device access, then try Audio + Whisper again.");
      return;
    }
    const wasPending = String(room.status || "") === "pending";
    if (wasPending) {
      room.status = "live";
      room.startedAt = room.startedAt || nowISO();
      room.updatedAt = nowISO();
      discussionSubtabKey = "live";
    }
    activeDiscussionRoomId = room.id;
    upsertDiscussionAttendance(room.id, user, { status: "joined", joinTime: nowISO() });
    saveState();
    discussionJitsiMode = mode;
    if (wasPending) {
      renderApp();
      return;
    }
    ensureDiscussionEmbed(room, user, panel, mode === "audio");
  };
  panel.querySelector("#discussionJoinVideoBtn")?.addEventListener("click", () => { void joinDiscussionRoom("video"); });
  panel.querySelector("#discussionJoinAudioBtn")?.addEventListener("click", () => { void joinDiscussionRoom("audio"); });
  panel.querySelector("#discussionMuteAll")?.addEventListener("click", () => {
    if (discussionJitsiApi && typeof discussionJitsiApi.executeCommand === "function") {
      discussionJitsiApi.executeCommand("muteEveryone");
    }
    notifyUserByUsername(user.username, "Mute All was sent to the discussion room.");
  });
  panel.querySelector("#discussionScribeBtn")?.addEventListener("click", () => {
    room.summary = room.summary && typeof room.summary === "object" ? room.summary : {};
    room.summary.scribeUsername = String(user.username || "").trim().toLowerCase();
    room.summary.scribeName = String(user.name || "");
    room.updatedAt = nowISO();
    saveState();
    renderApp();
  });
  panel.querySelector("#discussionEndBtn")?.addEventListener("click", () => {
    room.status = "closed";
    room.endedAt = nowISO();
    room.updatedAt = nowISO();
    saveState();
    renderApp();
  });
  const summaryForm = panel.querySelector("#discussionSummaryForm");
  if (summaryForm instanceof HTMLFormElement) {
    summaryForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = String(new FormData(summaryForm).get("summary") || "").trim();
      if (!text) {
        return;
      }
      room.summary = room.summary && typeof room.summary === "object" ? room.summary : {};
      room.summary.text = text;
      room.summary.submittedByUsername = String(user.username || "").trim().toLowerCase();
      room.summary.submittedByName = String(user.name || "");
      room.summary.submittedAt = nowISO();
      room.summaryReview = {
        status: "Pending",
        trainerUsername: "susannah.leppanen",
        flaggedAt: nowISO()
      };
      room.updatedAt = nowISO();
      notifyUserByUsername("susannah.leppanen", `${user.name} submitted a discussion summary for ${room.title}.`, { kind: "discussion_summary", roomId: room.id });
      saveState();
      renderApp();
    });
  }
  const whisperForm = panel.querySelector("#discussionWhisperForm");
  if (whisperForm instanceof HTMLFormElement) {
    whisperForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const file = whisperForm.querySelector('input[name="audio"]')?.files?.[0];
      if (!(file instanceof File)) {
        notifyUserByUsername(user.username, "Choose an audio file first for Whisper transcription.");
        return;
      }
      const submitButton = whisperForm.querySelector('button[type="submit"]');
      if (submitButton instanceof HTMLButtonElement) {
        submitButton.disabled = true;
        submitButton.textContent = "Transcribing...";
      }
      try {
        await saveAudioWhisperEntry(room, user, file);
        notifyUserByUsername(user.username, "AI Whisper audio note submitted successfully.");
        renderDiscussionRoomPanel(user, panel);
      } finally {
        if (submitButton instanceof HTMLButtonElement) {
          submitButton.disabled = false;
          submitButton.textContent = "Transcribe with Whisper";
        }
      }
    });
  }
  if (!isPending) {
    ensureDiscussionEmbed(room, user, panel, discussionJitsiMode === "audio");
  }
}

function ensureDiscussionEmbed(room, user, panel, forceAudioOnly = false) {
  const host = panel?.querySelector("#discussionJitsiHost");
  const embed = panel?.querySelector(".live-session-embed");
  const weak = detectWeakConnection();
  const audioOnly = !!forceAudioOnly;
  if (!(host instanceof HTMLElement) || !(embed instanceof HTMLElement)) {
    return;
  }
  embed.hidden = false;
  if (discussionJitsiApi && discussionJitsiRoomId === room.id && discussionJitsiMode === (audioOnly ? "audio" : "video")) {
    return;
  }
  if (discussionJitsiApi && typeof discussionJitsiApi.dispose === "function") {
    try { discussionJitsiApi.dispose(); } catch (_) {}
    discussionJitsiApi = null;
  }
  host.innerHTML = "";
  const roomName = String(room.roomName || `nepas-discussion-${room.id}`).trim();
  const displayName = `${String(user?.name || "NEPAS Staff").trim()} | ${String(user?.username || "").trim()}`;
  const email = String(user?.email || "").trim();
  if (window.JitsiMeetExternalAPI) {
    discussionJitsiApi = new window.JitsiMeetExternalAPI("meet.jit.si", {
      roomName,
      parentNode: host,
      userInfo: { displayName, email },
      configOverwrite: {
        prejoinPage: { enabled: false },
        disableDeepLinking: true,
        startWithAudioMuted: false,
        startWithVideoMuted: audioOnly
      }
    });
    discussionJitsiRoomId = room.id;
    discussionJitsiMode = audioOnly ? "audio" : "video";
    if (typeof discussionJitsiApi.addEventListener === "function") {
      discussionJitsiApi.addEventListener("videoConferenceJoined", () => {
        upsertDiscussionAttendance(room.id, user, { status: "joined", joinTime: nowISO() });
        saveState();
        void primeJitsiMedia(discussionJitsiApi, audioOnly ? "audio" : "video", user.username);
      });
      discussionJitsiApi.addEventListener("videoConferenceLeft", () => {
        upsertDiscussionAttendance(room.id, user, { status: "left", leftAt: nowISO() });
        saveState();
      });
      discussionJitsiApi.addEventListener("cameraError", () => {
        notifyUserByUsername(user.username, "Camera access failed in the discussion room. Check browser permissions and try Join Video again.");
      });
      discussionJitsiApi.addEventListener("micError", () => {
        notifyUserByUsername(user.username, "Microphone access failed in the discussion room. Check browser permissions and try again.");
      });
    }
  } else {
    const frame = document.createElement("iframe");
    frame.title = "NEPAS discussion room";
    frame.allow = "camera *; microphone *; fullscreen *; display-capture *; autoplay *";
    frame.allowFullscreen = true;
    frame.src = buildDiscussionJitsiUrl(room, user, audioOnly);
    host.appendChild(frame);
    discussionJitsiMode = audioOnly ? "audio" : "video";
  }
}

function renderLiveSessionsOverview(user, sessions) {
  const monitorSection = document.getElementById("trainingSectionMonitor");
  if (!monitorSection) {
    return;
  }
  const filterCourse = getTrainingCourseById(trainingCourseLiveFilterId);
  const liveSessions = getVisibleLiveTrainingSessions(user, sessions)
    .filter((session) => !filterCourse || doesTextMatchCourse(`${session.title} ${session.notes || ""} ${session.description || ""}`, filterCourse))
    .slice()
    .sort((a, b) => String(a.startAt || "").localeCompare(String(b.startAt || "")));
  const liveNow = liveSessions.filter((session) => getLiveSessionPhase(session) === "live");
  const waiting = liveSessions.filter((session) => getLiveSessionPhase(session) === "waiting");
  let panel = document.getElementById("trainingLiveOverview");
  if (!panel) {
    panel = document.createElement("section");
    panel.id = "trainingLiveOverview";
    panel.className = "panel training-live-overview";
    monitorSection.prepend(panel);
  }
  if (!["live", "pending"].includes(liveSessionsSubtabKey)) {
    liveSessionsSubtabKey = "live";
  }

  function renderSessionCards(items, { emptyText, mode = "default" } = {}) {
    if (!items.length) {
      return `<p class="empty">${escapeHtml(emptyText || "No sessions available.")}</p>`;
    }
    return `
      <div class="training-live-overview-grid">
        ${items.map((session) => {
          const phase = getLiveSessionPhase(session);
          const delayed = isLiveSessionDelayMode(session);
          const primaryAction = phase === "completed" ? "View Summary" : phase === "live" ? "Join Live" : "Open Waiting Room";
          const iconState = phase === "completed"
            ? { join: "done", waiting: "done", summary: "active" }
            : phase === "live"
              ? { join: "active", waiting: "done", summary: "idle" }
              : { join: "idle", waiting: "active", summary: "idle" };
          return `
            <article class="training-live-card ${phase}">
              <div class="training-live-card-top">
                <span class="tag ${phase === "live" ? "danger" : phase === "completed" ? "info" : delayed ? "warning" : "warning"}">${escapeHtml(phase === "live" ? "Trainer Live" : phase === "completed" ? "Previous Session" : delayed ? "Delay Mode" : "Locked")}</span>
                ${mode === "previous" && session.recordingLink ? `<span class="training-live-recording-badge">Recording Available</span>` : ""}
              </div>
              <h5>${escapeHtml(session.title || "Live Session")}</h5>
              <p>${escapeHtml(buildLiveSessionMeta(session))}</p>
              <div class="training-live-status-icons" aria-label="Live session status flow">
                <span class="training-live-status-icon ${iconState.join}">
                  <span class="training-live-status-dot">â†—</span>
                  <span>Join</span>
                </span>
                <span class="training-live-status-icon ${iconState.waiting}">
                  <span class="training-live-status-dot">âŒ›</span>
                  <span>Waiting Room</span>
                </span>
                <span class="training-live-status-icon ${iconState.summary}">
                  <span class="training-live-status-dot">âœ“</span>
                  <span>Summary</span>
                </span>
              </div>
              <div class="training-live-card-meta">
                <span>${phase === "live" ? "Attendance tracking active" : delayed ? "Interactive waiting activities are running" : "Trainer controlled access"}</span>
              </div>
              <div class="training-live-card-actions">
                <button type="button" class="btn primary" data-open-live-session="${escapeAttr(session.id)}" data-room-mode="video">${phase === "live" ? "Join Video" : "Video Waiting Room"}</button>
                <button type="button" class="btn ghost" data-open-live-session="${escapeAttr(session.id)}" data-room-mode="audio">${phase === "live" ? "Join Audio + Whisper" : "Audio + Whisper"}</button>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `;
  }

  panel.innerHTML = `
    <div class="training-live-overview-head">
      <div>
        <h4>Live Sessions</h4>
        <p class="muted">Locked entry, waiting room, and live attendance management stay inside NEPAS.</p>
      </div>
    </div>
    <section class="panel training-room-mode-panel">
      <article class="training-room-mode-card">
        <h5>Video Mode</h5>
        <p>Join with full video when the connection is strong enough.</p>
      </article>
      <article class="training-room-mode-card">
        <h5>Audio + Whisper</h5>
        <p>Join in low-bandwidth audio mode and use AI Whisper for spoken notes.</p>
      </article>
    </section>
    ${filterCourse ? `<div class="training-filter-banner"><span class="tag info">Filtered for ${escapeHtml(filterCourse.title)}</span><button type="button" class="btn ghost" data-clear-live-filter>Show All</button></div>` : ""}
    <nav class="training-live-subtabs" aria-label="Live session subtabs">
      <button type="button" class="tab ${liveSessionsSubtabKey === "live" ? "active" : ""}" data-live-subtab="live">Live Session ${liveNow.length}</button>
      <button type="button" class="tab ${liveSessionsSubtabKey === "pending" ? "active" : ""}" data-live-subtab="pending">Pending ${waiting.length}</button>
    </nav>
    <section class="training-live-bucket" ${liveSessionsSubtabKey !== "live" ? "hidden" : ""}>
      <div class="training-live-bucket-head">
        <h5>Live Session</h5>
        <p class="muted">Only joins after trainer arrival. Staff identity is synced into the room automatically.</p>
      </div>
      ${renderSessionCards(liveNow, { emptyText: "No live session is active for your audience right now." })}
    </section>
    <section class="training-live-bucket" ${liveSessionsSubtabKey !== "pending" ? "hidden" : ""}>
      <div class="training-live-bucket-head">
        <h5>Pending</h5>
        <p class="muted">Before the session starts, staff stay in a NEPAS waiting room until the trainer unlocks the session.</p>
      </div>
      ${renderSessionCards(waiting, { emptyText: "No incoming live sessions are scheduled for your audience right now." })}
    </section>
  `;
  panel.querySelectorAll("[data-live-subtab]").forEach((button) => {
    button.addEventListener("click", () => {
      liveSessionsSubtabKey = String(button.getAttribute("data-live-subtab") || "live");
      renderApp();
    });
  });
  panel.querySelectorAll("[data-clear-live-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      trainingCourseLiveFilterId = "";
      renderApp();
    });
  });
  panel.querySelectorAll("[data-open-live-session]").forEach((button) => {
    button.addEventListener("click", () => {
      openLiveTrainingSessionPanel(String(button.getAttribute("data-open-live-session") || "").trim());
    });
  });
}

function renderLiveSessionFeedbackPrompt(user, sessions) {
  if (!trainingLiveFeedbackPanel || !trainingLiveFeedbackForm) {
    return;
  }
  const pendingSession = getCompletedLiveTrainingSessions(user, sessions).find((session) => {
    const username = String(user?.username || "").trim().toLowerCase();
    const attended = (session.participants || []).some((entry) => String(entry.username || "") === username);
    const alreadyAnswered = (session.feedbackResponses || []).some((entry) => String(entry.username || "") === username);
    return attended && !alreadyAnswered;
  });
  trainingLiveFeedbackPanel.hidden = !pendingSession;
  if (!pendingSession) {
    trainingLiveFeedbackForm.reset();
    return;
  }
  trainingLiveFeedbackForm.elements.sessionId.value = pendingSession.id;
}

function canApproveTrainingAssignments(user) {
  return isTrainer(user);
}

function canSubmitTrainingAssignments(user) {
  return hasAccessForUser(user, "training");
}

function renderTrainingMaterialsGallery(user, visibleMaterials, visibleUpdates) {
  const materialsSection = document.getElementById("trainingSectionMaterials");
  if (!materialsSection) {
    return;
  }
  const pdfItems = visibleMaterials.filter((item) => String(item.materialType || "pdf").trim().toLowerCase() !== "audio");
  const audioItems = visibleMaterials.filter((item) => String(item.materialType || "").trim().toLowerCase() === "audio");
  const videoItems = (state.trainingVideos || [])
    .filter((item) => item && typeof item === "object" && !item.deletedAt)
    .slice()
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  const materialTabs = [
    { key: "documents", label: "Document Materials", count: pdfItems.length },
    { key: "audio", label: "Audio Materials", count: audioItems.length },
    { key: "videos", label: "Video Materials", count: videoItems.length }
  ];
  if (!materialTabs.some((tab) => tab.key === trainingMaterialsTabKey)) {
    trainingMaterialsTabKey = "documents";
  }

  function renderResourceCards(items, type) {
    if (!items.length) {
      return `<p class="empty">No ${type} materials available right now.</p>`;
    }
    return `<div class="training-library-grid">${items.map((item) => {
      if (type === "pdf") {
        const action = item.fileData
          ? `<button type="button" class="btn primary" data-open-pdf-material="${escapeAttr(item.id)}">Open PDF</button>`
          : item.fileDataStripped
            ? `<span class="cloud-badge">File stored in cloud</span>`
            : `<span class="muted">File unavailable</span>`;
        return `
          <article class="training-thumb-card pdf">
            <div class="training-thumb-media"><span>PDF</span></div>
            <div class="training-thumb-body">
              <div class="training-thumb-top">
                <h5>${escapeHtml(item.title || "Learning Material")}</h5>
                <span class="training-chip">PDF</span>
              </div>
              <p>${escapeHtml(item.description || "Learning material for your selected audience.")}</p>
              <div class="training-thumb-meta">
                <span>${escapeHtml(getTrainingAudienceLabels(item.audienceKeys || item.audienceKey || item.audience))}</span>
                <span>${formatDateTime(item.ts)}</span>
              </div>
              <div class="training-thumb-actions">${action}</div>
            </div>
          </article>
        `;
      }
      if (type === "audio") {
        const action = item.fileData
          ? `<audio controls preload="none" src="${item.fileData}" data-audio-material="${escapeAttr(item.id)}"></audio>`
          : item.fileDataStripped
            ? `<span class="cloud-badge">File stored in cloud</span>`
            : `<span class="muted">Audio unavailable</span>`;
        return `
          <article class="training-thumb-card audio">
            <div class="training-thumb-media"><span>MP3</span></div>
            <div class="training-thumb-body">
              <div class="training-thumb-top">
                <h5>${escapeHtml(item.title || "Audio Material")}</h5>
                <span class="training-chip">Audio</span>
              </div>
              <p>${escapeHtml(item.description || "Audio learning resource for your selected audience.")}</p>
              <div class="training-thumb-meta">
                <span>${escapeHtml(getTrainingAudienceLabels(item.audienceKeys || item.audienceKey || item.audience))}</span>
                <span>${formatDateTime(item.ts)}</span>
              </div>
              <div class="training-thumb-actions">${action}</div>
            </div>
          </article>
        `;
      }
      return `
        <article class="training-thumb-card video">
          <div class="training-thumb-media"><span>VIDEO</span></div>
          <div class="training-thumb-body">
            <div class="training-thumb-top">
              <h5>${escapeHtml(item.title || "Training Video")}</h5>
              <div class="training-thumb-badges">
                <span class="training-chip">Video</span>
                ${item.sourceSessionId ? `<span class="training-live-recording-badge">Live Recording</span>` : ""}
              </div>
            </div>
            <p>${escapeHtml(item.notes || "Click to open the video player inside NEPAS.")}</p>
            <div class="training-thumb-meta">
              <span>${escapeHtml(item.by || "-")}</span>
              <span>${formatDateTime(item.createdAt)}</span>
            </div>
            <div class="training-thumb-actions">
              <button type="button" class="btn primary" data-action="open-library-video" data-video="${escapeAttr(item.id)}">Watch Video</button>
            </div>
          </div>
        </article>
      `;
    }).join("")}</div>`;
  }

  materialsSection.innerHTML = `
    <section class="training-library-shell">
      <div class="training-library-head">
        <div>
          <h4>Learning Materials Library</h4>
          <p class="muted">Browse NEPAS learning resources by format. Uploading is handled only from Admin Workspace.</p>
        </div>
      </div>
      <section class="training-library-group" ${trainingMaterialsTabKey !== "documents" ? "hidden" : ""}>
        <div class="training-library-group-head">
          <h5>PDF Materials</h5>
          <span class="tag info">${pdfItems.length}</span>
        </div>
        ${renderResourceCards(pdfItems, "pdf")}
      </section>
      <section class="training-library-group" ${trainingMaterialsTabKey !== "audio" ? "hidden" : ""}>
        <div class="training-library-group-head">
          <h5>Audio Materials</h5>
          <span class="tag info">${audioItems.length}</span>
        </div>
        ${renderResourceCards(audioItems, "audio")}
      </section>
      <section class="training-library-group" ${trainingMaterialsTabKey !== "videos" ? "hidden" : ""}>
        <div class="training-library-group-head">
          <h5>Training Videos</h5>
          <span class="tag info">${videoItems.length}</span>
        </div>
        ${renderResourceCards(videoItems, "video")}
      </section>
    </section>
  `;

  materialsSection.querySelectorAll("[data-open-pdf-material]").forEach((node) => {
    if (!(node instanceof HTMLButtonElement)) {
      return;
    }
    node.addEventListener("click", () => {
      const materialId = String(node.dataset.openPdfMaterial || "").trim();
      const item = (state.trainingMaterials || []).find((entry) => String(entry.id || "") === materialId);
      if (!item || !item.fileData) {
        return;
      }
      const current = getCurrentUser();
      const changed = markTrainingMaterialCompleted(materialId, current);
      if (changed) {
        saveState();
      }
      openTrainingPdfViewer(item);
    });
  });

  materialsSection.querySelectorAll("audio[data-audio-material]").forEach((node) => {
    if (!(node instanceof HTMLAudioElement) || node.dataset.boundCompletion === "1") {
      return;
    }
    node.dataset.boundCompletion = "1";
    node.addEventListener("ended", () => {
      const current = getCurrentUser();
      const materialId = String(node.dataset.audioMaterial || "").trim();
      const changed = markTrainingMaterialCompleted(materialId, current);
      if (changed) {
        saveState();
        renderApp();
      }
    });
  });

  materialsSection.querySelectorAll("[data-action='open-library-video']").forEach((button) => {
    button.addEventListener("click", async () => {
      const id = String(button.getAttribute("data-video") || "");
      const record = (state.trainingVideos || []).find((item) => String(item.id || "") === id);
      if (!record) {
        return;
      }
      await openTrainingVideoPlayer(record);
    });
  });

  if (activeTrainingPdfMaterialId && trainingMaterialsTabKey === "documents") {
    const activeItem = (state.trainingMaterials || []).find((entry) => String(entry.id || "") === activeTrainingPdfMaterialId);
    if (activeItem && activeItem.fileData) {
      openTrainingPdfViewer(activeItem);
    } else {
      activeTrainingPdfMaterialId = "";
      closeTrainingPdfViewer();
    }
  }
}

function renderTrainingAdminWorkspace(user) {
  const monitorSection = document.getElementById("trainingSectionMonitor");
  if (!monitorSection) {
    return;
  }
  const canPublish = canPublishTrainingUpdates(user);
  const canApprove = canApproveTrainingAssignments(user);
  let panel = document.getElementById("trainingAdminWorkspace");
  if (!canPublish && !canApprove) {
    if (panel) {
      panel.remove();
    }
    return;
  }
  if (!panel) {
    panel = document.createElement("section");
    panel.id = "trainingAdminWorkspace";
    panel.className = "training-admin-shell";
    monitorSection.append(panel);
  }

  const submissions = (state.trainingSubmissions || [])
    .filter((item) => item && typeof item === "object" && !item.deletedAt)
    .slice()
    .sort((a, b) => String(b.submittedAt || "").localeCompare(String(a.submittedAt || "")));
  const pendingAssignments = submissions.filter((item) => String(item.status || "").trim().toLowerCase() !== "approved");
  const approvedAssignments = submissions.filter((item) => String(item.status || "").trim().toLowerCase() === "approved");

  panel.hidden = trainingTabKey !== "admin";
  panel.innerHTML = `
    ${canPublish || canManageTrainingVideos(user) || isTrainer(user) ? `
      <div class="training-admin-form-grid">
        <section id="trainingAdminTrainerSlot" class="training-admin-slot"></section>
        <section id="trainingAdminPublishSlot" class="training-admin-slot"></section>
      </div>
    ` : ""}
    ${canApprove ? `
      <article class="panel training-admin-queue">
        <div class="training-admin-head">
          <div>
            <h4>Assignment Approval Queue</h4>
            <p class="muted">Prof Susannah reviews and approves uploaded assignments from this workspace.</p>
          </div>
          <span class="tag warning">${pendingAssignments.length} Pending</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Category</th>
                <th>Submitted By</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>File</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody id="trainingAdminApprovalTable"></tbody>
          </table>
        </div>
      </article>
      <article class="panel training-admin-note">
        <h4>Reviewed Assignments</h4>
        <p class="muted">${approvedAssignments.length} assignment${approvedAssignments.length === 1 ? "" : "s"} already approved and retained in the training record.</p>
      </article>
    ` : ``}
  `;

  const approvalTable = document.getElementById("trainingAdminApprovalTable");
  if (!approvalTable) {
    return;
  }
  approvalTable.innerHTML = submissions
    .map((item) => {
      const fileCell = item.fileData
        ? `<a href="${item.fileData}" download="${item.fileName || "training-file"}">Download</a>`
        : item.fileDataStripped
          ? `<span class="cloud-badge">File stored in cloud</span>`
          : "-";
      const actionCell = canApprove
        ? `${String(item.status || "").trim().toLowerCase() !== "approved" ? `<button class="btn ghost" type="button" data-action="approve-training-submission-admin" data-training-submission="${item.id}">Approve</button>` : `<span class="status approved">Approved</span>`} <button class="btn danger" type="button" data-action="delete-training-submission-admin" data-training-submission="${item.id}">Archive</button>`.trim()
        : "-";
      return `<tr>
        <td>${escapeHtml(item.id || "-")}</td>
        <td>${escapeHtml(item.title || "-")}</td>
        <td>${escapeHtml(item.category || "-")}</td>
        <td>${escapeHtml(item.submittedBy || "-")}</td>
        <td>${formatDateTime(item.submittedAt)}</td>
        <td>${escapeHtml(item.status || "Pending")}</td>
        <td>${fileCell}</td>
        <td>${actionCell}</td>
      </tr>`;
    })
    .join("") || `<tr><td colspan="8" class="empty">No assignment uploads are available for review.</td></tr>`;

  approvalTable.querySelectorAll("[data-action='approve-training-submission-admin']").forEach((button) => {
    button.addEventListener("click", () => {
      const record = state.trainingSubmissions.find((item) => item.id === button.getAttribute("data-training-submission"));
      const current = getCurrentUser();
      if (!record || !canApproveTrainingAssignments(current)) {
        return;
      }
      record.status = "Approved";
      record.approvedBy = current.name;
      record.approvedAt = nowISO();
      record.updatedAt = record.approvedAt;
      notifyUserByUsername(record.submittedByUsername, `Your training upload ${record.id} was approved by ${current.name}.`);
      addActivity("TRAINING", `Training upload approved: ${record.id}`, current.name);
      saveState();
      renderApp();
    });
  });

  approvalTable.querySelectorAll("[data-action='delete-training-submission-admin']").forEach((button) => {
    button.addEventListener("click", () => {
      const record = state.trainingSubmissions.find((item) => item.id === button.getAttribute("data-training-submission"));
      const current = getCurrentUser();
      if (!record || !canApproveTrainingAssignments(current)) {
        return;
      }
      record.deletedAt = nowISO();
      record.updatedAt = record.deletedAt;
      addActivity("TRAINING", `Training upload archived: ${record.id}`, current.name);
      saveState();
      renderApp();
    });
  });
}

function renderTraining() {
  const user = getCurrentUser();
  const trainingOnlyMode = isTrainingOnlyUser(user);
  const trainingHubMode = trainingOnlyMode || activeView === "training";
  const trainingShellRefs = ensureTrainingHubShell(user);
  if (String(window.location.hash || "").startsWith("#discussion-room=") && trainingTabKey !== "discussion") {
    trainingTabKey = "discussion";
  }
  populateTrainingAudienceSelects();
  const materialCountBefore = (state.trainingMaterials || []).length;
  state.trainingMaterials = removeExpiredMaterials(state.trainingMaterials || []);
  if (state.trainingMaterials.length !== materialCountBefore) {
    saveState();
  }
  state.trainingVideos = Array.isArray(state.trainingVideos) ? state.trainingVideos : [];
  const recordingsChanged = ensureLiveSessionRecordingsPublished();
  if (recordingsChanged) {
    saveState();
  }
  state.trainingSubmissions = Array.isArray(state.trainingSubmissions) ? state.trainingSubmissions : [];
  const visibleMaterials = (state.trainingMaterials || [])
    .filter((item) => canUserSeeTrainingAudience(user, item.audienceKeys || item.audienceKey || item.audience, item.byUsername || item.createdByUsername || ""))
    .slice()
    .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")));
  const visibleUpdates = (state.trainingUpdates || [])
    .filter((item) => canUserSeeTrainingAudience(user, item.audienceKeys || item.audienceKey || item.audience, item.byUsername || item.createdByUsername || ""))
    .slice()
    .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")));
  const sessions = state.trainings
    .slice()
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));

  const ongoing = sessions.filter((s) => s.status === "Ongoing").length;
  const upcoming = sessions.filter((s) => s.status === "Upcoming").length;
  const completed = sessions.filter((s) => s.status === "Completed").length;
  const trainingView = document.getElementById("view-training");
  if (trainingView) {
    trainingView.classList.toggle("training-shell-active", trainingHubMode);
    const heading = trainingView.querySelector("h3");
    const intro = trainingView.querySelector("p.muted");
    if (heading) {
      heading.textContent = trainingHubMode ? "Training Hub" : "Training Monitor";
      heading.hidden = trainingHubMode;
    }
    if (intro) {
      intro.textContent = trainingHubMode
        ? ""
        : "Track ongoing and upcoming trainings. Trainer and Super Admin can post updates and materials.";
      intro.hidden = trainingHubMode;
    }
  }

  const summary = document.getElementById("trainingSummary");
  if (summary) {
    summary.hidden = trainingHubMode;
    if (!trainingHubMode) {
      summary.className = "kpi-grid";
      summary.innerHTML = [
        ["Ongoing Trainings", ongoing],
        ["Upcoming Trainings", upcoming],
        ["Completed Trainings", completed],
        ["Learning Materials", visibleMaterials.length]
      ]
        .map(([label, num]) => `<div class="kpi"><p>${label}</p><p class="num">${num}</p></div>`)
        .join("");
    }
  }

  const tabMenu = document.getElementById("trainingTabMenu");
  if (tabMenu) {
    const trainingNavMeta = {
      overview: { shellLabel: "Dashboard", icon: "â–¦" },
      simulator: { shellLabel: "AI Patient", icon: "â—”" },
      micro: { shellLabel: "Micro-Learning", icon: "â—" },
      certificates: { shellLabel: "Certificates", icon: "â—«" },
      discussion: { shellLabel: "Discussion", icon: "â—Œ" },
      live: { shellLabel: "Live Sessions", icon: "â–£" },
      materials: { shellLabel: "Learning Materials", icon: "â—§" },
      assignments: { shellLabel: "Assignments", icon: "âœ‰" },
      admin: { shellLabel: "Admin Workspace", icon: "âš™" }
    };
    const tabs = [
      { key: "overview", label: "Overall Progress" },
      { key: "simulator", label: "AI Patient" },
      { key: "micro", label: "Micro-Learning" },
      { key: "certificates", label: "Certificates" },
      { key: "discussion", label: "Discussion" },
      { key: "live", label: "Live Sessions" },
      { key: "materials", label: "Learning Materials" },
      { key: "assignments", label: "Assignments" }
    ];
    if (canPublishTrainingUpdates(user) || canApproveTrainingAssignments(user)) {
      tabs.push({ key: "admin", label: "Admin Workspace" });
    }
    if (!tabs.some((t) => t.key === trainingTabKey)) {
      trainingTabKey = "overview";
    }
    const materialMenuItems = [
      { key: "documents", label: "Document Materials" },
      { key: "audio", label: "Audio Materials" },
      { key: "videos", label: "Video Materials" }
    ];
    const materialMenuItemsHtml = `
      <div class="training-sidebar-submenu">
        ${materialMenuItems.map((item) => `
          <button type="button" class="training-sidebar-subitem ${trainingTabKey === "materials" && trainingMaterialsTabKey === item.key ? "active" : ""}" data-training-material-tab="${item.key}">
            ${escapeHtml(item.label)}
          </button>
        `).join("")}
      </div>
    `;
    const tabHtml = tabs
      .map((t) => {
        if (trainingHubMode) {
          if (t.key !== "materials") {
            const meta = trainingNavMeta[t.key] || {};
            return `<button type="button" class="training-sidebar-item ${trainingTabKey === t.key ? "active" : ""}" data-training-tab="${t.key}"><span class="training-sidebar-icon">${escapeHtml(meta.icon || "â€¢")}</span><span>${escapeHtml(meta.shellLabel || t.label)}</span></button>`;
          }
          const meta = trainingNavMeta[t.key] || {};
          return `
            <div class="training-sidebar-group ${trainingTabKey === "materials" ? "active" : ""}">
              <button type="button" class="training-sidebar-item ${trainingTabKey === "materials" ? "active" : ""}" data-training-tab="materials" data-training-material-toggle aria-expanded="${trainingTabKey === "materials" ? "true" : "false"}">
                <span class="training-sidebar-icon">${escapeHtml(meta.icon || "â€¢")}</span>
                <span>${escapeHtml(meta.shellLabel || t.label)}</span>
              </button>
              ${materialMenuItemsHtml}
            </div>
          `;
        }
        if (t.key !== "materials") {
          return `<button type="button" class="tab ${trainingTabKey === t.key ? "active" : ""}" data-training-tab="${t.key}">${t.label}</button>`;
        }
        return `
          <div class="training-tab-dropdown">
            <button type="button" class="tab ${trainingTabKey === "materials" ? "active" : ""}" data-training-tab="materials" data-training-material-toggle aria-expanded="false">
              ${t.label}
            </button>
            <div class="training-tab-dropdown-menu" data-training-material-menu>
              ${materialMenuItems.map((item) => `
                <button type="button" class="training-tab-dropdown-item ${trainingMaterialsTabKey === item.key ? "active" : ""}" data-training-material-tab="${item.key}">
                  ${escapeHtml(item.label)}
                </button>
              `).join("")}
            </div>
          </div>
        `;
      })
      .join("");
    tabMenu.innerHTML = trainingHubMode ? "" : tabHtml;
    if (trainingHubMode && trainingShellRefs.sidebarNav instanceof HTMLElement) {
      const activeCourse = getTrainingCourseById(activeTrainingCourseId);
      if (activeCourse) {
        const courseNavItems = [
          { key: "dashboard", label: "Dashboard", icon: "&#9638;" },
          { key: "overview", label: "Courses", icon: "&#128193;" },
          { key: "modules", label: "Modules", icon: "&#128221;" },
          { key: "discussion", label: "Discussion", icon: "&#128172;" },
          { key: "resources", label: "Resources", icon: "&#10133;" },
          { key: "faq", label: "FAQ", icon: "&#9776;" }
        ];
        trainingShellRefs.sidebarNav.innerHTML = `
          <div class="training-course-shell-nav">
            ${courseNavItems.map((item) => {
              const isActive = item.key === "dashboard"
                ? false
                : activeTrainingCourseSection === item.key || (item.key === "overview" && !activeTrainingCourseSection);
              return `<button
                type="button"
                class="training-sidebar-item ${isActive ? "active" : ""}"
                ${item.key === "dashboard" ? `data-training-course-dashboard="1"` : `data-training-course-section="${escapeAttr(item.key)}"`}
              >
                <span class="training-sidebar-icon">${item.icon}</span>
                <span>${escapeHtml(item.label)}</span>
              </button>`;
            }).join("")}
          </div>
        `;
      } else {
        const settingsButton = hasAccess("settings")
          ? `<button type="button" class="training-sidebar-item training-sidebar-settings" data-training-go-view="settings"><span class="training-sidebar-icon">&#9881;</span><span>Settings</span><span class="training-sidebar-chevron">&rsaquo;</span></button>`
          : "";
        trainingShellRefs.sidebarNav.innerHTML = `${tabHtml}${settingsButton}`;
      }
    }
    tabMenu.querySelectorAll("[data-training-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.hasAttribute("data-training-material-toggle")) {
          if (trainingHubMode) {
            trainingTabKey = "materials";
            renderApp();
          }
          return;
        }
        trainingTabKey = String(btn.getAttribute("data-training-tab") || "overview");
        if (trainingTabKey !== "materials") {
          trainingMaterialsTabKey = "documents";
        }
        if (trainingTabKey !== "live") {
          liveSessionsSubtabKey = "live";
        }
        if (trainingTabKey !== "discussion") {
          discussionSubtabKey = "live";
        }
        closeTrainingPdfViewer();
        closeTrainingVideoPlayer();
        renderApp();
      });
    });
    const navScope = trainingHubMode && trainingShellRefs.sidebarNav instanceof HTMLElement ? trainingShellRefs.sidebarNav : tabMenu;
    navScope.querySelectorAll("[data-training-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.hasAttribute("data-training-material-toggle")) {
          if (trainingHubMode) {
            trainingTabKey = "materials";
            renderApp();
          }
          return;
        }
        trainingTabKey = String(btn.getAttribute("data-training-tab") || "overview");
        if (trainingTabKey !== "materials") {
          trainingMaterialsTabKey = "documents";
        }
        if (trainingTabKey !== "live") {
          liveSessionsSubtabKey = "live";
        }
        if (trainingTabKey !== "discussion") {
          discussionSubtabKey = "live";
        }
        closeTrainingPdfViewer();
        closeTrainingVideoPlayer();
        renderApp();
      });
    });
    navScope.querySelectorAll("[data-training-material-tab]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        trainingTabKey = "materials";
        trainingMaterialsTabKey = String(button.getAttribute("data-training-material-tab") || "documents");
        closeTrainingPdfViewer();
        closeTrainingVideoPlayer();
        renderApp();
      });
    });
    if (trainingHubMode && trainingShellRefs.sidebarNav instanceof HTMLElement) {
      trainingShellRefs.sidebarNav.querySelectorAll("[data-training-course-dashboard]").forEach((button) => {
        button.addEventListener("click", () => {
          activeTrainingCourseId = "";
          activeTrainingCourseSection = "overview";
          trainingTabKey = "overview";
          renderApp();
        });
      });
      trainingShellRefs.sidebarNav.querySelectorAll("[data-training-course-section]").forEach((button) => {
        button.addEventListener("click", () => {
          activeTrainingCourseSection = String(button.getAttribute("data-training-course-section") || "overview");
          renderApp();
        });
      });
    }
    navScope.querySelectorAll("[data-training-go-view]").forEach((button) => {
      button.addEventListener("click", () => {
        activeView = String(button.getAttribute("data-training-go-view") || "training");
        renderApp();
      });
    });
  }

  const monitorSection = document.getElementById("trainingSectionMonitor");
  const uploadsSection = document.getElementById("trainingSectionUploads");
  const materialsSection = document.getElementById("trainingSectionMaterials");
  const videosSection = document.getElementById("trainingSectionVideos");
  const updatesSection = document.getElementById("trainingSectionUpdates");
  if (monitorSection) monitorSection.hidden = !["overview", "live", "admin", "simulator", "micro", "certificates", "discussion"].includes(trainingTabKey);
  if (uploadsSection) uploadsSection.hidden = trainingTabKey !== "assignments";
  if (materialsSection) materialsSection.hidden = trainingTabKey !== "materials";
  if (videosSection) videosSection.hidden = true;
  if (updatesSection) updatesSection.hidden = true;
  const monitorTableWrap = monitorSection ? monitorSection.querySelector(".table-wrap") : null;
  if (monitorTableWrap instanceof HTMLElement) {
    monitorTableWrap.hidden = trainingHubMode || trainingTabKey !== "overview";
  }
  const trainingOnlyHubPanel = document.getElementById("trainingOnlyHubPanel");
  if ((!trainingHubMode || trainingTabKey !== "overview") && trainingOnlyHubPanel) {
    trainingOnlyHubPanel.remove();
  }
  const liveOverviewPanel = document.getElementById("trainingLiveOverview");
  if (liveOverviewPanel) {
    liveOverviewPanel.hidden = trainingTabKey !== "live";
  }
  const trainingSimulatorPanel = document.getElementById("trainingSimulatorPanel");
  if (trainingSimulatorPanel) {
    trainingSimulatorPanel.hidden = trainingTabKey !== "simulator";
  }
  const trainingMicroLearningPanel = document.getElementById("trainingMicroLearningPanel");
  if (trainingMicroLearningPanel) {
    trainingMicroLearningPanel.hidden = trainingTabKey !== "micro";
  }
  const trainingCertificatesPanel = document.getElementById("trainingCertificatesPanel");
  if (trainingCertificatesPanel) {
    trainingCertificatesPanel.hidden = trainingTabKey !== "certificates";
  }
  const trainingDiscussionPanel = document.getElementById("trainingDiscussionPanel");
  if (trainingDiscussionPanel) {
    trainingDiscussionPanel.hidden = trainingTabKey !== "discussion";
  }
  if (trainingTabKey !== "materials") {
    closeTrainingPdfViewer();
  }
  if (!["overview", "live"].includes(trainingTabKey)) {
    closeLiveTrainingSessionPanel();
    if (trainingLiveFeedbackPanel) {
      trainingLiveFeedbackPanel.hidden = true;
    }
  }

  const table = document.getElementById("trainingTable");
  if (table && !trainingHubMode) {
    table.innerHTML = sessions
      .map(
        (s) => `<tr>
          <td>${s.title}</td>
          <td><span class="tag ${String(s.status).toLowerCase()}">${s.status}</span></td>
          <td>${s.date || "-"}</td>
          <td>${s.location || "-"}</td>
          <td>${s.audience || "-"}</td>
          <td>${s.trainer || "-"}</td>
        </tr>`
      )
      .join("") || `<tr><td colspan="6" class="empty">No training sessions scheduled.</td></tr>`;
  }
  if (trainingHubMode && trainingTabKey === "overview") {
    renderTrainingOnlyHub(user, visibleMaterials, visibleUpdates, sessions);
  }
  renderTrainingSimulator(user);
  renderMicroLearning(user);
  renderTrainingCertificates(user);
  renderDiscussionPanel(user);
  if (trainingTabKey === "live") {
    renderLiveSessionsOverview(user, sessions);
    renderLiveSessionFeedbackPrompt(user, sessions);
  }

  const trainerTools = document.getElementById("trainerTools");
  if (trainerTools) {
    trainerTools.hidden = trainingOnlyMode || trainingTabKey !== "admin" || !isTrainer(user);
  }
  const adminTrainerSlot = document.getElementById("trainingAdminTrainerSlot");
  if (adminTrainerSlot && trainerTools) {
    adminTrainerSlot.appendChild(trainerTools);
  }

  const adminTools = document.getElementById("adminTools");
  if (adminTools) {
    adminTools.hidden = trainingOnlyMode || trainingTabKey !== "admin" || !canPublishTrainingUpdates(user);
  }
  renderTrainingAdminWorkspace(user);
  const adminPublishSlot = document.getElementById("trainingAdminPublishSlot");
  if (adminPublishSlot && adminTools) {
    adminPublishSlot.appendChild(adminTools);
  }

  const trainingVideoTools = document.getElementById("trainingVideoTools");
  if (trainingVideoTools) {
    trainingVideoTools.hidden = trainingTabKey !== "admin" || !canManageTrainingVideos(user);
  }

  const trainingVideoTable = document.getElementById("trainingVideoTable");
  if (trainingVideoTable) {
    const videos = (state.trainingVideos || [])
      .filter((v) => v && typeof v === "object" && !v.deletedAt)
      .slice()
      .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
    trainingVideoTable.innerHTML = videos
      .map((v) => {
        const canDelete = canManageTrainingVideos(user);
        const playBtn = `<button type="button" class="btn ghost" data-action="play-training-video" data-video="${escapeAttr(v.id)}">Watch Video</button>`;
        const delBtn = canDelete ? ` <button type="button" class="btn danger" data-action="delete-training-video" data-video="${escapeAttr(v.id)}">Delete</button>` : "";
        return `<tr>
          <td>${escapeHtml(v.title || "Training Video")}</td>
          <td>${formatDateTime(v.createdAt)}</td>
          <td>${escapeHtml(v.by || "-")}</td>
          <td>${playBtn}${delBtn}</td>
        </tr>`;
      })
      .join("") || `<tr><td colspan="4" class="empty">No training videos published yet.</td></tr>`;

    trainingVideoTable.querySelectorAll("[data-action='play-training-video']").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (trainingTabKey !== "materials") {
          return;
        }
        const id = String(btn.getAttribute("data-video") || "");
        const record = (state.trainingVideos || []).find((x) => String(x.id || "") === id);
        if (!record) {
          return;
        }
        await openTrainingVideoPlayer(record);
      });
    });

    trainingVideoTable.querySelectorAll("[data-action='delete-training-video']").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!canManageTrainingVideos(getCurrentUser())) {
          return;
        }
        const id = String(btn.getAttribute("data-video") || "");
        const record = (state.trainingVideos || []).find((x) => String(x.id || "") === id);
        if (!record) {
          return;
        }
        record.deletedAt = nowISO();
        record.deletedBy = getCurrentUser().name;
        addActivity("TRAINING", `Training video deleted: ${record.id}`, getCurrentUser().name);
        saveState();
        renderApp();
      });
    });
  }

  bindTrainingVideoPlayer();
  bindTrainingPdfViewer();

  const submissionTools = document.getElementById("trainingSubmissionTools");
  if (submissionTools) {
    submissionTools.hidden = trainingTabKey !== "assignments" || !canSubmitTrainingAssignments(user);
  }

  const trainingSubmissionTable = document.getElementById("trainingSubmissionTable");
  if (trainingSubmissionTable) {
    const queue = state.trainingSubmissions
      .filter((item) => !item.deletedAt)
      .filter((item) => String(item.category || "").trim() === "Training Assignment")
      .filter((item) => String(item.submittedByUsername || "").trim().toLowerCase() === String(user.username || "").trim().toLowerCase())
      .slice()
      .sort((a, b) => String(b.submittedAt || "").localeCompare(String(a.submittedAt || "")));
    trainingSubmissionTable.innerHTML = queue
      .map((item) => {
        const normalizedStatus = String(item.status || "").trim().toLowerCase();
        const actionCell = normalizedStatus !== "approved"
          ? `<button class="btn ghost" type="button" data-action="resend-training-assignment" data-training-submission="${escapeAttr(item.id)}">Resend for Approval</button>`
          : `<span class="muted">Approved</span>`;
        return `<tr>
          <td>${item.id}</td>
          <td>${item.title}</td>
          <td>${item.status}</td>
          <td>${formatDateTime(item.submittedAt)}</td>
          <td>${actionCell || "-"}</td>
        </tr>`;
      })
      .join("") || `<tr><td colspan="5" class="empty">No training assignments are assigned to you right now.</td></tr>`;

    trainingSubmissionTable.querySelectorAll("[data-action='resend-training-assignment']").forEach((button) => {
      button.addEventListener("click", () => {
        const record = state.trainingSubmissions.find((item) => item.id === button.getAttribute("data-training-submission"));
        if (!record) {
          return;
        }
        const current = getCurrentUser();
        const ownerMatch = String(record.submittedByUsername || "").trim().toLowerCase() === String(current?.username || "").trim().toLowerCase();
        if (!ownerMatch) {
          return;
        }
        record.status = "Pending";
        record.updatedAt = nowISO();
        record.approvedBy = "";
        record.approvedAt = "";
        notifyUserByUsername(current.username, `Assignment ${record.id} was resent for approval successfully.`);
        notifyUserByUsername("susannah.leppanen", `${current.name} resent assignment ${record.id} for approval.`);
        addActivity("TRAINING", `Assignment resent for approval: ${record.id}`, current.name);
        saveState();
        renderApp();
      });
    });

  }

  const materialTable = document.getElementById("materialTable");
  if (trainingTabKey === "materials") {
    renderTrainingMaterialsGallery(user, visibleMaterials, visibleUpdates);
  } else if (materialTable) {
    materialTable.innerHTML = visibleMaterials
      .map(
        (m) => `<tr>
          <td>${formatDateTime(m.ts)}</td>
          <td>${m.title}</td>
          <td>${m.materialType === "audio" ? "Audio (MP3)" : "PDF"}</td>
          <td>${escapeHtml(getTrainingAudienceLabels(m.audienceKeys || m.audienceKey || m.audience))}</td>
          <td>${m.materialType === "audio"
            ? m.fileData
              ? `<audio controls preload="none" src="${m.fileData}" data-audio-material="${escapeAttr(m.id)}"></audio>`
              : m.fileDataStripped
                ? `<span class="cloud-badge">File stored in cloud</span>`
                : "-"
            : m.fileData
              ? `<button type="button" class="btn ghost" data-open-pdf-material="${escapeAttr(m.id)}">Open PDF</button>`
              : m.fileDataStripped
                ? `<span class="cloud-badge">File stored in cloud</span>`
                : "-"}</td>
          <td>${formatDateTime(m.expiresAt)}</td>
          <td>${m.by}</td>
        </tr>`
      )
          .join("") || `<tr><td colspan="7" class="empty">No active learning materials for your audience.</td></tr>`;

    materialTable.querySelectorAll("audio[data-audio-material]").forEach((node) => {
      if (!(node instanceof HTMLAudioElement)) {
        return;
      }
      if (node.dataset.boundCompletion === "1") {
        return;
      }
      node.dataset.boundCompletion = "1";
      node.addEventListener("ended", () => {
        const current = getCurrentUser();
        const materialId = String(node.dataset.audioMaterial || "").trim();
        const changed = markTrainingMaterialCompleted(materialId, current);
        if (changed) {
          saveState();
          renderApp();
        }
      });
    });
    materialTable.querySelectorAll("[data-open-pdf-material]").forEach((node) => {
      if (!(node instanceof HTMLButtonElement)) {
        return;
      }
      node.addEventListener("click", () => {
        const current = getCurrentUser();
        const materialId = String(node.dataset.openPdfMaterial || "").trim();
        const item = (state.trainingMaterials || []).find((entry) => String(entry.id || "") === materialId);
        if (!item || !item.fileData) {
          return;
        }
        const changed = markTrainingMaterialCompleted(materialId, current);
        if (changed) {
          saveState();
        }
        openTrainingPdfViewer(item);
      });
    });
  }

  const updatesBox = document.getElementById("trainingUpdates");
  if (updatesBox) {
    updatesBox.innerHTML = visibleUpdates
      .map(
        (u) => `<article class="update-item">
          <p>${u.message}</p>
          <small>${formatDateTime(u.ts)} | ${u.by} | ${escapeHtml(getTrainingAudienceLabels(u.audienceKeys || u.audienceKey || u.audience))}</small>
        </article>`
      )
      .join("") || `<p class="empty">No training updates for your audience yet.</p>`;
  }

  const requestedLiveSessionId = getRequestedLiveSessionId();
  const liveSessionToOpen = requestedLiveSessionId || activeLiveTrainingSessionId;
  if (["overview", "live"].includes(trainingTabKey) && liveSessionToOpen) {
    const visibleLive = getVisibleLiveTrainingSessions(user, sessions);
    const target = visibleLive.find((item) => String(item.id || "") === String(liveSessionToOpen || ""));
    if (target) {
      openLiveTrainingSessionPanel(target.id);
      clearRequestedLiveSessionId();
    }
  }
}

function handleTrainingVideoPublish(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!canManageTrainingVideos(user)) {
    return;
  }
  const form = trainingVideoForm;
  if (!form) {
    return;
  }
  const submitBtn = form.querySelector('button[type="submit"]');
  const finalizeRecord = (record) => {
    state.trainingVideos = Array.isArray(state.trainingVideos) ? state.trainingVideos : [];
    state.trainingVideos.push(record);
    addActivity("TRAINING", `Training video published: ${record.id}`, user.name);
    notifyUserByUsername(user.username, `Your training video "${record.title}" was published successfully.`);
    form.reset();
    saveState();
    alert("Training video published successfully.");
    renderApp();
  };
  (async () => {
    const formData = new FormData(form);
    const title = String(formData.get("title") || "").trim();
    const videoId = String(formData.get("videoId") || "").trim();
    if (!title || !videoId) {
      alert("Enter the video title and Bunny video ID.");
      return;
    }
    if (submitBtn instanceof HTMLButtonElement) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Publishing...";
    }
    try {
      finalizeRecord({
        id: `VID-${String(Date.now()).slice(-6)}`,
        title,
        videoId,
        videoLink: "",
        externalUrl: "",
        createdAt: nowISO(),
        by: user.name,
        byUsername: user.username,
        deletedAt: ""
      });
    } catch (error) {
      alert(String(error?.message || error || "Video upload failed."));
    } finally {
      if (submitBtn instanceof HTMLButtonElement) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Publish Video Material";
      }
    }
  })();
}

function extractBunnyVideoId(input) {
  const value = String(input || "").trim();
  if (!value) {
    return "";
  }
  if (!/[/:?=&]/.test(value)) {
    return value;
  }
  try {
    const url = new URL(value);
    const directId = String(url.searchParams.get("videoId") || url.searchParams.get("id") || "").trim();
    if (directId) {
      return directId;
    }
    const parts = url.pathname.split("/").filter(Boolean);
    for (let index = parts.length - 1; index >= 0; index -= 1) {
      const part = String(parts[index] || "").trim();
      if (!part) {
        continue;
      }
      if (/^[a-z0-9-]{8,}$/i.test(part)) {
        return part;
      }
    }
  } catch (_) {
    return "";
  }
  return "";
}

function resolveBunnyVideoUrl(input) {
  const value = String(input || "").trim();
  if (!value) {
    return "";
  }
  if (/^https?:\/\//i.test(value)) {
    return value;
  }
  const cfg = window.NEPAS_BUNNY_STREAM || {};
  const host = String(cfg.pullZoneHost || cfg.cdnHost || "").trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  if (!host) {
    return value;
  }
  const path = value.replace(/^\/+/, "");
  return `https://${host}/${path}`;
}

async function uploadVideoFileToBunny(file, title) {
  if (!(file instanceof File)) {
    throw new Error("Choose a video file first.");
  }
  if (isStaticDemoMode()) {
    throw new Error("Direct video upload requires the production server. For GitHub demo, publish using the Bunny video link or file path.");
  }
  const dataUrl = await readFileAsDataUrl(file);
  const safeName = String(file.name || title || "training-video")
    .trim()
    .replace(/[^\w.\-]+/g, "-")
    .replace(/-+/g, "-");
  const response = await fetch("/api/bunny/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: safeName,
      mimeType: String(file.type || "video/mp4"),
      dataUrl,
      targetPath: `training-videos/${Date.now()}-${safeName}`
    })
  });
  let payload = {};
  try {
    payload = await response.json();
  } catch (_) {
    payload = {};
  }
  if (!response.ok || !payload?.ok) {
    throw new Error(String(payload?.error || "Bunny upload failed."));
  }
  return payload;
}

function isDirectVideoUrl(url) {
  const value = String(url || "").trim().toLowerCase();
  return /\.(mp4|webm|ogg|ogv|mov|m4v)(\?.*)?$/.test(value);
}

function renderAgentDraftPanel(viewKey, cases, type) {
  const host = document.getElementById(`view-${viewKey}`);
  if (!host) {
    return;
  }
  host.querySelectorAll(".agent-draft-panel").forEach((node) => node.remove());
  const relevant = (cases || []).filter((item) => type === "referral" ? String(item.agentDraftReferral || "").trim() : String(item.agentDraftFollowup || "").trim());
  if (relevant.length === 0) {
    return;
  }
  const panel = document.createElement("section");
  panel.className = "panel agent-draft-panel";
  panel.innerHTML = `
    <h4>${type === "referral" ? "Agent Draft Referral Letters" : "Agent Draft Follow-Up Plans"}</h4>
    <p class="muted">Drafts are prepared by the agent and wait here for clinician approval before they are sent into the workflow.</p>
    <div class="draft-stack">
      ${relevant.slice(0, 8).map((item) => `
        <article class="draft-card">
          <div class="draft-head">
            <strong>${escapeHtml(item.caseId)}</strong>
            <button class="btn primary" type="button" data-draft-action="${type}" data-case="${escapeAttr(item.caseId)}">Approve &amp; Send</button>
          </div>
          <pre>${escapeHtml(type === "referral" ? item.agentDraftReferral : item.agentDraftFollowup)}</pre>
        </article>
      `).join("")}
    </div>
  `;
  host.prepend(panel);
  panel.querySelectorAll("[data-draft-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const caseId = String(button.getAttribute("data-case") || "").trim();
      const action = String(button.getAttribute("data-draft-action") || "").trim();
      const c = findCase(caseId);
      const user = getCurrentUser();
      if (!c || !user) {
        return;
      }
      if (action === "referral" && c.agentDraftReferral) {
        c.stage = "escalation";
        c.escalationStatus = "External Referral";
        c.reviewer = assignReferralOfficer(c, c.probableCondition);
        c.referralFacility = resolveReferralFacility(c, c.county, c.severity, c.probableCondition);
        ensureReferralToken(c, user.name);
        c.escortStatus = "Pending Escort";
        c.agentDraftReferralApprovedAt = nowISO();
        pushReferralTimeline(c, "External Referral", user.name);
        addActivity(c.caseId, "Agent referral draft approved and sent", user.name);
      }
      if (action === "followup" && c.agentDraftFollowup) {
        c.stage = "followup";
        c.agentDraftFollowupApprovedAt = nowISO();
        if (!Array.isArray(c.followups)) {
          c.followups = [];
        }
        c.followups.push({
          outcome: "Agent follow-up plan approved",
          notes: c.agentDraftFollowup,
          by: user.name,
          ts: nowISO()
        });
        addActivity(c.caseId, "Agent follow-up draft approved and sent", user.name);
      }
      c.updatedAt = nowISO();
      saveState();
      renderApp();
    });
  });
}

function bindLiveTrainingSessionPanel() {
  if (!trainingLiveSessionClose) {
    return;
  }
  if (trainingLiveSessionClose.dataset.bound === "1") {
    return;
  }
  trainingLiveSessionClose.dataset.bound = "1";
  trainingLiveSessionClose.addEventListener("click", () => closeLiveTrainingSessionPanel());
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeLiveTrainingSessionPanel();
    }
  });
}

function closeLiveTrainingSessionPanel() {
  activeLiveTrainingSessionId = "";
  clearRequestedLiveSessionId();
  if (liveAttendanceTimer) {
    clearInterval(liveAttendanceTimer);
    liveAttendanceTimer = null;
  }
  if (liveJitsiApi && typeof liveJitsiApi.dispose === "function") {
    try {
      liveJitsiApi.dispose();
    } catch (_) {
      // Ignore cleanup failure.
    }
  }
  liveJitsiApi = null;
  liveJitsiSessionId = "";
  if (trainingLiveJitsiHost) {
    trainingLiveJitsiHost.innerHTML = "";
  }
  if (trainingLiveSessionPanel) {
    trainingLiveSessionPanel.hidden = true;
  }
}

function renderLiveSessionFlags(session) {
  if (!trainingLiveSessionFlags) {
    return;
  }
  const flags = Array.isArray(session?.flaggedQuestions) ? session.flaggedQuestions.slice(-6).reverse() : [];
  trainingLiveSessionFlags.hidden = flags.length === 0;
  trainingLiveSessionFlags.innerHTML = flags.length
    ? `
      <h5>Agent Flagged Technical Questions</h5>
      <div class="training-live-flag-list">
        ${flags.map((item) => `
          <article class="training-live-flag-item">
            <strong>${escapeHtml(item.by || "Participant")}</strong>
            <p>${escapeHtml(item.text || "")}</p>
            <small>${formatDateTime(item.ts)}</small>
          </article>
        `).join("")}
      </div>
    `
    : "";
}

function renderLiveSessionControls(session, user) {
  if (!trainingLiveSessionControls) {
    return;
  }
  const phase = getLiveSessionPhase(session);
  const moderator = isLiveSessionModerator(user, session);
  const attended = (session.participants || []).find((entry) => String(entry.username || "") === String(user?.username || "").trim().toLowerCase());
  const latestWhisper = getLatestWhisperEntry(session.whisperNotes, user);
  trainingLiveSessionControls.innerHTML = `
    <div class="live-session-control-bar">
      ${moderator && phase === "waiting" ? `<button type="button" class="btn primary" data-live-control="start">Trainer Arrived / Open Room</button>` : ""}
      ${moderator && phase === "waiting" ? `<button type="button" class="btn ghost" data-live-control="${isLiveSessionDelayMode(session) ? "stop-delay" : "start-delay"}">${isLiveSessionDelayMode(session) ? "Stop Delay Mode" : "Start Delay Mode"}</button>` : ""}
      ${moderator && phase === "waiting" && isLiveSessionDelayMode(session) ? `<button type="button" class="btn ghost" data-live-control="next-delay">Send Next Activity Now</button>` : ""}
      ${phase !== "completed" ? `<button type="button" class="btn primary" data-live-control="join-video">${phase === "live" ? "Join Video" : "Video Waiting Room"}</button>` : ""}
      ${phase !== "completed" ? `<button type="button" class="btn ghost" data-live-control="join-audio">${phase === "live" ? "Join Audio + Whisper" : "Audio + Whisper"}</button>` : ""}
      ${moderator && phase === "live" ? `<button type="button" class="btn ghost" data-live-control="mute">Mute All</button>` : ""}
      ${moderator && phase === "live" ? `<button type="button" class="btn danger" data-live-control="end">End Session</button>` : ""}
      ${phase !== "completed" ? `<button type="button" class="btn ghost" data-live-control="flag">Flag Technical Question</button>` : ""}
      ${session.recordingLink ? `<a class="btn ghost" href="${escapeAttr(session.recordingLink)}" target="_blank" rel="noopener">Open Summary / Recording</a>` : ""}
    </div>
    <div class="live-session-attendance-meta">
      <span><strong>${(session.participants || []).length}</strong> participants tracked</span>
      <span>${attended ? `Your last attendance ping: ${formatDateTime(attended.lastSeenAt || attended.joinedAt)}` : "Attendance starts when you open the room."}</span>
    </div>
    <section class="panel live-session-whisper-card" ${phase === "completed" ? "hidden" : ""}>
      <h5>Audio Version / AI Whisper</h5>
      <p class="muted">If bandwidth is weak, use audio mode and upload a voice note for AI Whisper transcription.</p>
      <form id="liveWhisperForm" class="form-grid">
        <label class="full">Audio Note<input type="file" name="audio" accept="audio/*" /></label>
        <button type="submit" class="btn ghost">Transcribe with Whisper</button>
      </form>
      <textarea readonly placeholder="Your latest Whisper transcript will appear here.">${escapeHtml(latestWhisper?.transcript || "")}</textarea>
    </section>
  `;
  trainingLiveSessionControls.querySelectorAll("[data-live-control]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = String(button.getAttribute("data-live-control") || "");
      if (action === "start") {
        startLiveTrainingSession(session.id);
        return;
      }
      if (action === "mute") {
        if (liveJitsiApi && typeof liveJitsiApi.executeCommand === "function") {
          liveJitsiApi.executeCommand("muteEveryone");
          notifyUserByUsername(user.username, "Mute All was sent to the live session.");
        }
        return;
      }
      if (action === "join-video") {
        requestRealtimeMediaPermission("video").then((allowed) => {
          if (!allowed) {
            notifyUserByUsername(user.username, "Camera or microphone access was blocked. Allow device access, then try Join Video again.");
            return;
          }
          liveJitsiMode = "video";
          ensureLiveTrainingEmbed(session, user, "video");
        });
        return;
      }
      if (action === "join-audio") {
        requestRealtimeMediaPermission("audio").then((allowed) => {
          if (!allowed) {
            notifyUserByUsername(user.username, "Microphone access was blocked. Allow device access, then try Audio + Whisper again.");
            return;
          }
          liveJitsiMode = "audio";
          ensureLiveTrainingEmbed(session, user, "audio");
        });
        return;
      }
      if (action === "start-delay") {
        setLiveSessionDelayMode(session.id, true);
        return;
      }
      if (action === "stop-delay") {
        setLiveSessionDelayMode(session.id, false);
        return;
      }
      if (action === "next-delay") {
        processLiveSessionDelayMode(session, user, Date.now(), true).then((changed) => {
          if (changed) {
            saveState();
            openLiveTrainingSessionPanel(session.id);
            renderApp();
          }
        });
        return;
      }
      if (action === "end") {
        endLiveTrainingSession(session.id);
        return;
      }
      if (action === "flag") {
        const text = window.prompt("Enter the technical question or issue for the trainer/PI to track live.");
        const flag = buildLiveSessionQuestionFlag(text, user);
        if (!flag) {
          return;
        }
        session.flaggedQuestions = Array.isArray(session.flaggedQuestions) ? session.flaggedQuestions : [];
        session.flaggedQuestions.push(flag);
        session.updatedAt = nowISO();
        saveState();
        renderLiveSessionFlags(session);
      }
    });
  });
  const whisperForm = trainingLiveSessionControls.querySelector("#liveWhisperForm");
  if (whisperForm instanceof HTMLFormElement) {
    whisperForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const file = whisperForm.querySelector('input[name="audio"]')?.files?.[0];
      if (!(file instanceof File)) {
        notifyUserByUsername(user.username, "Choose an audio file first for Whisper transcription.");
        return;
      }
      const submitButton = whisperForm.querySelector('button[type="submit"]');
      if (submitButton instanceof HTMLButtonElement) {
        submitButton.disabled = true;
        submitButton.textContent = "Transcribing...";
      }
      try {
        await saveAudioWhisperEntry(session, user, file);
        notifyUserByUsername(user.username, "AI Whisper audio note submitted successfully.");
        renderLiveSessionControls(session, user);
      } finally {
        if (submitButton instanceof HTMLButtonElement) {
          submitButton.disabled = false;
          submitButton.textContent = "Transcribe with Whisper";
        }
      }
    });
  }
}

function ensureLiveAttendanceTimer(sessionId, user) {
  if (liveAttendanceTimer) {
    clearInterval(liveAttendanceTimer);
  }
  liveAttendanceTimer = setInterval(() => {
    const session = (state.trainings || []).find((item) => String(item.id || "") === String(sessionId || ""));
    if (!session || getLiveSessionPhase(session) !== "live") {
      return;
    }
    if (upsertLiveSessionAttendance(sessionId, user, { status: "joined" })) {
      saveState();
    }
  }, LIVE_SESSION_ATTENDANCE_PING_MS);
}

function buildJitsiFallbackUrl(session, user, audioOnly) {
  const roomName = encodeURIComponent(String(session.roomName || `nepas-live-${session.id}`).trim());
  const displayName = encodeURIComponent(String(user?.name || user?.username || "NEPAS Staff").trim());
  return `https://meet.jit.si/${roomName}#config.prejoinPage.enabled=false&config.disableDeepLinking=true&config.startWithAudioMuted=false&config.startWithVideoMuted=${audioOnly ? "true" : "false"}&config.startAudioOnly=${audioOnly ? "true" : "false"}&userInfo.displayName=%22${displayName}%22`;
}

function ensureLiveTrainingEmbed(session, user, requestedMode = liveJitsiMode || "video") {
  if (!trainingLiveJitsiHost || !trainingLiveSessionEmbed) {
    return;
  }
  const weakConnection = detectWeakConnection();
  const audioOnly = requestedMode === "audio";
  if (trainingLiveWeakSignal) {
    const shouldShow = weakConnection || audioOnly;
    trainingLiveWeakSignal.hidden = !shouldShow;
    trainingLiveWeakSignal.textContent = audioOnly
      ? "Audio + AI Whisper mode is active for this session."
      : weakConnection
        ? "Weak connection detected. Use Join Audio + Whisper to save data."
        : "";
  }
  if (getLiveSessionPhase(session) !== "live") {
    trainingLiveSessionEmbed.hidden = true;
    if (trainingLiveJitsiHost) {
      trainingLiveJitsiHost.innerHTML = "";
    }
    return;
  }
  trainingLiveSessionEmbed.hidden = false;
  if (liveJitsiApi && liveJitsiSessionId === session.id && liveJitsiMode === requestedMode) {
    return;
  }
  if (liveJitsiApi && typeof liveJitsiApi.dispose === "function") {
    try {
      liveJitsiApi.dispose();
    } catch (_) {
      // Ignore cleanup failure.
    }
    liveJitsiApi = null;
  }
  trainingLiveJitsiHost.innerHTML = "";
  const roomName = String(session.roomName || `nepas-live-${session.id}`).trim();
  const displayName = `${String(user?.name || "NEPAS Staff").trim()} | ${String(user?.username || "").trim()}`;
  const email = String(user?.email || "").trim();
  if (window.JitsiMeetExternalAPI) {
    liveJitsiApi = new window.JitsiMeetExternalAPI("meet.jit.si", {
      roomName,
      parentNode: trainingLiveJitsiHost,
      userInfo: { displayName, email },
      configOverwrite: {
        prejoinPage: { enabled: false },
        disableDeepLinking: true,
        startWithAudioMuted: false,
        startWithVideoMuted: audioOnly
      }
    });
    liveJitsiSessionId = session.id;
    liveJitsiMode = requestedMode;
    if (typeof liveJitsiApi.addEventListener === "function") {
      liveJitsiApi.addEventListener("videoConferenceJoined", () => {
        if (upsertLiveSessionAttendance(session.id, user, { status: "joined", joinedAt: nowISO() })) {
          saveState();
        }
        void primeJitsiMedia(liveJitsiApi, audioOnly ? "audio" : "video", user.username);
      });
      liveJitsiApi.addEventListener("readyToClose", () => {
        closeLiveTrainingSessionPanel();
      });
      liveJitsiApi.addEventListener("videoConferenceLeft", () => {
        if (upsertLiveSessionAttendance(session.id, user, { status: "left", leftAt: nowISO() })) {
          saveState();
        }
      });
      liveJitsiApi.addEventListener("cameraError", () => {
        notifyUserByUsername(user.username, "Camera access failed in the live session. Check browser permissions and try Join Video again.");
      });
      liveJitsiApi.addEventListener("micError", () => {
        notifyUserByUsername(user.username, "Microphone access failed in the live session. Check browser permissions and try again.");
      });
      liveJitsiApi.addEventListener("incomingMessage", (payload) => {
        const flag = buildLiveSessionQuestionFlag(payload?.message || "", user);
        if (!flag) {
          return;
        }
        session.flaggedQuestions = Array.isArray(session.flaggedQuestions) ? session.flaggedQuestions : [];
        session.flaggedQuestions.push(flag);
        saveState();
        renderLiveSessionFlags(session);
      });
    }
  } else {
    const frame = document.createElement("iframe");
    frame.title = "NEPAS live session";
    frame.allow = "camera *; microphone *; fullscreen *; display-capture *; autoplay *";
    frame.allowFullscreen = true;
    frame.src = buildJitsiFallbackUrl(session, user, audioOnly);
    trainingLiveJitsiHost.appendChild(frame);
    liveJitsiMode = requestedMode;
  }
  if (upsertLiveSessionAttendance(session.id, user, { status: "joined", joinedAt: nowISO() })) {
    saveState();
  }
  ensureLiveAttendanceTimer(session.id, user);
}

function openLiveTrainingSessionPanel(sessionId) {
  const user = getCurrentUser();
  const session = (state.trainings || []).find((item) => String(item.id || "") === String(sessionId || ""));
  if (!user || !session || !trainingLiveSessionPanel) {
    return;
  }
  activeLiveTrainingSessionId = session.id;
  history.replaceState(null, "", `${window.location.pathname}${window.location.search}#live-session=${encodeURIComponent(session.id)}`);
  trainingLiveSessionPanel.hidden = false;
  bindLiveTrainingSessionPanel();
  if (trainingLiveSessionTitle) {
    trainingLiveSessionTitle.textContent = session.title || "Live Training Session";
  }
  if (trainingLiveSessionMeta) {
    trainingLiveSessionMeta.textContent = buildLiveSessionMeta(session);
  }
  const phase = getLiveSessionPhase(session);
  const moderator = isLiveSessionModerator(user, session);
  if (trainingLiveSessionNotice) {
    if (phase === "completed") {
      trainingLiveSessionNotice.innerHTML = `<span class="tag info">Session closed</span><p>The live session has ended. Review the summary, recording link, or feedback prompt below.</p>`;
    } else if (phase === "live") {
      trainingLiveSessionNotice.innerHTML = `<span class="tag danger">Trainer live</span><p>${moderator ? "You can manage the room and attendance from here." : "Your identity is synced automatically. Join the room below."}</p>`;
    } else {
      trainingLiveSessionNotice.innerHTML = `<span class="tag warning">${isLiveSessionDelayMode(session) ? "Delay Mode Active" : "Locked until trainer arrives"}</span><p>${moderator ? (isLiveSessionDelayMode(session) ? "Delay mode is warming up the room while you finish setup. Start the room when you are ready." : "Open the room when you are ready to admit participants.") : (isLiveSessionDelayMode(session) ? "The waiting room is active and the Agent is sending WhatsApp warm-up activities while the trainer finishes setup." : "This NEPAS-branded waiting room stays open until the trainer arrives.")}</p>`;
    }
  }
  if (trainingLiveSessionWaiting) {
    trainingLiveSessionWaiting.hidden = phase !== "waiting";
    if (phase === "waiting") {
      renderLiveSessionWaitingRoom(session, user);
    }
  }
  renderLiveSessionControls(session, user);
  renderLiveSessionFlags(session);
  if (phase === "live") {
    ensureLiveTrainingEmbed(session, user, liveJitsiMode || "video");
  } else {
    if (liveJitsiApi && typeof liveJitsiApi.dispose === "function") {
      try {
        liveJitsiApi.dispose();
      } catch (_) {
        // Ignore cleanup failure.
      }
      liveJitsiApi = null;
      liveJitsiSessionId = "";
      liveJitsiMode = "video";
    }
    if (trainingLiveSessionEmbed) {
      trainingLiveSessionEmbed.hidden = true;
    }
    if (trainingLiveJitsiHost) {
      trainingLiveJitsiHost.innerHTML = "";
    }
  }
}

function startLiveTrainingSession(sessionId) {
  const session = (state.trainings || []).find((item) => String(item.id || "") === String(sessionId || ""));
  const user = getCurrentUser();
  if (!session || !user || !isLiveSessionModerator(user, session)) {
    return;
  }
  session.trainerArrivedAt = nowISO();
  session.status = "Ongoing";
  session.delayMode = false;
  session.updatedAt = nowISO();
  addActivity("TRAINING", `Live session opened: ${session.title}`, user.name);
  saveState();
  openLiveTrainingSessionPanel(sessionId);
  renderApp();
}

function endLiveTrainingSession(sessionId) {
  const session = (state.trainings || []).find((item) => String(item.id || "") === String(sessionId || ""));
  const user = getCurrentUser();
  if (!session || !user || !isLiveSessionModerator(user, session)) {
    return;
  }
  session.endedAt = nowISO();
  session.status = "Completed";
  session.delayMode = false;
  session.updatedAt = nowISO();
  addActivity("TRAINING", `Live session ended: ${session.title}`, user.name);
  saveState();
  closeLiveTrainingSessionPanel();
  trainingTabKey = "live";
  notifyUserByUsername(user.username, `Live session "${session.title}" ended. Participants are being redirected to feedback.`);
  renderApp();
}

function handleLiveTrainingFeedbackSubmit(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!user || !trainingLiveFeedbackForm) {
    return;
  }
  const formData = new FormData(trainingLiveFeedbackForm);
  const sessionId = String(formData.get("sessionId") || "").trim();
  const session = (state.trainings || []).find((item) => String(item.id || "") === sessionId);
  if (!session || String(session.sessionType || "") !== "live") {
    return;
  }
  session.feedbackResponses = Array.isArray(session.feedbackResponses) ? session.feedbackResponses : [];
  const username = String(user.username || "").trim().toLowerCase();
  const existing = session.feedbackResponses.find((entry) => String(entry.username || "") === username);
  const payload = {
    username,
    name: user.name,
    rating: String(formData.get("rating") || "").trim(),
    connection: String(formData.get("connection") || "").trim(),
    notes: String(formData.get("notes") || "").trim(),
    ts: nowISO()
  };
  if (existing) {
    Object.assign(existing, payload);
  } else {
    session.feedbackResponses.push(payload);
  }
  session.updatedAt = nowISO();
  addActivity("TRAINING", `Live session feedback submitted: ${session.id}`, user.name);
  notifyUserByUsername(user.username, "Live session feedback submitted successfully.");
  trainingLiveFeedbackForm.reset();
  saveState();
  renderApp();
}

function bindTrainingVideoPlayer() {
  const panel = document.getElementById("trainingVideoPlayerPanel");
  const closeBtn = document.getElementById("trainingVideoPlayerClose");
  if (!panel || !closeBtn) {
    return;
  }
  if (closeBtn.dataset.bound === "1") {
    return;
  }
  closeBtn.dataset.bound = "1";
  closeBtn.addEventListener("click", () => closeTrainingVideoPlayer());
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeTrainingVideoPlayer();
    }
  });
}

function bindTrainingPdfViewer() {
  const panel = document.getElementById("trainingPdfViewerPanel");
  const closeBtn = document.getElementById("trainingPdfViewerClose");
  if (!panel || !closeBtn) {
    return;
  }
  if (closeBtn.dataset.bound === "1") {
    return;
  }
  closeBtn.dataset.bound = "1";
  closeBtn.addEventListener("click", () => closeTrainingPdfViewer());
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeTrainingPdfViewer();
    }
  });
}

async function openTrainingVideoPlayer(videoRecord) {
  const panel = document.getElementById("trainingVideoPlayerPanel");
  const frame = document.getElementById("trainingVideoFrame");
  const video = document.getElementById("trainingVideoElement");
  const titleNode = document.getElementById("trainingVideoPlayerTitle");
  if (!panel || !(frame instanceof HTMLIFrameElement) || !(video instanceof HTMLVideoElement)) {
    return;
  }
  if (titleNode) {
    titleNode.textContent = String(videoRecord?.title || "Training Video");
  }
  frame.src = "";
  frame.hidden = true;
  video.pause();
  video.removeAttribute("src");
  video.load();
  video.hidden = true;
  panel.hidden = false;
  const directUrl = resolveBunnyVideoUrl(String(videoRecord?.externalUrl || videoRecord?.videoLink || "").trim());
  const url = directUrl || await buildBunnyEmbedUrl(String(videoRecord.videoId || ""));
  if (isDirectVideoUrl(url)) {
    video.src = url;
    video.hidden = false;
    try {
      await video.play();
    } catch (_) {
      // Let the browser show the normal play button if autoplay is blocked.
    }
    return;
  }
  frame.hidden = false;
  frame.src = url;
}

function openTrainingPdfViewer(materialRecord) {
  const panel = document.getElementById("trainingPdfViewerPanel");
  const frame = document.getElementById("trainingPdfFrame");
  const titleNode = document.getElementById("trainingPdfViewerTitle");
  if (!panel || !(frame instanceof HTMLIFrameElement)) {
    return;
  }
  const nextId = String(materialRecord?.id || "");
  const nextSrc = String(materialRecord?.fileData || "");
  const currentId = String(panel.dataset.materialId || "");
  if (!panel.hidden && currentId === nextId && frame.src === nextSrc) {
    return;
  }
  activeTrainingPdfMaterialId = nextId;
  panel.dataset.materialId = nextId;
  if (titleNode) {
    titleNode.textContent = String(materialRecord?.title || "Learning Material");
  }
  frame.src = "";
  panel.hidden = false;
  frame.src = nextSrc;
}

function closeTrainingVideoPlayer() {
  const panel = document.getElementById("trainingVideoPlayerPanel");
  const frame = document.getElementById("trainingVideoFrame");
  const video = document.getElementById("trainingVideoElement");
  if (frame instanceof HTMLIFrameElement) {
    frame.src = "";
    frame.hidden = true;
  }
  if (video instanceof HTMLVideoElement) {
    try {
      video.pause();
    } catch (_) {}
    video.removeAttribute("src");
    video.load();
    video.hidden = true;
  }
  if (panel) {
    panel.hidden = true;
  }
}

function closeTrainingPdfViewer() {
  const panel = document.getElementById("trainingPdfViewerPanel");
  const frame = document.getElementById("trainingPdfFrame");
  activeTrainingPdfMaterialId = "";
  if (frame instanceof HTMLIFrameElement) {
    frame.src = "";
  }
  if (panel) {
    panel.dataset.materialId = "";
    panel.hidden = true;
  }
}

async function buildBunnyEmbedUrl(videoId) {
  const id = String(videoId || "").trim();
  const cfg = window.NEPAS_BUNNY_STREAM || {};
  const libraryId = String(cfg.libraryId || "").trim() || "615135";
  const base = `https://iframe.mediadelivery.net/embed/${encodeURIComponent(libraryId)}/${encodeURIComponent(id)}`;
  const tokenKey = String(cfg.tokenAuthKey || "").trim();
  if (!tokenKey) {
    return base;
  }
  const expires = Math.floor(Date.now() / 1000) + 60 * 60;
  const token = await sha256Hex(`${tokenKey}${id}${expires}`);
  return `${base}?token=${token}&expires=${expires}`;
}

async function sha256Hex(text) {
  try {
    if (!window.crypto || !window.crypto.subtle) {
      return "";
    }
    const data = new TextEncoder().encode(String(text || ""));
    const hash = await window.crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch (_) {
    return "";
  }
}

function renderReferralTracking() {
  const user = getCurrentUser();
  const referred = getReferralTrackingCases(user)
    .filter((c) => c.escalationStatus === "External Referral" || (c.referralTimeline || []).length > 0 || c.referralClosedAt)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const summary = document.getElementById("referralSummary");
  if (summary) {
    const pendingEscort = referred.filter((c) => c.escortStatus === "Pending Escort").length;
    const arrived = referred.filter((c) => c.arrivedAt).length;
    const closed = referred.filter((c) => c.referralClosedAt).length;
    summary.innerHTML = [
      ["Total Referred", referred.length],
      ["Pending Escort", pendingEscort],
      ["Arrived", arrived],
      ["Closed Referrals", closed]
    ]
      .map(([label, num]) => `<div class="kpi"><p>${label}</p><p class="num">${num}</p></div>`)
      .join("");
  }

  const tbody = document.getElementById("referralTrackingTable");
  const view = document.getElementById("view-referral");
  if (!tbody) {
    return;
  }

  let storyPanel = document.getElementById("referralStoryPanel");
  if (!storyPanel && view) {
    storyPanel = document.createElement("section");
    storyPanel.id = "referralStoryPanel";
    storyPanel.className = "panel";
    view.appendChild(storyPanel);
  }

  let tokenPanel = document.getElementById("referralTokenPanel");
  if (!tokenPanel && view) {
    tokenPanel = document.createElement("section");
    tokenPanel.id = "referralTokenPanel";
    tokenPanel.className = "panel";
    view.insertBefore(tokenPanel, tbody.closest(".table-wrap"));
  }

  if (tokenPanel) {
    const requestedToken = getRequestedReferralToken();
    tokenPanel.innerHTML = `
      <h4>Referral Handshake</h4>
      <p class="muted">Use the 4-digit referral token to confirm that a referred client has reached care and close the loop back to the field officer.</p>
      <form id="referralTokenForm" class="form-grid">
        <label>Referral Token
          <input name="token" maxlength="4" placeholder="e.g. 4821" value="${escapeAttr(requestedToken)}" required />
        </label>
        <label>Status
          <select name="status">
            <option value="Arrived at Facility">Arrived at Facility</option>
            <option value="Referral Completed">Referral Completed</option>
          </select>
        </label>
        <button type="submit" class="btn primary">Verify Token</button>
      </form>
    `;
    const tokenForm = tokenPanel.querySelector("#referralTokenForm");
    if (tokenForm instanceof HTMLFormElement) {
      tokenForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(tokenForm);
        const token = String(data.get("token") || "").trim();
        const nextStatus = String(data.get("status") || "Arrived at Facility").trim();
        const caseRecord = (state.cases || []).find((item) => String(item.referralToken || "").trim() === token);
        if (!caseRecord) {
          alert("Referral token not found.");
          return;
        }
        caseRecord.escortStatus = nextStatus;
        if (nextStatus === "Arrived at Facility" && !caseRecord.arrivedAt) {
          caseRecord.arrivedAt = nowISO();
        }
        if (nextStatus === "Referral Completed" && !caseRecord.referralClosedAt) {
          caseRecord.referralClosedAt = nowISO();
          caseRecord.stage = "closed";
        }
        pushReferralTimeline(caseRecord, `Referral Handshake: ${nextStatus}`, user.name);
        caseRecord.updatedAt = nowISO();
        const notifyTo = String(caseRecord.createdByUsername || caseRecord.assessedByUsername || "").trim().toLowerCase();
        if (notifyTo) {
          notifyUserByUsername(notifyTo, `Your client ${caseRecord.caseId} has been seen. Great work on the follow-up.`, { kind: "referral_handshake", caseId: caseRecord.caseId });
          notifyUserByUsername(notifyTo, `Story Mode: tell the NEPAS Agent what went well for ${caseRecord.caseId} in 30 seconds.`, { kind: "success_story_prompt", caseId: caseRecord.caseId });
        }
        addActivity(caseRecord.caseId, `Referral handshake completed with token ${token}`, user.name);
        tokenForm.reset();
        clearRequestedReferralToken();
        saveState();
        renderApp();
      });
    }
  }

  tbody.innerHTML = referred
    .map((c) => {
      const timeline = c.referralTimeline || [];
      const story = getSuccessStoryForCase(c.caseId);
      const canStory = canCollectSuccessStory(user, c);
      const timelineHtml = timeline.length > 0
        ? timeline
            .slice()
            .sort((a, b) => a.ts.localeCompare(b.ts))
            .map((t) => `<div class="timeline-item"><strong>${t.status}</strong><span>${formatDateTime(t.ts)} | ${t.by}</span></div>`)
            .join("")
        : `<span class="empty">No timeline events.</span>`;

      const referralLink = c.referralToken ? getReferralHandshakeUrl(c.referralToken) : "";
      const referralQr = referralLink ? buildPseudoQrSvg(referralLink) : "";
      return `<tr>
        <td>${c.caseId}</td>
        <td>${c.referralFacility || "-"}</td>
        <td>${c.escortStatus || "-"}${c.referralToken ? `<div class="muted">Token: <strong>${escapeHtml(c.referralToken)}</strong></div>
          <div class="referral-token-tools">
            <img class="referral-token-qr" src="${referralQr}" alt="Referral QR for ${escapeAttr(c.caseId)}" />
            <div class="referral-token-meta">
              <a href="${escapeAttr(referralLink)}" class="btn ghost" target="_blank" rel="noopener">Referral Link</a>
              <button type="button" class="btn ghost" data-copy-referral-link="${escapeAttr(referralLink)}">Copy Link</button>
            </div>
          </div>` : ""}</td>
        <td>${formatDateTime(c.arrivedAt)}</td>
        <td>${formatDateTime(c.referralClosedAt)}</td>
        <td><div class="timeline">${timelineHtml}</div>${canStory ? `<div class="referral-story-actions"><button type="button" class="btn ghost" data-story-case="${escapeAttr(c.caseId)}">${story ? "Edit Story" : "Story Mode"}</button></div>` : ""}</td>
      </tr>`;
    })
    .join("") || `<tr><td colspan="6" class="empty">No referral records available.</td></tr>`;

  if (storyPanel) {
    const activeCase = activeSuccessStoryCaseId ? findCase(activeSuccessStoryCaseId) : null;
    const existingStory = activeCase ? getSuccessStoryForCase(activeCase.caseId) : null;
    storyPanel.hidden = !activeCase;
    if (activeCase) {
      storyPanel.innerHTML = `
        <h4>Story Mode</h4>
        <p class="muted">You successfully referred a child in ${escapeHtml(activeCase.county || "-")} today. In 30 seconds, tell NEPAS what went well or what the parent said.</p>
        <form id="successStoryForm" class="form-grid">
          <label class="full">Impact Summary
            <textarea name="impactSummary" rows="3" placeholder="What went well, or what changed for the family?" required>${escapeHtml(existingStory?.impactSummary || "")}</textarea>
          </label>
          <label class="full">Parent Quote
            <input name="parentQuote" placeholder="Optional direct quote from the parent or caregiver" value="${escapeAttr(existingStory?.parentQuote || "")}" />
          </label>
          <label>Voice Note
            <input name="audioFile" type="file" accept="audio/*" />
          </label>
          <div class="full story-mode-actions">
            <button type="submit" class="btn primary">Save Story</button>
            <button type="button" class="btn ghost" data-cancel-story>Close</button>
          </div>
        </form>
      `;
      const storyForm = storyPanel.querySelector("#successStoryForm");
      if (storyForm instanceof HTMLFormElement) {
        storyForm.addEventListener("submit", async (event) => {
          event.preventDefault();
          await saveSuccessStory(activeCase.caseId, storyForm);
        });
      }
      const cancel = storyPanel.querySelector("[data-cancel-story]");
      if (cancel instanceof HTMLButtonElement) {
        cancel.addEventListener("click", () => {
          activeSuccessStoryCaseId = "";
          renderApp();
        });
      }
    } else {
      storyPanel.innerHTML = "";
    }
  }

  tbody.querySelectorAll("[data-story-case]").forEach((button) => {
    button.addEventListener("click", () => {
      activeSuccessStoryCaseId = String(button.getAttribute("data-story-case") || "").trim().toUpperCase();
      renderApp();
    });
  });
  tbody.querySelectorAll("[data-copy-referral-link]").forEach((button) => {
    button.addEventListener("click", async () => {
      const link = String(button.getAttribute("data-copy-referral-link") || "").trim();
      if (!link) {
        return;
      }
      try {
        await navigator.clipboard.writeText(link);
        notify("Referral link copied.");
      } catch (_) {
        notify(link);
      }
    });
  });
}

function triggerDownload(dataUrl, filename) {
  const a = document.createElement("a");
  a.href = String(dataUrl || "");
  a.download = String(filename || "download");
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function riskBucketClass(rate) {
  const r = Number(rate || 0);
  if (!Number.isFinite(r) || r <= 0) return "heat-0";
  if (r < 0.1) return "heat-1";
  if (r < 0.25) return "heat-2";
  if (r < 0.4) return "heat-3";
  return "heat-4";
}

function renderIntelligence() {
  const user = getCurrentUser();
  const view = document.getElementById("view-intelligence");
  if (!view || !user) {
    return;
  }
  if (!canAccessIntelligence(user)) {
    view.innerHTML = `<h3>Command Center</h3><p class="muted">Restricted to the Core Team.</p>`;
    return;
  }

  state.analytics = normalizeAnalytics(Array.isArray(state.analytics) ? state.analytics : []);
  const snap = state.analytics[0] || null;

  const redCount = snap ? (snap.alerts || []).filter((a) => a.level === "red").reduce((s, a) => s + Number(a.count || 0), 0) : 0;
  const yellowCount = snap ? (snap.alerts || []).filter((a) => a.level === "yellow").reduce((s, a) => s + Number(a.count || 0), 0) : 0;
  const light = snap ? String(snap.trafficLight || "green") : "yellow";

  const header = `
    <div class="command-head">
      <div>
        <h3>Command Center</h3>
        <p class="muted">Automated analytics (runs once every 24 hours and syncs across devices).</p>
      </div>
      <div class="command-actions">
        <button class="btn secondary" type="button" id="analysisRunNow">Run Analysis Now</button>
        <button class="btn primary" type="button" id="analysisGeneratePdf" ${snap ? "" : "disabled"}>Generate Report (PDF)</button>
      </div>
    </div>
  `;

  const traffic = snap
    ? `
      <section class="traffic panel">
        <div class="traffic-left">
          <div class="traffic-light ${escapeAttr(light)}"><span></span></div>
          <div>
            <h4>National Tally</h4>
            <p class="muted">Status: <strong>${title(light)}</strong> | Last run: ${formatDateTime(snap.generatedAt)}</p>
          </div>
        </div>
        <div class="traffic-kpis">
          <button type="button" class="kpi-btn red" data-drill="referral_delay">${redCount}<span>Red Alerts</span></button>
          <button type="button" class="kpi-btn yellow" data-drill="qc_anomaly">${yellowCount}<span>Yellow Alerts</span></button>
          <div class="kpi-box">
            <strong>${snap.summary?.assessedInPeriod || 0}</strong>
            <span>Assessments (30d)</span>
          </div>
          <div class="kpi-box">
            <strong>${snap.summary?.highRiskInPeriod || 0}</strong>
            <span>High-Risk (30d)</span>
          </div>
        </div>
      </section>
    `
    : `<section class="panel"><h4>National Tally</h4><p class="muted">No analytics snapshot yet. Click "Run Analysis Now".</p></section>`;

  const leakage = snap
    ? `
      <section class="panel">
        <h4>Referral Leakage Tracking</h4>
        <p><strong>${snap.leakage?.referred || 0}</strong> High-Risk referrals in last 30 days. Documented arrivals: <strong>${snap.leakage?.arrived || 0}</strong>.</p>
        <p class="muted">Leakage completion rate: <strong>${Math.round((snap.leakage?.pct || 0) * 100)}%</strong></p>
      </section>
    `
    : "";

  const qcCountyRows = snap
    ? (snap.countyMetrics || []).filter((m) => m.anomaly).map((m) => `
        <tr>
          <td><button type="button" class="btn ghost" data-county-drill="${escapeAttr(m.county)}">${escapeHtml(m.county)}</button></td>
          <td>${m.recentAssessments}</td>
          <td>${Math.round((m.recentRate || 0) * 100)}%</td>
          <td>${(m.z || 0).toFixed(2)}</td>
          <td>${m.impossible ? `<span class="status severe">Impossible</span>` : `<span class="status moderate">Anomaly</span>`}</td>
        </tr>
      `).join("")
    : "";

  const qcUserRows = snap
    ? (snap.userMetrics || []).filter((m) => m.anomaly).slice(0, 12).map((m) => `
        <tr>
          <td>${escapeHtml(m.name || m.username)}</td>
          <td>${escapeHtml(m.username)}</td>
          <td>${m.recentAssessments}</td>
          <td>${Math.round((m.recentRate || 0) * 100)}%</td>
          <td>${(m.z || 0).toFixed(2)}</td>
        </tr>
      `).join("")
    : "";

  const qc = snap
    ? `
      <section class="panel">
        <h4>Quality Control (Stddev / Impossible Patterns)</h4>
        <p class="muted">Flags counties/users whose recent High-Risk rate is statistically abnormal or implausible (requires at least 10 assessments in last 7 days).</p>
        <div class="grid-2">
          <div class="table-wrap">
            <table>
              <thead><tr><th>County</th><th>N (7d)</th><th>High-Risk Rate</th><th>Z</th><th>Flag</th></tr></thead>
              <tbody>${qcCountyRows || `<tr><td colspan="5" class="empty">No county anomalies.</td></tr>`}</tbody>
            </table>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>User</th><th>Username</th><th>N (7d)</th><th>High-Risk Rate</th><th>Z</th></tr></thead>
              <tbody>${qcUserRows || `<tr><td colspan="5" class="empty">No user anomalies.</td></tr>`}</tbody>
            </table>
          </div>
        </div>
      </section>
    `
    : "";

  const heatmapRows = snap
    ? (snap.countyMetrics || []).map((m) => `
        <tr class="${riskBucketClass(m.rate)}">
          <td>${escapeHtml(m.county)}</td>
          <td>${m.assessments}</td>
          <td>${m.highRisk}</td>
          <td><strong>${Math.round((m.rate || 0) * 100)}%</strong></td>
          <td>${m.lowIntegrity}</td>
        </tr>
      `).join("")
    : "";

  const heatmap = snap
    ? `
      <section class="panel">
        <h4>Geographic Prevalence Heatmapping</h4>
        <p class="muted">Heatmap by county using High-Risk rate (assessment-based) in the last 30 days.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>County</th><th>Assessments</th><th>High-Risk</th><th>Rate</th><th>Low Integrity</th></tr></thead>
            <tbody>${heatmapRows || `<tr><td colspan="5" class="empty">No data.</td></tr>`}</tbody>
          </table>
        </div>
      </section>
    `
    : "";

  const integrityRows = snap
    ? (snap.integrity?.lowRecords || []).slice(0, 25).map((r) => `
        <tr>
          <td><button type="button" class="btn ghost" data-case-drill="${escapeAttr(r.caseId)}">${escapeHtml(r.caseId)}</button></td>
          <td>${escapeHtml(r.county)}</td>
          <td>${escapeHtml(r.facility || "-")}</td>
          <td>${Math.round((r.completeness || 0) * 100)}%</td>
          <td class="mono">${escapeHtml((r.missing || []).slice(0, 4).join(", "))}${(r.missing || []).length > 4 ? "..." : ""}</td>
        </tr>
      `).join("")
    : "";

  const integrity = snap
    ? `
      <section class="panel">
        <h4>Clinical Integrity Scoring</h4>
        <p class="muted">Completeness scoring flags records missing mandatory clinical observations as Low Integrity.</p>
        <p><strong>${snap.integrity?.lowCount || 0}</strong> records flagged Low Integrity (sample shown below).</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Case</th><th>County</th><th>Facility</th><th>Completeness</th><th>Missing</th></tr></thead>
            <tbody>${integrityRows || `<tr><td colspan="5" class="empty">No low-integrity records.</td></tr>`}</tbody>
          </table>
        </div>
      </section>
    `
    : "";

  const drill = renderIntelligenceDrilldown(user, snap);

  view.innerHTML = `${header}${traffic}${qc}${leakage}${heatmap}${integrity}${drill}`;

  const runBtn = view.querySelector("#analysisRunNow");
  if (runBtn) {
    runBtn.addEventListener("click", () => {
      const changed = ensureAnalyticsSnapshot();
      if (!changed) {
        // Force recompute by creating an ad-hoc snapshot id for now.
        const forced = computeAnalyticsSnapshot(new Date());
        forced.id = `ANL-${localDateId(new Date())}-MAN-${Date.now().toString(36)}`;
        state.analytics.unshift(forced);
      }
      saveState();
      renderApp();
    });
  }

  const pdfBtn = view.querySelector("#analysisGeneratePdf");
  if (pdfBtn) {
    pdfBtn.addEventListener("click", () => {
      if (!snap) return;
      const lines = buildAnalyticsPdfLines(snap);
      const pdf = makeSimplePdfDataUrl(lines);
      triggerDownload(pdf, `NEPAS_Command_Center_${snap.id}.pdf`);
    });
  }

  view.querySelectorAll("[data-drill]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const kind = String(btn.getAttribute("data-drill") || "");
      intelligenceDrill = { kind };
      renderApp();
      setTimeout(() => {
        document.getElementById("analysisDrilldown")?.scrollIntoView?.({ behavior: "smooth", block: "start" });
      }, 0);
    });
  });

  view.querySelectorAll("[data-county-drill]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const county = String(btn.getAttribute("data-county-drill") || "");
      intelligenceDrill = { kind: "county", county };
      renderApp();
      setTimeout(() => {
        document.getElementById("analysisDrilldown")?.scrollIntoView?.({ behavior: "smooth", block: "start" });
      }, 0);
    });
  });

  view.querySelectorAll("[data-case-drill]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const caseId = String(btn.getAttribute("data-case-drill") || "");
      intelligenceDrill = { kind: "case", caseId };
      renderApp();
      setTimeout(() => {
        document.getElementById("analysisDrilldown")?.scrollIntoView?.({ behavior: "smooth", block: "start" });
      }, 0);
    });
  });

  const clearBtn = view.querySelector("#analysisClearDrill");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      intelligenceDrill = null;
      renderApp();
    });
  }
}

function buildAnalyticsPdfLines(snap) {
  const lines = [
    "NEPAS Command Center Report",
    `Snapshot: ${snap.id}`,
    `Status: ${title(snap.trafficLight)}`,
    `Generated: ${new Date(String(snap.generatedAt || "")).toLocaleString()}`,
    `Period: ${formatShortDate(snap.periodStart)} to ${formatShortDate(snap.periodEnd)}`,
    "",
    `Assessments (30d): ${snap.summary?.assessedInPeriod || 0}`,
    `High-Risk (30d): ${snap.summary?.highRiskInPeriod || 0}`,
    `Low Integrity flagged (sampled): ${snap.integrity?.lowCount || 0}`,
    "",
    "Referral Leakage (High-Risk referrals -> documented arrival):",
    `Referred: ${snap.leakage?.referred || 0}`,
    `Arrived: ${snap.leakage?.arrived || 0}`,
    `Completion Rate: ${Math.round((snap.leakage?.pct || 0) * 100)}%`,
    "",
    "Alerts:",
    ...(snap.alerts || []).map((a) => `${title(a.level)} - ${a.title}: ${a.count}`),
    "",
    "County Heatmap (High-Risk rate):"
  ];
  (snap.countyMetrics || []).forEach((m) => {
    lines.push(`${m.county}: Assess ${m.assessments}, High-Risk ${m.highRisk}, Rate ${Math.round((m.rate || 0) * 100)}%`);
  });
  lines.push("", "Note: Bucket labels are non-diagnostic and intended for governance and planning.");
  return lines;
}

function renderIntelligenceDrilldown(user, snap) {
  if (!intelligenceDrill) {
    return `<section class="panel" id="analysisDrilldown" hidden></section>`;
  }
  const kind = String(intelligenceDrill.kind || "");
  let caseIds = [];
  let titleText = "Drill-Down";

  if (kind === "referral_delay" && snap) {
    const a = (snap.alerts || []).find((x) => x.kind === "referral_delay");
    caseIds = Array.isArray(a?.caseIds) ? a.caseIds : [];
    titleText = "Red Alert: Referral Delay (48h+)";
  } else if (kind === "qc_anomaly" && snap) {
    const anomalyCounties = (snap.countyMetrics || []).filter((m) => m.anomaly).map((m) => m.county);
    caseIds = (state.cases || [])
      .filter((c) => c.score && anomalyCounties.includes(normalizeCounty(String(c.county || ""))))
      .slice(0, 80)
      .map((c) => c.caseId);
    titleText = "Yellow Alert: QC Anomaly Cases (sample)";
  } else if (kind === "county") {
    const county = normalizeCounty(String(intelligenceDrill.county || ""));
    caseIds = (state.cases || [])
      .filter((c) => c.score && normalizeCounty(String(c.county || "")) === county)
      .slice()
      .sort((a, b) => String(b.assessedAt || b.updatedAt || "").localeCompare(String(a.assessedAt || a.updatedAt || "")))
      .slice(0, 120)
      .map((c) => c.caseId);
    titleText = `County Drill-Down: ${county}`;
  } else if (kind === "case") {
    caseIds = [String(intelligenceDrill.caseId || "").trim().toUpperCase()].filter(Boolean);
    titleText = `Case Drill-Down: ${caseIds[0] || ""}`;
  }

  const rows = caseIds
    .map((id) => findCase(id))
    .filter(Boolean)
    .map((c) => {
      const officer = String(c.assessedByName || c.createdByName || "-");
      const officerUser = String(c.assessedByUsername || c.createdByUsername || "-");
      return `<tr>
        <td>${escapeHtml(c.caseId)}</td>
        <td>${escapeHtml(c.county || "-")}</td>
        <td>${escapeHtml(c.facility || "-")}</td>
        <td>${escapeHtml(title(c.stage))}</td>
        <td>${severityBadge(c.severity)}${isCaseHighRisk(c) ? ` <span class="triage-pill">High-Risk</span>` : ""}</td>
        <td>${escapeHtml(officer)}<div class="muted small">${escapeHtml(officerUser)}</div></td>
        <td>${escapeHtml(formatDateTime(c.assessedAt || c.updatedAt))}</td>
      </tr>`;
    })
    .join("");

  return `
    <section class="panel" id="analysisDrilldown">
      <div class="command-head">
        <div>
          <h4>${escapeHtml(titleText)}</h4>
          <p class="muted">Click a Case ID in other tables to drill down. This view shows the officer responsible (assessment/intake) and facility.</p>
        </div>
        <div class="command-actions">
          <button class="btn ghost" type="button" id="analysisClearDrill">Close</button>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Case ID</th><th>County</th><th>Facility</th><th>Stage</th><th>Risk</th><th>Officer</th><th>Updated</th></tr></thead>
          <tbody>${rows || `<tr><td colspan="7" class="empty">No matching records.</td></tr>`}</tbody>
        </table>
      </div>
    </section>
  `;
}

function renderReports() {
  const user = getCurrentUser();
  const visibleCases = Array.isArray(getVisibleCases(user)) ? getVisibleCases(user) : [];
  const reportsBeforeTrim = Array.isArray(state.staffReports) ? state.staffReports.length : 0;
  state.staffReports = removeExpiredApprovedReports(Array.isArray(state.staffReports) ? state.staffReports : []);
  state.archiveAccessRequests = Array.isArray(state.archiveAccessRequests) ? state.archiveAccessRequests : [];
  state.assignmentSubmissions = Array.isArray(state.assignmentSubmissions) ? state.assignmentSubmissions : [];
  if (state.staffReports.length !== reportsBeforeTrim) {
    saveState();
  }

  const reportCards = document.getElementById("reportCards");
  const reportsView = document.getElementById("view-reports");
  if (reportsView) {
    const existing = reportsView.querySelector("#nationalIntelligenceBlock");
    const html = renderNationalIntelligence(user);
    if (html) {
      if (existing) {
        existing.outerHTML = html;
      } else {
        reportCards.insertAdjacentHTML("afterend", html);
      }
    } else if (existing) {
      existing.remove();
    }
  }
  const severePending = visibleCases.filter((c) => c.severity === "severe" && c.escalationStatus !== "Approved").length;
  const closed = visibleCases.filter((c) => c.stage === "closed").length;
  const followup = visibleCases.filter((c) => Array.isArray(c.followups) && c.followups.length > 0).length;
  const services = visibleCases.reduce((sum, c) => sum + (Array.isArray(c.support) ? c.support.length : 0), 0);

  reportCards.innerHTML = [
    ["Open Cases", visibleCases.filter((c) => c.stage !== "closed").length],
    ["Severe Pending", severePending],
    ["Cases with Follow-up", followup],
    ["Support Services Logged", services],
    ["Closed Cases", closed]
  ]
    .map(([label, num]) => `<div class="kpi"><p>${label}</p><p class="num">${num}</p></div>`)
    .join("");

  const severityCounts = {
    mild: visibleCases.filter((c) => c.severity === "mild").length,
    moderate: visibleCases.filter((c) => c.severity === "moderate").length,
    severe: visibleCases.filter((c) => c.severity === "severe").length
  };

  const max = Math.max(1, severityCounts.mild, severityCounts.moderate, severityCounts.severe);
  document.getElementById("severityBars").innerHTML = ["mild", "moderate", "severe"]
    .map((level) => {
      const value = severityCounts[level];
      const width = Math.round((value / max) * 100);
      return `<div class="bar-row">
        <strong>${title(level)}</strong>
        <div class="bar ${level}"><span style="width:${width}%"></span></div>
        <span>${value}</span>
      </div>`;
    })
    .join("");

  const canManage = canManageUsers(user);
  const canApprove = canApproveStaffReports(user);
  const canViewStaffSubmissions = canApproveStaffReports(user);
  const generateCaseReportCase = document.getElementById("generateCaseReportCase");
  if (generateCaseReportCase) {
    const visibleCaseOptions = getVisibleCases(user)
      .slice()
      .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
    const previousValue = String(generateCaseReportCase.value || "");
    generateCaseReportCase.innerHTML = `<option value="">Select case</option>` + visibleCaseOptions
      .map((c) => `<option value="${c.caseId}">${c.caseId} | ${c.county} | ${title(c.stage)}</option>`)
      .join("");
    if (previousValue && visibleCaseOptions.some((c) => c.caseId === previousValue)) {
      generateCaseReportCase.value = previousValue;
    }
  }
  const adminFeatureMenu = document.getElementById("adminFeatureMenu");
  const adminStaffReportsSection = document.getElementById("adminStaffReportsSection");
  const reportArchiveSection = document.getElementById("reportArchiveSection");
  const adminActivitySection = document.getElementById("adminActivitySection");
  const adminAssignmentsSection = document.getElementById("adminAssignmentsSection");
  const adminMenuUser = !!user && ["maxwel.papai", "steve.wafula"].includes(String(user.username || "").trim().toLowerCase());

  if (adminFeatureMenu) {
    if (adminMenuUser) {
      const options = [
        { key: "staffReports", label: "Staff Reports" },
        { key: "twofaDirectory", label: "2FA Email Directory" },
        { key: "activity", label: "Recent Case Activity" },
        { key: "assignments", label: "Assignments" }
      ];
      if (!options.some((o) => o.key === adminFeatureView)) {
        adminFeatureView = "staffReports";
      }
      adminFeatureMenu.hidden = false;
      adminFeatureMenu.innerHTML = options
        .map((o) => `<button class="tab ${adminFeatureView === o.key ? "active" : ""}" type="button" data-admin-view="${o.key}">${o.label}</button>`)
        .join("");
      adminFeatureMenu.querySelectorAll("[data-admin-view]").forEach((button) => {
        button.addEventListener("click", () => {
          adminFeatureView = String(button.getAttribute("data-admin-view") || "staffReports");
          renderApp();
        });
      });
    } else {
      adminFeatureMenu.hidden = true;
      adminFeatureMenu.innerHTML = "";
    }
  }

  if (adminMenuUser) {
    if (adminStaffReportsSection) adminStaffReportsSection.hidden = adminFeatureView !== "staffReports";
    if (adminActivitySection) adminActivitySection.hidden = adminFeatureView !== "activity";
    if (adminAssignmentsSection) adminAssignmentsSection.hidden = adminFeatureView !== "assignments";
  } else {
    if (adminStaffReportsSection) adminStaffReportsSection.hidden = false;
    if (adminActivitySection) adminActivitySection.hidden = false;
    if (adminAssignmentsSection) adminAssignmentsSection.hidden = false;
  }
  const staffReportsSeeMoreBtn = document.getElementById("staffReportsSeeMore");
  const reportTable = document.getElementById("staffReportTable");
  if (reportTable) {
    if (!canViewStaffSubmissions) {
      reportTable.innerHTML = `<tr><td colspan="9" class="empty">Submitted reports are visible only to Maxwel Papai and Prof Susannah.</td></tr>`;
      if (staffReportsSeeMoreBtn) {
        staffReportsSeeMoreBtn.hidden = true;
      }
    } else {
    const sortedReports = state.staffReports
      .filter((r) => !r.deletedAt && !r.archivedAt)
      .slice()
      .sort((a, b) => String(b.submittedAt || "").localeCompare(String(a.submittedAt || "")))
    const pendingReports = sortedReports.filter((r) => String(r.status || "") !== "Approved");
    const approvedReports = sortedReports.filter((r) => String(r.status || "") === "Approved");
    const showApproved = staffReportsSeeMoreBtn?.dataset.expanded === "1";
    const displayReports = showApproved ? [...pendingReports, ...approvedReports] : pendingReports;

    if (staffReportsSeeMoreBtn) {
      staffReportsSeeMoreBtn.hidden = approvedReports.length === 0;
      staffReportsSeeMoreBtn.textContent = showApproved ? "Hide Approved" : "See More (Approved)";
      staffReportsSeeMoreBtn.onclick = () => {
        staffReportsSeeMoreBtn.dataset.expanded = showApproved ? "0" : "1";
        renderApp();
      };
    }

      reportTable.innerHTML = displayReports
      .map((r) => {
        const action = canApprove && r.status === "Pending"
          ? `<button class="btn ghost" data-action="approve-report" data-report="${r.id}">Approve</button>`
          : canApprove && r.status === "Approved"
            ? `<button class="btn danger" data-action="archive-report" data-report="${r.id}">Archive</button>`
            : "-";
        const fileCell = canViewStaffSubmissions && r.fileData
          ? `<a href="${r.fileData}" download="${escapeAttr(r.fileName || `${r.id}.pdf`)}">Download</a>`
          : r.fileDataStripped
            ? `<span class="cloud-badge">File stored in cloud</span>`
            : "-";
        return `<tr>
          <td>${r.id}</td>
          <td>${r.title}</td>
          <td>${r.submittedBy}</td>
          <td>${r.status}</td>
          <td>${formatDateTime(r.submittedAt)}</td>
          <td>${r.approvedBy || "-"}</td>
          <td>${r.caseId || "-"}</td>
          <td>${fileCell}</td>
          <td>${action}</td>
        </tr>`;
      })
      .join("") || `<tr><td colspan="9" class="empty">No pending staff reports.</td></tr>`;

    reportTable.querySelectorAll("[data-action='approve-report']").forEach((button) => {
      button.addEventListener("click", () => {
        const report = state.staffReports.find((item) => item.id === button.dataset.report);
        if (!report || !canApproveStaffReports(getCurrentUser())) {
          return;
        }
        report.status = "Approved";
        report.approvedBy = getCurrentUser().name;
        report.approvedAt = nowISO();
        report.updatedAt = report.approvedAt;
        if (report.generatedFromCase) {
          report.archivedAt = report.approvedAt;
          report.archivedBy = getCurrentUser().name;
        } else {
          report.expiresAt = addDaysISO(report.approvedAt, 5);
        }
        notifyUserByUsername(
          report.submittedByUsername,
          `Your report ${report.id} was approved by ${getCurrentUser().name}.`
        );
        addActivity("REPORT", `Staff report approved: ${report.id}`, getCurrentUser().name);
        saveState();
        if (isSyncEnabled()) {
          pushToServer().catch(() => {
            // Poll sync will retry.
          });
        }
        renderApp();
      });
    });

    reportTable.querySelectorAll("[data-action='archive-report']").forEach((button) => {
      button.addEventListener("click", () => {
        const reportId = String(button.dataset.report || "");
        const current = getCurrentUser();
        if (!reportId || !canApproveStaffReports(current)) {
          return;
        }
        const report = state.staffReports.find((item) => item.id === reportId);
        if (!report) {
          return;
        }
        report.archivedAt = nowISO();
        report.archivedBy = current.name;
        report.updatedAt = report.archivedAt;
        addActivity("REPORT", `Approved report archived: ${reportId}`, current.name);
        saveState();
        if (isSyncEnabled()) {
          pushToServer().catch(() => {
            // Poll sync will retry.
          });
        }
        renderApp();
      });
    });
    }
  }

  const assignmentTable = document.getElementById("assignmentTable");
  if (assignmentTable) {
    if (!canViewStaffSubmissions) {
      assignmentTable.innerHTML = `<tr><td colspan="8" class="empty">Submitted assignments are visible only to Maxwel Papai and Prof Susannah.</td></tr>`;
    } else {
    assignmentTable.innerHTML = state.assignmentSubmissions
      .filter((a) => !a.deletedAt)
      .slice()
      .sort((a, b) => String(b.submittedAt || "").localeCompare(String(a.submittedAt || "")))
      .map((a) => {
        const approveAction = canApprove
          && a.status === "Pending"
          ? `<button class="btn ghost" data-action="approve-assignment" data-assignment="${a.id}">Approve</button>`
          : canManage && String(user.username || "").toLowerCase() === "maxwel.papai" && a.status === "Approved"
            ? `<button class="btn danger" data-action="delete-assignment" data-assignment="${a.id}">Delete</button>`
            : "-";
        return `<tr>
          <td>${a.id}</td>
          <td>${a.title}${a.caseId ? ` (${a.caseId})` : ""}</td>
          <td>${a.submittedBy}</td>
          <td>${a.status}</td>
          <td>${formatDateTime(a.submittedAt)}</td>
          <td>${a.approvedBy || "-"}</td>
          <td>${a.fileData
            ? `<a href="${a.fileData}" download="${a.fileName || "assignment.pdf"}">Download PDF</a>`
            : a.fileDataStripped
              ? `<span class="cloud-badge">File stored in cloud</span>`
              : "-"}</td>
          <td>${approveAction}</td>
        </tr>`;
      })
      .join("") || `<tr><td colspan="8" class="empty">No assignments submitted.</td></tr>`;

    assignmentTable.querySelectorAll("[data-action='approve-assignment']").forEach((button) => {
      button.addEventListener("click", () => {
        const assignment = state.assignmentSubmissions.find((item) => item.id === button.dataset.assignment);
        if (!assignment || !canApproveStaffReports(getCurrentUser())) {
          return;
        }
        assignment.status = "Approved";
        assignment.approvedBy = getCurrentUser().name;
        assignment.approvedAt = nowISO();
        assignment.updatedAt = assignment.approvedAt;
        notifyUserByUsername(
          assignment.submittedByUsername,
          `Your assignment ${assignment.id} was approved by ${getCurrentUser().name}.`
        );
        addActivity("ASSIGNMENT", `Assignment approved: ${assignment.id}`, getCurrentUser().name);
        saveState();
        if (isSyncEnabled()) {
          pushToServer().catch(() => {
            // Poll sync will retry.
          });
        }
        renderApp();
      });
    });

    assignmentTable.querySelectorAll("[data-action='delete-assignment']").forEach((button) => {
      button.addEventListener("click", () => {
        const assignmentId = String(button.dataset.assignment || "");
        const current = getCurrentUser();
        if (!assignmentId || String(current?.username || "").toLowerCase() !== "maxwel.papai") {
          return;
        }
        const assignment = state.assignmentSubmissions.find((item) => item.id === assignmentId);
        if (!assignment) {
          return;
        }
        assignment.deletedAt = nowISO();
        assignment.updatedAt = assignment.deletedAt;
        addActivity("ASSIGNMENT", `Approved assignment deleted: ${assignmentId}`, current.name);
        saveState();
        if (isSyncEnabled()) {
          pushToServer().catch(() => {
            // Poll sync will retry.
          });
        }
        renderApp();
      });
    });
    }
  }

  const adminSection = document.getElementById("userAdminSection");
  if (adminSection) {
    if (adminMenuUser) {
      adminSection.hidden = adminFeatureView !== "twofaDirectory";
    } else {
      adminSection.hidden = !canManage;
    }
  }

  const resetUserSelect = document.getElementById("passwordResetUser");
  if (resetUserSelect && canManage) {
    const adminUser = getCurrentUser();
    resetUserSelect.innerHTML = `<option value="">Select user</option>` + state.users
      .filter((u) => u.id !== adminUser.id)
      .map((u) => `<option value="${u.id}">${u.name} (${u.username})</option>`)
      .join("");
  }

  const userEmailTable = document.getElementById("userEmailTable");
  if (userEmailTable && canManage) {
    userEmailTable.innerHTML = state.users
      .slice()
      .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")))
      .map((u) => `<tr>
        <td>${u.name}</td>
        <td>${u.username}</td>
        <td><input type="email" data-email-user="${u.id}" value="${String(u.email || "")}" /></td>
        <td data-2fa-status="${u.id}">${u.twoFactorLocked ? "Locked" : "Active"}</td>
        <td>
          <button class="btn ghost" type="button" data-action="save-user-email" data-user="${u.id}">Save Email</button>
          <button class="btn ghost" type="button" data-action="unlock-2fa" data-user="${u.id}" ${u.twoFactorLocked ? "" : "disabled"}>Unlock 2FA</button>
        </td>
      </tr>`)
      .join("");

    userEmailTable.querySelectorAll("[data-action='save-user-email']").forEach((button) => {
      button.addEventListener("click", () => {
        const current = getCurrentUser();
        if (!canManageUsers(current)) {
          return;
        }
        const userId = String(button.dataset.user || "");
        const input = userEmailTable.querySelector(`[data-email-user='${userId}']`);
        if (!(input instanceof HTMLInputElement)) {
          return;
        }
        const email = String(input.value || "").trim().toLowerCase();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          alert("Enter a valid email address.");
          return;
        }
        const target = state.users.find((u) => u.id === userId);
        if (!target) {
          return;
        }
        target.email = email;
        addActivity("USER", `2FA email updated for ${target.username}`, current.name);
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        saveState();
        renderApp();
      });
    });

    userEmailTable.querySelectorAll("[data-action='unlock-2fa']").forEach((button) => {
      button.addEventListener("click", () => {
        const current = getCurrentUser();
        if (!canManageUsers(current)) {
          return;
        }
        const userId = String(button.dataset.user || "");
        const target = state.users.find((u) => u.id === userId);
        if (!target) {
          return;
        }
        target.twoFactorLocked = false;
        target.updatedAt = nowISO();
        addActivity("USER", `2FA unlocked for ${target.username}`, current.name);
        notifyUserByUsername(target.username, "Your 2FA access was reset. You can try signing in again.");
        const statusCell = userEmailTable.querySelector(`[data-2fa-status='${userId}']`);
        if (statusCell instanceof HTMLElement) {
          statusCell.textContent = "Active";
        }
        if (button instanceof HTMLButtonElement) {
          button.disabled = true;
        }
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        saveState();
        renderApp();
      });
    });
  }

  const activityTable = document.getElementById("activityTable");
  const activitySeeMoreBtn = document.getElementById("activitySeeMore");
  const activityNote = document.getElementById("activityRestrictedNote");
  if (reportArchiveSection) {
    const canViewArchive = canAccessReportArchive(user);
    const archiveStatus = getArchiveAccessStatus(user);
    const archiveRequestPanel = document.getElementById("archiveRequestPanel");
    const archiveAccessNote = document.getElementById("archiveAccessNote");
    const requestArchiveAccessBtn = document.getElementById("requestArchiveAccessBtn");
    const archiveRequestAdminPanel = document.getElementById("archiveRequestAdminPanel");
    const archiveRequestTable = document.getElementById("archiveRequestTable");
    const archivedReportTable = document.getElementById("archivedReportTable");

    reportArchiveSection.hidden = false;
    if (archiveRequestPanel) {
      archiveRequestPanel.hidden = canApprove;
    }
    if (archiveAccessNote) {
      archiveAccessNote.textContent = canViewArchive
        ? "Archive access granted."
        : archiveStatus === "Pending"
          ? "Your archive access request is pending approval."
          : archiveStatus === "Expired"
            ? "Your archive access has expired after 20 minutes. Request access again if needed."
          : archiveStatus === "Denied"
            ? "Your archive access request was denied. You can request again."
            : "Archived reports are restricted. Request permission to access them.";
    }
    if (requestArchiveAccessBtn) {
      requestArchiveAccessBtn.hidden = canApprove || archiveStatus === "Pending";
      requestArchiveAccessBtn.onclick = () => {
        const current = getCurrentUser();
        const purposeInput = document.getElementById("archiveRequestPurpose");
        const detailsInput = document.getElementById("archiveRequestDetails");
        if (!current) {
          return;
        }
        const requestedPurpose = String(purposeInput?.value || "").trim();
        const requestedDetails = String(detailsInput?.value || "").trim();
        if (!requestedPurpose || !requestedDetails) {
          return;
        }
        state.archiveAccessRequests.push({
          id: `ARC-${String(Date.now()).slice(-6)}`,
          requestedBy: current.name,
          requestedByUsername: current.username,
          requestedPurpose,
          requestedDetails,
          grantedScope: "",
          grantedCounty: "",
          status: "Pending",
          requestedAt: nowISO(),
          updatedAt: nowISO(),
          resolvedBy: "",
          expiresAt: ""
        });
        notifyUserByUsername("maxwel.papai", `${current.name} requested access to archived staff reports.`);
        notifyUserByUsername("susannah.leppanen", `${current.name} requested access to archived staff reports.`);
        addActivity("REPORT", `Archive access requested by ${current.username}`, current.name);
        if (detailsInput) detailsInput.value = "";
        if (purposeInput) purposeInput.value = "";
        saveState();
        renderApp();
      };
    }

    if (archiveRequestAdminPanel) {
      archiveRequestAdminPanel.hidden = !canApprove;
    }
    if (archiveRequestTable && canApprove) {
      const requests = (state.archiveAccessRequests || [])
        .slice()
        .sort((a, b) => String(b.requestedAt || "").localeCompare(String(a.requestedAt || "")));
      archiveRequestTable.innerHTML = requests
        .map((item) => {
          const reviewRow = item.status === "Pending" && archiveRequestReviewId === item.id
            ? `<tr class="folder-row">
                <td colspan="9">
                  <div class="form-grid">
                    <label>Sharing Scope
                      <select data-archive-scope="${item.id}">
                        <option value="specific">Share Exact Requested Information</option>
                        <option value="folder">Share County Folder</option>
                      </select>
                    </label>
                    <label>County To Share
                      <input data-archive-county="${item.id}" value="${escapeAttr(item.grantedCounty || "")}" placeholder="e.g. Nairobi County" />
                    </label>
                    <button class="btn primary" type="button" data-action="confirm-archive-review" data-archive-request="${item.id}">Approve Request</button>
                  </div>
                </td>
              </tr>`
            : "";
          return `<tr>
          <td>${item.id}</td>
          <td>${item.requestedBy}</td>
          <td>${item.requestedPurpose || "-"}</td>
          <td>${item.requestedDetails || "-"}</td>
          <td>${item.status}</td>
          <td>${formatDateTime(item.requestedAt)}</td>
          <td>${formatDateTime(item.expiresAt)}</td>
          <td>${item.resolvedBy || "-"}</td>
          <td>${item.status === "Pending" ? `<button class="btn ghost" type="button" data-action="review-archive-access" data-archive-request="${item.id}">Review</button> <button class="btn danger" type="button" data-action="deny-archive-access" data-archive-request="${item.id}">Deny</button>` : "-"}</td>
        </tr>${reviewRow}`;
        })
        .join("") || `<tr><td colspan="9" class="empty">No archive access requests.</td></tr>`;

      archiveRequestTable.querySelectorAll("[data-action='review-archive-access']").forEach((button) => {
        button.addEventListener("click", () => {
          archiveRequestReviewId = String(button.getAttribute("data-archive-request") || "");
          renderApp();
        });
      });

      archiveRequestTable.querySelectorAll("[data-action='confirm-archive-review']").forEach((button) => {
        button.addEventListener("click", () => {
          const item = state.archiveAccessRequests.find((req) => req.id === button.getAttribute("data-archive-request"));
          const current = getCurrentUser();
          if (!item || !canApproveStaffReports(current)) {
            return;
          }
          const scopeInput = archiveRequestTable.querySelector(`[data-archive-scope='${item.id}']`);
          const countyInput = archiveRequestTable.querySelector(`[data-archive-county='${item.id}']`);
          item.grantedScope = String(scopeInput?.value || "specific");
          item.grantedCounty = normalizeCounty(String(countyInput?.value || "").trim());
          item.status = "Approved";
          item.resolvedBy = current.name;
          item.updatedAt = nowISO();
          item.expiresAt = new Date(Date.now() + 20 * 60 * 1000).toISOString();
          archiveRequestReviewId = "";
          notifyUserByUsername(item.requestedByUsername, `Your archive access request was approved by ${current.name} for 20 minutes.`);
          saveState();
          renderApp();
        });
      });

      archiveRequestTable.querySelectorAll("[data-action='deny-archive-access']").forEach((button) => {
        button.addEventListener("click", () => {
          const item = state.archiveAccessRequests.find((req) => req.id === button.getAttribute("data-archive-request"));
          const current = getCurrentUser();
          if (!item || !canApproveStaffReports(current)) {
            return;
          }
          item.status = "Denied";
          item.resolvedBy = current.name;
          item.updatedAt = nowISO();
          archiveRequestReviewId = "";
          notifyUserByUsername(item.requestedByUsername, `Your request to access archived staff reports was denied by ${current.name}.`);
          saveState();
          renderApp();
        });
      });
    }

    if (archivedReportTable) {
      if (!canViewArchive && !canApprove) {
        archivedReportTable.innerHTML = `<tr><td colspan="8" class="empty">Request permission to access archived reports.</td></tr>`;
      } else {
        const archiveGrant = getActiveArchiveGrant(user);
        let archivedReports = (state.staffReports || [])
          .filter((item) => item.archivedAt)
          .slice();
        let caseRecords = (state.cases || [])
          .slice()
          .map((record) => ({
            id: record.caseId,
            type: "Case Record",
            title: `Client Record ${record.caseId}`,
            submittedBy: record.source || "System",
            status: title(record.stage),
            updatedAt: record.updatedAt,
            archivedAt: record.createdAt || record.registeredAt || record.updatedAt,
            archivedBy: "System",
            countyOrigin: normalizeCounty(String(record.county || "National")),
            caseSnapshot: buildCaseArchiveSnapshot(record)
          }));
        if (!canApprove && archiveGrant) {
          archivedReports = archivedReports.filter((item) => {
            const countyMatches = !archiveGrant.grantedCounty || getReportOriginCounty(item) === archiveGrant.grantedCounty;
            if (archiveGrant.grantedScope === "folder") {
              return countyMatches;
            }
            const haystack = [
              item.id,
              item.title,
              item.details,
              item.caseId,
              item.caseSnapshot?.caseId,
              item.caseSnapshot?.clientName,
              item.caseSnapshot?.county,
              item.caseSnapshot?.facility,
              item.caseSnapshot?.location
            ]
              .map((value) => String(value || "").toLowerCase())
              .join(" ");
            return countyMatches && haystack.includes(String(archiveGrant.requestedDetails || "").trim().toLowerCase());
          });
          caseRecords = caseRecords.filter((item) => {
            const countyMatches = !archiveGrant.grantedCounty || getReportOriginCounty(item) === archiveGrant.grantedCounty;
            if (archiveGrant.grantedScope === "folder") {
              return countyMatches;
            }
            const haystack = [
              item.id,
              item.title,
              item.caseSnapshot?.caseId,
              item.caseSnapshot?.clientName,
              item.caseSnapshot?.county,
              item.caseSnapshot?.facility,
              item.caseSnapshot?.location,
              item.caseSnapshot?.caregiver,
              item.caseSnapshot?.source
            ]
              .map((value) => String(value || "").toLowerCase())
              .join(" ");
            return countyMatches && haystack.includes(String(archiveGrant.requestedDetails || "").trim().toLowerCase());
          });
        }
        const byCounty = new Map();
        [...caseRecords, ...archivedReports].forEach((item) => {
          const county = getReportOriginCounty(item) || "Unassigned";
          if (!byCounty.has(county)) {
            byCounty.set(county, []);
          }
          byCounty.get(county).push(item);
        });
        const countyBlocks = Array.from(byCounty.entries())
          .sort((a, b) => String(a[0]).localeCompare(String(b[0])))
          .map(([county, reports]) => {
            const isFolderOpen = canApprove ? !!archiveFolderOpenState[county] : true;
            const rows = reports
              .slice()
              .sort((a, b) => getReportArchiveSortTime(b).localeCompare(getReportArchiveSortTime(a)))
              .map((item) => {
                const snapshot = item.caseSnapshot;
                const details = snapshot
                  ? `${snapshot.caseId} | ${snapshot.clientName || "Client hidden"} | ${snapshot.county} | ${snapshot.facility || "-"} | ${title(snapshot.stage)} | ${title(snapshot.severity)} | ${snapshot.location || "-"}`
                  : item.caseId
                    ? `${item.caseId} | No stored case snapshot`
                    : "General report";
                return `<tr>
                  <td>${item.id}</td>
                  <td>${item.type || (item.generatedFromCase ? "Generated Case Report" : "Staff Report")}</td>
                  <td>${item.title}</td>
                  <td>${item.submittedBy}</td>
                  <td>${item.status}</td>
                  <td>${formatDateTime(item.archivedAt || item.updatedAt || item.submittedAt)}</td>
                  <td>${item.archivedBy || "-"}</td>
                  <td>${details}</td>
                </tr>`;
              })
              .join("");
            return `<tr class="folder-row"><td colspan="8"><button type="button" class="btn ghost" data-archive-folder="${county}"><strong>${county}</strong></button></td></tr>${isFolderOpen ? rows : ""}`;
          })
          .join("");
        archivedReportTable.innerHTML = countyBlocks || `<tr><td colspan="8" class="empty">No archived reports.</td></tr>`;
        if (canApprove) {
          archivedReportTable.querySelectorAll("[data-archive-folder]").forEach((button) => {
            button.addEventListener("click", () => {
              const county = String(button.getAttribute("data-archive-folder") || "");
              archiveFolderOpenState[county] = !archiveFolderOpenState[county];
              renderApp();
            });
          });
        }
      }
    }
  }

  if (!canManage) {
    if (activityTable) {
      activityTable.innerHTML = `<tr><td colspan="5" class="empty">Restricted.</td></tr>`;
    }
    if (activityNote) {
      activityNote.hidden = false;
    }
    if (activitySeeMoreBtn) {
      activitySeeMoreBtn.hidden = true;
    }
    if (userEmailTable) {
      userEmailTable.innerHTML = `<tr><td colspan="5" class="empty">Restricted.</td></tr>`;
    }
    return;
  }

  if (activityNote) {
    activityNote.hidden = true;
  }

  if (activityTable) {
    const sortedActivity = state.activity
      .slice()
      .sort((a, b) => b.ts.localeCompare(a.ts))
    const showAll = activitySeeMoreBtn?.dataset.expanded === "1";
    const visibleActivity = showAll ? sortedActivity : sortedActivity.slice(0, 5);
    if (activitySeeMoreBtn) {
      activitySeeMoreBtn.hidden = sortedActivity.length <= 5;
      activitySeeMoreBtn.textContent = showAll ? "Show Less" : "See More";
      activitySeeMoreBtn.onclick = () => {
        activitySeeMoreBtn.dataset.expanded = showAll ? "0" : "1";
        renderApp();
      };
    }
    activityTable.innerHTML = visibleActivity
      .map((entry) => `<tr><td>${formatDateTime(entry.ts)}</td><td>${entry.caseId}</td><td>${entry.action}</td><td>${entry.user}</td><td>${entry.location || "-"}</td></tr>`)
      .join("") || `<tr><td colspan="5" class="empty">No activity yet.</td></tr>`;
  }

}

function handleLogin(event) {
  event.preventDefault();
  if (pendingTwoFactor) {
    handleVerifyTwoFactor();
    return;
  }
  const formData = new FormData(loginForm);
  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "").trim();
  const captchaValue = String(formData.get("captchaAnswer") || "").trim();

  if (failedLoginAttempts > 0) {
    if (!captchaExpected || captchaValue === "" || Number(captchaValue) !== captchaExpected) {
      loginError.textContent = "Captcha failed. Please solve the security check.";
      loginError.hidden = false;
      if (loginSuccess) loginSuccess.hidden = true;
      createCaptcha();
      return;
    }
  }

  const user = state.users.find((item) => item.username === username);
  if (user && user.active === false) {
    loginError.hidden = false;
    loginError.textContent = "Your account is deactivated. Contact system administrator.";
    if (loginSuccess) loginSuccess.hidden = true;
    return;
  }
  const validPassword = !!user && itemPasswordMatches(user, password);
  if (!validPassword) {
    failedLoginAttempts += 1;
    ensureCaptchaEnabled();
    loginError.hidden = false;
    loginError.textContent = "Invalid username or password.";
    if (loginSuccess) loginSuccess.hidden = true;
    return;
  }

  const registeredEmail = String(user.email || "").trim().toLowerCase();
  if (!registeredEmail) {
    failedLoginAttempts += 1;
    ensureCaptchaEnabled();
    loginError.hidden = false;
    loginError.textContent = "Your account has no 2FA email configured. Contact Maxwel or Steve.";
    if (loginSuccess) loginSuccess.hidden = true;
    return;
  }
  if (user.twoFactorLocked) {
    if (canManageUsers(user)) {
      user.twoFactorLocked = false;
      addActivity("USER", `2FA auto-unlocked for ${user.username}`, "System");
      saveState();
    } else {
    loginError.hidden = false;
    loginError.textContent = "2FA is locked for this account. Contact Maxwel Papai or Steve Wafula for reset.";
    if (loginSuccess) loginSuccess.hidden = true;
    return;
    }
  }

  failedLoginAttempts = 0;
  captchaExpected = null;
  if (captchaWrap) captchaWrap.hidden = true;
  if (captchaAnswer) captchaAnswer.value = "";
  loginError.hidden = true;
  if (loginSuccess) loginSuccess.hidden = true;
  beginTwoFactorChallenge(user);
}

function itemPasswordMatches(user, typedPassword) {
  return String(user.password || "") === String(typedPassword || "");
}

function handleLogout() {
  state.sessionUserId = null;
  pendingTwoFactor = null;
  setTwoFactorMode(false);
  saveState();
  renderApp();
}

async function beginTwoFactorChallenge(user) {
  if (user.twoFactorLocked) {
    loginError.hidden = false;
    loginError.textContent = "2FA is locked for this account. Contact Maxwel Papai or Steve Wafula for reset.";
    if (loginSuccess) loginSuccess.hidden = true;
    return;
  }

  const code = generateTwoFactorCode();
  pendingTwoFactor = {
    userId: user.id,
    code,
    email: String(user.email || "").trim().toLowerCase(),
    expiresAt: Date.now() + 10 * 60 * 1000,
    attempts: 0,
    requestCount: 1
  };
  persistPendingTwoFactor();

  setTwoFactorMode(true, pendingTwoFactor.email);
  loginError.hidden = true;
  if (loginSuccess) loginSuccess.hidden = true;

  const sent = await sendTwoFactorCodeEmail(user, code);
  if (!sent.ok) {
    persistPendingTwoFactor();
    setTwoFactorMode(true, pendingTwoFactor.email);
    loginError.hidden = false;
    loginError.textContent = `${sent.message || "Unable to send verification code."} You can stay on this page and try Resend Code.`;
    if (loginSuccess) loginSuccess.hidden = true;
    return;
  }
  if (sent.demo && loginSuccess) {
    loginSuccess.textContent = sent.message || `Demo mode: use verification code ${code}.`;
    loginSuccess.hidden = false;
  }
}

function generateTwoFactorCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function setTwoFactorMode(enabled, email) {
  if (loginPrimaryFields) {
    loginPrimaryFields.hidden = enabled;
  }
  if (twoFactorWrap) {
    twoFactorWrap.hidden = !enabled;
  }
  if (loginSubmitBtn) {
    loginSubmitBtn.hidden = enabled;
  }
  if (twoFactorEmailInput && enabled && !twoFactorEmailInput.value) {
    twoFactorEmailInput.value = "";
    twoFactorEmailInput.placeholder = email ? maskEmailProvider(email) : "........@gmail.com";
  }
  if (twoFactorCodeInput && !enabled) {
    twoFactorCodeInput.value = "";
  }
  if (twoFactorEmailInput && !enabled) {
    twoFactorEmailInput.value = "";
  }
}

async function handleVerifyTwoFactor() {
  if (!pendingTwoFactor) {
    loginError.hidden = false;
    loginError.textContent = "No verification session found. Sign in again.";
    if (loginSuccess) loginSuccess.hidden = true;
    setTwoFactorMode(false);
    return;
  }

  const enteredCode = String(twoFactorCodeInput?.value || "").trim();
  const enteredEmail = String(twoFactorEmailInput?.value || "").trim().toLowerCase();
  if (!/^\d{4}$/.test(enteredCode)) {
    loginError.hidden = false;
    loginError.textContent = "Enter the 4-digit verification code sent to your email.";
    if (loginSuccess) loginSuccess.hidden = true;
    return;
  }
  if (!enteredEmail || enteredEmail !== pendingTwoFactor.email) {
    loginError.hidden = false;
    loginError.textContent = "2FA email does not match your registered account email.";
    if (loginSuccess) loginSuccess.hidden = true;
    return;
  }

  if (Date.now() > pendingTwoFactor.expiresAt) {
    pendingTwoFactor = null;
    persistPendingTwoFactor();
    setTwoFactorMode(false);
    loginError.hidden = false;
    loginError.textContent = "2FA code expired. Sign in again to receive a new code.";
    if (loginSuccess) loginSuccess.hidden = true;
    return;
  }

  if (enteredCode !== pendingTwoFactor.code) {
    pendingTwoFactor.attempts += 1;
    loginError.hidden = false;
    loginError.textContent = "Invalid verification code.";
    if (loginSuccess) loginSuccess.hidden = true;
    if (pendingTwoFactor.attempts >= 5) {
      pendingTwoFactor = null;
      persistPendingTwoFactor();
      setTwoFactorMode(false);
      loginError.textContent = "Too many failed attempts. Sign in again.";
    }
    return;
  }

  const user = state.users.find((u) => u.id === pendingTwoFactor.userId);
  if (!user) {
    pendingTwoFactor = null;
    setTwoFactorMode(false);
    loginError.hidden = false;
    loginError.textContent = "Account not found. Try signing in again.";
    if (loginSuccess) loginSuccess.hidden = true;
    return;
  }

  state.sessionUserId = user.id;
  pendingTwoFactor = null;
  persistPendingTwoFactor();
  loginError.hidden = true;
  postLoginSuccessMessage = "Verification successful.";
  runAppointmentAutomation({ allowNotifications: true });
  touchDeviceHeartbeat({ kind: "login" });
  saveState();
  if (loginSuccess) {
    loginSuccess.textContent = "Login successful.";
    loginSuccess.hidden = false;
  }
  setTwoFactorMode(false);
  setTimeout(() => {
    renderApp();
    loginForm.reset();
    if (loginSuccess) loginSuccess.hidden = true;
  }, 320);
}

async function handleResendTwoFactor() {
  if (!pendingTwoFactor) {
    loginError.hidden = false;
    loginError.textContent = "No verification session found. Sign in again.";
    if (loginSuccess) loginSuccess.hidden = true;
    setTwoFactorMode(false);
    return;
  }
  const user = state.users.find((u) => u.id === pendingTwoFactor.userId);
  if (!user) {
    pendingTwoFactor = null;
    persistPendingTwoFactor();
    setTwoFactorMode(false);
    loginError.hidden = false;
    loginError.textContent = "Account not found. Sign in again.";
    if (loginSuccess) loginSuccess.hidden = true;
    return;
  }
  const enteredEmail = String(twoFactorEmailInput?.value || "").trim().toLowerCase();
  if (!enteredEmail || enteredEmail !== pendingTwoFactor.email) {
    loginError.hidden = false;
    loginError.textContent = "Enter your registered email before requesting another OTP.";
    if (loginSuccess) loginSuccess.hidden = true;
    return;
  }
  if (user.twoFactorLocked) {
    pendingTwoFactor = null;
    persistPendingTwoFactor();
    setTwoFactorMode(false);
    loginError.hidden = false;
    loginError.textContent = "2FA is locked for this account. Contact Maxwel Papai or Steve Wafula for reset.";
    if (loginSuccess) loginSuccess.hidden = true;
    return;
  }
  const nextRequestCount = Number(pendingTwoFactor.requestCount || 1) + 1;
  if (nextRequestCount > MAX_OTP_REQUESTS_PER_ATTEMPT) {
    user.twoFactorLocked = true;
    pendingTwoFactor = null;
    persistPendingTwoFactor();
    setTwoFactorMode(false);
    addActivity("USER", `2FA locked after OTP request limit for ${user.username}`, "System");
    saveState();
    loginError.hidden = false;
    loginError.textContent = "OTP request limit reached (4). Contact Maxwel Papai or Steve Wafula for reset.";
    if (loginSuccess) loginSuccess.hidden = true;
    return;
  }
  const code = generateTwoFactorCode();
  pendingTwoFactor.code = code;
  pendingTwoFactor.expiresAt = Date.now() + 10 * 60 * 1000;
  pendingTwoFactor.attempts = 0;
  pendingTwoFactor.requestCount = nextRequestCount;
  persistPendingTwoFactor();
  const sent = await sendTwoFactorCodeEmail(user, code);
  if (!sent.ok) {
    loginError.hidden = false;
    loginError.textContent = sent.message || "Unable to resend verification code.";
    if (loginSuccess) loginSuccess.hidden = true;
    return;
  }
  loginError.hidden = true;
  if (loginSuccess) {
    loginSuccess.hidden = false;
    loginSuccess.textContent = sent.demo ? (sent.message || `Demo mode: use verification code ${code}.`) : "Verification code sent.";
  }
}

function handleCancelTwoFactor() {
  pendingTwoFactor = null;
  persistPendingTwoFactor();
  setTwoFactorMode(false);
  loginError.hidden = true;
  if (loginSuccess) loginSuccess.hidden = true;
}

function toggleHelpMenu(menu) {
  if (!menu) {
    return;
  }
  menu.hidden = !menu.hidden;
}

function toggleProfileMenu() {
  if (!profileMenu) {
    return;
  }
  profileMenu.hidden = !profileMenu.hidden;
}

function openHelpContact(contact) {
  const key = String(contact || "").toLowerCase();
  if (key === "steve") {
    openWhatsAppHelpSteve();
    return;
  }
  openWhatsAppHelp();
}

function openWhatsAppHelp() {
  const url = makeWhatsAppUrl("254708607922", "Am Max how may i help?");
  const opened = window.open(url, "_blank", "noopener");
  if (!opened) {
    window.location.href = url;
  }
}

function openWhatsAppHelpSteve() {
  const url = makeWhatsAppUrl("254700748909", "hello am steve how can i help");
  const opened = window.open(url, "_blank", "noopener");
  if (!opened) {
    window.location.href = url;
  }
}

function makeWhatsAppUrl(phone, message) {
  const normalized = normalizeWhatsAppNumber(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

function normalizeWhatsAppNumber(value) {
  const digits = String(value || "").replace(/[^\d]/g, "");
  if (!digits) {
    return "";
  }
  if (digits.startsWith("00")) {
    return digits.slice(2);
  }
  if (digits.startsWith("0")) {
    return `254${digits.slice(1)}`;
  }
  return digits;
}

function openWhatsAppLink(phone, message) {
  const normalized = normalizeWhatsAppNumber(phone);
  if (!normalized) {
    return false;
  }
  const url = makeWhatsAppUrl(normalized, message);
  const opened = window.open(url, "_blank", "noopener");
  if (!opened) {
    window.location.href = url;
  }
  return true;
}

async function sendWhatsAppMessage(phone, message) {
  const normalized = normalizeWhatsAppNumber(phone);
  const text = String(message || "").trim();
  if (!normalized || !text) {
    return { ok: false, mode: "none", message: "Missing WhatsApp recipient or message." };
  }
  if (isStaticDemoMode()) {
    return {
      ok: true,
      mode: "demo",
      disabled: true,
      message: "Automated WhatsApp delivery is disabled in GitHub demo mode."
    };
  }
  const cfg = window.NEPAS_WHATSAPP || {};
  const provider = String(cfg.provider || "").trim().toLowerCase();
  const apiUrl = String(cfg.apiUrl || "").trim();
  const canUseWebhook = provider === "twilio-webhook" && apiUrl && !String(window.location.protocol || "").startsWith("file");
  if (canUseWebhook) {
    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: `whatsapp:${normalized}`,
          message: text
        })
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        return { ok: true, mode: "twilio-webhook", sid: String(data.sid || ""), status: String(data.status || "") };
      }
      return { ok: false, mode: "twilio-webhook", message: String(data.error || `Webhook returned ${response.status}`) };
    } catch (error) {
      // Fall back to the direct WhatsApp link if the local/server webhook is unavailable.
    }
  }
  return {
    ok: openWhatsAppLink(normalized, text),
    mode: "link"
  };
}

function readScreeningFromForm(formData) {
  return {
    communication: Number(formData.get("screenComm") || 0),
    behavior: Number(formData.get("screenBehavior") || 0),
    function: Number(formData.get("screenFunction") || 0),
    caregiver: Number(formData.get("screenCaregiver") || 0)
  };
}

function countTrueValues(values) {
  return values.reduce((sum, value) => sum + (value ? 1 : 0), 0);
}

function scoreFromWeightedDomain(weight, maxWeight) {
  const safeWeight = Number(weight || 0);
  const safeMax = Number(maxWeight || 0);
  if (!Number.isFinite(safeWeight) || !Number.isFinite(safeMax) || safeWeight <= 0 || safeMax <= 0) {
    return 0;
  }
  const ratio = safeWeight / safeMax;
  if (ratio < 0.25) {
    return 1;
  }
  if (ratio < 0.55) {
    return 2;
  }
  return 3;
}

function totalScreeningScore(screening) {
  const values = [
    Number(screening?.communication || 0),
    Number(screening?.behavior || 0),
    Number(screening?.function || 0),
    Number(screening?.caregiver || 0)
  ];
  if (values.some((n) => !Number.isFinite(n) || n < 0 || n > 3)) {
    return 0;
  }
  return values.reduce((sum, n) => sum + n, 0);
}

function calculateAgeFromDob(dateOfBirth) {
  const dob = new Date(String(dateOfBirth || ""));
  if (Number.isNaN(dob.getTime())) {
    return NaN;
  }
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDelta = today.getMonth() - dob.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age;
}

function deriveSeverityFromComposite(screeningScore, clinicalScore) {
  const composite = Number(screeningScore || 0) + Number(clinicalScore || 0);
  if (composite >= 12) {
    return "severe";
  }
  if (composite >= 7) {
    return "moderate";
  }
  return "mild";
}

function recommendationForSeverity(severity) {
  if (severity === "mild") {
    return "Community Support";
  }
  if (severity === "moderate") {
    return "Structured Intervention";
  }
  return "Escalation Triggered - Direct External Referral";
}

function riskLabel(score) {
  const n = Number(score || 0);
  if (n >= 3) return "High Risk";
  if (n === 2) return "Moderate Risk";
  if (n === 1) return "Mild Risk";
  return "Normal";
}

function buildScreeningInsights(screening) {
  const communication = Number(screening?.communication || 0);
  const social = Number(screening?.behavior || 0);
  const motor = Number(screening?.function || 0);

  let condition = "other";
  let recommendation = "Continue screening and developmental milestone monitoring, with routine follow-up.";
  if (communication >= 2 && social >= 2) {
    condition = "autism";
    recommendation = "Proceed to comprehensive neurodevelopmental assessment and document findings for the care plan.";
  } else if (communication >= 2) {
    condition = "speech";
    recommendation = "Proceed to comprehensive developmental assessment and consider speech-language evaluation as part of the plan.";
  } else if (social >= 2 && motor <= 1) {
    condition = "adhd";
    recommendation = "Proceed to comprehensive clinical assessment and build a structured behavior support plan with caregiver guidance.";
  }

  return {
    communicationRisk: riskLabel(communication),
    socialRisk: riskLabel(social),
    motorRisk: riskLabel(motor),
    condition,
    recommendation
  };
}

function getInitialAssessmentTrack(screening) {
  const communication = Number(screening?.communication || 0);
  const behavior = Number(screening?.behavior || 0);
  const dailyFunction = Number(screening?.function || 0);
  if (communication >= 2 && behavior >= 2) {
    return "Social Communication Assessment Track";
  }
  if (behavior >= 2 && communication <= 1) {
    return "Attention and Behaviour Assessment Track";
  }
  if (dailyFunction >= 2 || communication >= 1 || behavior >= 1) {
    return "General Development Assessment Track";
  }
  return "General Development Assessment Track";
}

function updateIntakeAgentGatekeeper() {
  if (!intakeForm || !intakeAgentGatekeeper) {
    return true;
  }
  const formData = new FormData(intakeForm);
  const screening = readScreeningFromForm(formData);
  const suggestedTrack = getInitialAssessmentTrack(screening);
  const reasons = [];
  const dateOfBirth = String(formData.get("dateOfBirth") || "").trim();
  const phone = normalizeWhatsAppNumber(String(formData.get("contactPhone") || "").trim());
  const county = String(formData.get("county") || "").trim();
  const facility = String(formData.get("facility") || "").trim();
  const location = String(formData.get("location") || "").trim();
  const age = calculateAgeFromDob(dateOfBirth);
  const quickScoresReady = ["screenComm", "screenBehavior", "screenFunction", "screenCaregiver"]
    .every((key) => String(formData.get(key) || "").trim() !== "");

  if (!dateOfBirth || !Number.isFinite(age)) {
    reasons.push("Enter a valid date of birth.");
  } else if (age < 0) {
    reasons.push("Date of birth cannot be in the future.");
  } else if (age > 15) {
    reasons.push("Current intake-to-assessment pathway supports children aged 0-15 years only. Review the date of birth before continuing.");
  }
  if (!county || !facility || !location) {
    reasons.push("Complete county, facility, and village/location before submission.");
  }
  if (!phone || phone.length < 10) {
    reasons.push("Enter a valid caregiver contact telephone number.");
  }
  if (!quickScoresReady) {
    reasons.push("Complete the screening tool so the intake quick scores can be calculated.");
  }

  const submitBtn = intakeForm.querySelector("button[type='submit']");
  if (submitBtn instanceof HTMLButtonElement) {
    submitBtn.disabled = reasons.length > 0;
  }

  intakeAgentGatekeeper.innerHTML = `
    <h4>NEPAS Agent Gatekeeper</h4>
    <p><strong>Suggested Assessment Track:</strong> ${escapeHtml(suggestedTrack)}</p>
    <p><strong>Privacy by Design:</strong> Client names will be anonymized into the assigned Case ID on save.</p>
    ${reasons.length
      ? `<ul>${reasons.map((reason) => `<li>${escapeHtml(reason)}</li>`).join("")}</ul>`
      : `<p class="success-text">Ready to submit. Intake data passed the real-time gatekeeper checks.</p>`}
  `;
  return reasons.length === 0;
}

function setupIntakeAgentGatekeeper() {
  if (!intakeForm) {
    return;
  }
  if (intakeForm.dataset.gatekeeperBound === "1") {
    updateIntakeAgentGatekeeper();
    return;
  }
  intakeForm.dataset.gatekeeperBound = "1";
  intakeForm.addEventListener("input", updateIntakeAgentGatekeeper);
  intakeForm.addEventListener("change", updateIntakeAgentGatekeeper);
  updateIntakeAgentGatekeeper();
}

function inferCondition(caseRecord) {
  const explicit = String(caseRecord?.probableCondition || "").trim().toLowerCase();
  if (["autism", "adhd", "speech", "other"].includes(explicit)) {
    return explicit;
  }
  const recommendation = String(caseRecord?.recommendation || "").toLowerCase();
  const notes = String(caseRecord?.notes || "").toLowerCase();
  const blob = `${recommendation} ${notes}`;
  if (blob.includes("autism")) return "autism";
  if (blob.includes("adhd")) return "adhd";
  if (blob.includes("speech")) return "speech";
  return "other";
}

function maskEmailProvider(email) {
  const normalized = String(email || "").trim().toLowerCase();
  const at = normalized.indexOf("@");
  if (at < 0) {
    return "........@gmail.com";
  }
  const domain = normalized.slice(at);
  return `........${domain}`;
}

async function sendTwoFactorCodeEmail(user, code) {
  const cfg = window.NEPAS_2FA_EMAIL || {};
  const apiUrl = String(cfg.apiUrl || "").trim();
  if (!apiUrl || !shouldUseServerApi(apiUrl)) {
    return {
      ok: true,
      demo: true,
      demoCode: String(code || "").trim(),
      message: `Demo mode: use verification code ${code}.`
    };
  }
  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        toEmail: String(user.email || "").trim().toLowerCase(),
        toName: String(user.name || "Staff"),
        username: String(user.username || ""),
        subject: "NEPAS Verification Code",
        message: `Your NEPAS verification code is ${code}.`,
        verificationCode: code
      })
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      if (isStaticDemoMode()) {
        return {
          ok: true,
          demo: true,
          demoCode: String(code || "").trim(),
          message: `Demo mode: use verification code ${code}.`
        };
      }
      return {
        ok: false,
        message: `Failed to send 2FA code (${res.status}). ${body || ""}`.trim()
      };
    }
    return { ok: true };
  } catch (_) {
    if (isStaticDemoMode()) {
      return {
        ok: true,
        demo: true,
        demoCode: String(code || "").trim(),
        message: `Demo mode: use verification code ${code}.`
      };
    }
    return { ok: false, message: "Failed to reach email service. Check internet or server setup." };
  }
}

async function sendEmailJsEmail({
  toEmail,
  toName,
  username = "",
  subject = "",
  message = "",
  verificationCode = "",
  emailType = "general",
  extraParams = {}
} = {}) {
  if (EMAIL_NOTIFICATIONS_MODE === "2fa-only" && !["2fa", "discussion"].includes(String(emailType || "").trim().toLowerCase())) {
    return {
      ok: false,
      disabled: true,
      message: "Non-2FA email notifications are disabled."
    };
  }
  const cfg = window.NEPAS_2FA_EMAIL || {};
  const apiUrl = String(cfg.apiUrl || "").trim();
  if (!apiUrl || !shouldUseServerApi(apiUrl)) {
    return {
      ok: true,
      demo: true,
      disabled: true,
      message: "Email delivery is disabled in GitHub demo mode."
    };
  }

  const normalizedEmail = String(toEmail || "").trim().toLowerCase();
  if (!normalizedEmail) {
    return { ok: false, message: "Recipient email is empty." };
  }

  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        toEmail: normalizedEmail,
        toName: String(toName || "Staff"),
        username: String(username || ""),
        subject: String(subject || "").trim(),
        message: String(message || "").trim(),
        verificationCode: String(verificationCode || "").trim(),
        extraParams: {
          app_name: "NEPAS Management System",
          sent_at: formatDateTime(nowISO()),
          ...extraParams
        }
      })
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return {
        ok: false,
        message: `Failed to send email (${res.status}). ${body ? `Details: ${body}` : ""}`.trim()
      };
    }
    return { ok: true };
  } catch (error) {
    if (isStaticDemoMode()) {
      return {
        ok: true,
        demo: true,
        disabled: true,
        message: "Email delivery is disabled in GitHub demo mode."
      };
    }
    return { ok: false, message: "Failed to reach email service. Check internet or EmailJS setup." };
  }
}

function containsRestrictedNameInNarrative(text, caseRecord) {
  const value = String(text || "").trim().toLowerCase();
  if (!value) {
    return false;
  }
  const names = [
    String(caseRecord?.clientName || "").trim().toLowerCase(),
    String(caseRecord?.caregiver || "").trim().toLowerCase()
  ].filter((name) => name && name.length >= 4);
  return names.some((name) => value.includes(name));
}

function handleCreateCase(event) {
  event.preventDefault();
  const user = getCurrentUser();

  if (!hasAccess("intake")) {
    return;
  }

  let formData = new FormData(intakeForm);
  if (intakeForm.querySelector("[data-auto-derived='intake']")) {
    applyAutoDerivedIntakeScores();
    formData = new FormData(intakeForm);
  }
  if (!updateIntakeAgentGatekeeper()) {
    return;
  }
  const quickScoreFields = ["screenComm", "screenBehavior", "screenFunction", "screenCaregiver"];
  const missingAutoScores = quickScoreFields.filter((name) => String(formData.get(name) || "").trim() === "");
  if (missingAutoScores.length > 0 && intakeForm.querySelector("[data-auto-derived='intake']")) {
    alert("Complete the Screening Tool first so the intake quick scores can be calculated automatically.");
    openIntakeScreeningModal();
    return;
  }
  const sequence = String(state.sequence).padStart(4, "0");
  const caseId = `NEP-${new Date().getFullYear()}-${sequence}`;
  const registrationDateTime = String(formData.get("registrationDateTime") || "").trim();
  const registeredAt = registrationDateTime ? new Date(registrationDateTime).toISOString() : nowISO();
  const dateOfBirth = String(formData.get("dateOfBirth") || "").trim();
  const selectedCounty = normalizeCounty(String(formData.get("county") || "").trim());
  const selectedFacility = String(formData.get("facility") || "").trim();
  const selectedLocation = String(formData.get("location") || "").trim();
  const contactPhone = String(formData.get("contactPhone") || "").trim();
  const intakeTool = readIntakeScreeningToolFromForm(formData);
  const intakeScreening = readScreeningFromForm(formData);
  const intakeScreeningScore = totalScreeningScore(intakeScreening);
  const screeningInsights = buildScreeningInsights(intakeScreening);
  const assessmentTrack = getInitialAssessmentTrack(intakeScreening);
  const allowedCounties = getAllowedIntakeCounties(user);
  if (!allowedCounties.includes(selectedCounty)) {
    alert("You can only register clients within your assigned county/region.");
    return;
  }
  const allowedFacilities = getAllowedFacilitiesForCounty(selectedCounty, user);
  if (!allowedFacilities.includes(selectedFacility)) {
    alert("Select a valid facility within your assigned county/facility.");
    return;
  }
  const lockedFacility = getLockedFacilityForUser(user, selectedCounty);
  if (lockedFacility && selectedFacility !== lockedFacility) {
    alert("You can only register clients in your deployed facility.");
    return;
  }
  const allowedLocations = getLocationsForFacility(selectedFacility, selectedCounty);
  if (!allowedLocations.includes(selectedLocation)) {
    alert("Select a valid village/ward/location within the selected facility catchment area.");
    return;
  }
  const age = calculateAgeFromDob(dateOfBirth);
  if (!dateOfBirth || !Number.isFinite(age) || age < 0 || age > 15) {
    alert("Enter a valid date of birth.");
    return;
  }
  if (!isValidContactPhone(contactPhone)) {
    alert("Enter a valid contact telephone number for follow-up (9-15 digits).");
    return;
  }

	  const intakeSeverity = deriveSeverityFromComposite(intakeScreeningScore, 0);
	  // Intake screening captures early signals only. Escalation is determined after assessment.
	  const intakeRecommendation = `${screeningInsights.recommendation}`;

  const newCase = {
    caseId,
    createdByUsername: String(user?.username || "").trim().toLowerCase(),
    createdByName: String(user?.name || "").trim(),
    clientName: String(formData.get("clientName") || "").trim(),
    age,
    dateOfBirth,
    county: selectedCounty,
    facility: selectedFacility,
    location: selectedLocation,
    cluster: deriveClusterForCounty(selectedCounty),
    source: String(formData.get("source") || "").trim(),
    caregiver: String(formData.get("caregiver") || "").trim(),
    contactPhone,
    notes: String(formData.get("notes") || "").trim(),
    intakeTool,
    stage: "assessment",
	    score: null,
    severity: "none",
	    recommendation: intakeRecommendation,
    assessmentTrack,
    intakeScreening,
    screeningInsights,
    longitudinalInsight: "",
    assessmentHistory: [],
    probableCondition: screeningInsights.condition,
    intakeScreeningScore,
	    assessmentScreening: null,
	    assessmentScreeningScore: 0,
	    escalationStatus: "Not Required",
	    referralFacility: "",
	    escortStatus: "Not Applicable",
	    referralTimeline: [],
	    arrivedAt: "",
	    referralClosedAt: "",
	    reviewer: "",
	    followups: [],
    interventions: [],
    support: [],
    registeredAt,
    createdAt: registeredAt,
    updatedAt: nowISO()
  };

  state.sequence += 1;
  state.cases.push(newCase);
	  addActivity(caseId, `Case created with intake screening score ${intakeScreeningScore} (${intakeSeverity}). Automatically moved to assessment.`, user.name);

  intakeForm.reset();
  applyAutoDerivedIntakeScores();
  closeIntakeScreeningModal();
  updateIntakeAgentGatekeeper();
  clearRealtimeSuggestion("intake");
  saveState();
  renderApp();
}

function buildLongitudinalAssessmentInsight(caseRecord, currentScreening, currentScore) {
  const history = Array.isArray(caseRecord?.assessmentHistory) ? caseRecord.assessmentHistory : [];
  const now = Date.now();
  const prior = history
    .filter((item) => {
      const ts = new Date(String(item?.ts || "")).getTime();
      return Number.isFinite(ts) && now - ts >= 80 * 24 * 60 * 60 * 1000;
    })
    .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")))[0];
  if (!prior || !prior.screening) {
    return "";
  }
  const comparisons = [
    {
      label: "communication",
      prev: Number(prior.screening.communication || 0),
      curr: Number(currentScreening.communication || 0)
    },
    {
      label: "social interaction",
      prev: Number(prior.screening.behavior || 0),
      curr: Number(currentScreening.behavior || 0)
    },
    {
      label: "motor skills",
      prev: Number(prior.screening.function || 0),
      curr: Number(currentScreening.function || 0)
    }
  ];
  const lines = comparisons.map((item) => {
    if (item.curr < item.prev) return `Improvement detected in ${item.label}`;
    if (item.curr > item.prev) return `${title(item.label)} concern has increased`;
    return `${title(item.label)} has plateaued`;
  });
  const scoreDelta = Number(currentScore || 0) - Number(prior.score || 0);
  return `${lines.join("; ")}. Overall clinical score change: ${scoreDelta >= 0 ? "+" : ""}${scoreDelta} compared with the assessment from ${formatDateTime(prior.ts)}.`;
}

function buildAgentReferralDraft(caseRecord) {
  const facility = resolveReferralFacility(caseRecord, caseRecord.county, caseRecord.severity, caseRecord.probableCondition);
  return [
    `Referral Draft for ${caseRecord.caseId}`,
    `County: ${caseRecord.county}`,
    `Facility: ${caseRecord.facility || "-"}`,
    `Recommended referral destination: ${facility}`,
    `Reason for referral: High-Risk neurodevelopmental presentation requiring priority specialist review.`,
    `Prepared by NEPAS Agent for clinician review.`
  ].join("\n");
}

function buildAgentFollowupPlan(caseRecord) {
  return [
    `Follow-Up Plan Draft for ${caseRecord.caseId}`,
    `Severity: ${title(caseRecord.severity)}`,
    `Recommended next step: ${caseRecord.recommendation || "Review intervention plan."}`,
    `Suggested follow-up interval: 14 days`,
    `Caregiver contact: ${caseRecord.contactPhone || "-"}`,
    `Prepared by NEPAS Agent for clinician approval.`
  ].join("\n");
}

function handleAssessCase(event) {
  event.preventDefault();
  const user = getCurrentUser();
  let formData = new FormData(assessmentForm);
  if (assessmentForm.querySelector("[data-auto-derived='assessment']")) {
    applyAutoDerivedAssessmentScores();
    formData = new FormData(assessmentForm);
  }
  const quickScoreFields = ["screenComm", "screenBehavior", "screenFunction"];
  const missingAutoScores = quickScoreFields.filter((name) => String(formData.get(name) || "").trim() === "");
  if (missingAutoScores.length > 0 && assessmentForm.querySelector("[data-auto-derived='assessment']")) {
    alert("Complete the INAS Tool first so the assessment quick scores can be calculated automatically.");
    openAssessmentInasModal();
    return;
  }
  const caseId = String(formData.get("caseId") || "");
  const score = Number(formData.get("score") || 0);
  const notes = String(formData.get("notes") || "").trim();
  const inasTool = readInasAssessmentToolFromForm(formData);
  const assessmentScreening = readScreeningFromForm(formData);
  const assessmentScreeningScore = totalScreeningScore(assessmentScreening);
  const assessmentInsights = buildScreeningInsights(assessmentScreening);

  const c = findCase(caseId);
  if (!c || score < 1 || score > 9) {
    return;
  }
  if (containsRestrictedNameInNarrative(notes, c)) {
    alert("ODPC privacy check: remove client/caregiver names from notes and use the masked case ID only before submission.");
    return;
  }

  const severity = deriveSeverityFromComposite(assessmentScreeningScore, score);
  const recommendation = `${recommendationForSeverity(severity)} | ${assessmentInsights.recommendation}`;
  const longitudinalInsight = buildLongitudinalAssessmentInsight(c, assessmentScreening, score);

	  c.score = score;
	  c.assessedAt = nowISO();
	  c.assessedByUsername = String(user?.username || "").trim().toLowerCase();
	  c.assessedByName = String(user?.name || "").trim();
	  c.assessmentInas = inasTool;
  c.assessmentScreening = assessmentScreening;
  c.screeningInsights = assessmentInsights;
  c.probableCondition = assessmentInsights.condition;
	  c.assessmentScreeningScore = assessmentScreeningScore;
	  c.severity = severity;
  c.recommendation = recommendation;
	  c.longitudinalInsight = longitudinalInsight;
	  c.triage = buildAssessmentTriage(c, severity);
	  c.assessmentHistory = Array.isArray(c.assessmentHistory) ? c.assessmentHistory : [];
	  c.assessmentHistory.push({
	    ts: nowISO(),
	    score,
	    screening: assessmentScreening
	  });
	  c.notes = `${c.notes}\nAssessment: ${notes}`.trim();
  c.stage = severity === "severe" ? "escalation" : "intervention";
  c.escalationStatus = severity === "severe" ? "External Referral" : "Not Required";
  if (severity === "severe") {
    c.reviewer = assignReferralOfficer(c, c.probableCondition);
    c.referralFacility = resolveReferralFacility(c, c.county, severity, c.probableCondition);
    ensureReferralToken(c, "System");
    c.agentDraftReferral = buildAgentReferralDraft(c);
    c.agentDraftFollowup = "";
    c.escortStatus = "Pending Escort";
    c.arrivedAt = "";
    c.referralClosedAt = "";
    pushReferralTimeline(c, "External Referral", "System");
  } else {
    c.agentDraftReferral = "";
    c.agentDraftFollowup = buildAgentFollowupPlan(c);
    c.referralFacility = "";
    c.escortStatus = "Not Applicable";
    c.arrivedAt = "";
    c.referralClosedAt = "";
  }
  c.updatedAt = nowISO();

  addActivity(c.caseId, `Assessment recorded: clinical ${score}, screening ${assessmentScreeningScore} (${severity})`, user.name);
  if (severity === "severe") {
    addActivity(c.caseId, "Auto-escalated to direct external referral", "System");
  }
  if (longitudinalInsight) {
    addActivity(c.caseId, `Longitudinal review: ${longitudinalInsight}`, "NEPAS Agent");
  }

  assessmentForm.reset();
  applyAutoDerivedAssessmentScores();
  closeAssessmentInasModal();
  clearRealtimeSuggestion("assessment");
  activeView = severity === "severe" ? "escalation" : "intervention";
  runAppointmentAutomation({ allowNotifications: true });
  saveState();
  renderApp();
}

function handleScheduleAppointment(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!appointmentForm || !hasAccess("followup")) {
    return;
  }

  const data = new FormData(appointmentForm);
  const appointmentIdRaw = String(data.get("appointmentId") || "").trim();
  const caseId = String(data.get("caseId") || "").trim().toUpperCase();
  const dueLocal = String(data.get("dueAt") || "").trim();
  const dueAt = localDateTimeToIso(dueLocal);
  const type = String(data.get("type") || "followup").trim().toLowerCase();
  const notes = String(data.get("notes") || "").trim();

  const c = findCase(caseId);
  const visible = getVisibleCases(user).some((x) => String(x.caseId || "").trim().toUpperCase() === caseId);
  if (!c || !visible) {
    alert("Select a valid case you can access.");
    return;
  }
  if (!dueAt) {
    alert("Enter a valid due date and time.");
    return;
  }

  if (!Array.isArray(state.appointments)) {
    state.appointments = [];
  }

  // If no id provided, reschedule any existing open appointment for this case/type; otherwise create a new one.
  let appointmentId = appointmentIdRaw;
  if (!appointmentId) {
    const existingOpen = getOpenAppointmentsForCase(caseId, type)[0];
    if (existingOpen) {
      appointmentId = String(existingOpen.id || "");
    }
  }
  if (!appointmentId) {
    appointmentId = `APT-MAN-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  const existing = state.appointments.find((a) => String(a?.id || "") === appointmentId);
  if (existing) {
    existing.caseId = caseId;
    existing.county = normalizeCounty(String(c.county || ""));
    existing.facility = String(c.facility || "");
    existing.type = type;
    existing.dueAt = dueAt;
    existing.status = "scheduled";
    existing.notes = notes || existing.notes || "";
    existing.locked = true;
    existing.reminders = { preAt: "", dueAt: "", overdueAt: "" };
    existing.updatedAt = nowISO();
  } else {
    state.appointments.push({
      id: appointmentId,
      caseId,
      county: normalizeCounty(String(c.county || "")),
      facility: String(c.facility || ""),
      type,
      status: "scheduled",
      dueAt,
      assignedToUsername: String(user.username || "").trim().toLowerCase(),
      createdByUsername: String(user.username || "").trim().toLowerCase(),
      notes,
      reminders: { preAt: "", dueAt: "", overdueAt: "" },
      auto: false,
      locked: true,
      createdAt: nowISO(),
      updatedAt: nowISO(),
      completedAt: "",
      completedByUsername: "",
      cancelledAt: ""
    });
  }

  addActivity(caseId, `Appointment scheduled: ${title(type)} due ${formatDateTime(dueAt)}`, user.name);
  notifyUserByUsername(user.username, `Appointment scheduled successfully for ${caseId} on ${formatDateTime(dueAt)}.`);

  appointmentForm.reset();
  saveState();
  renderApp();
}

function handleFollowup(event) {
  event.preventDefault();
  const user = getCurrentUser();
  const formData = new FormData(followupForm);
  const caseId = String(formData.get("caseId") || "");
  const outcome = String(formData.get("outcome") || "");
  const notes = String(formData.get("notes") || "").trim();

  const c = findCase(caseId);
  if (!c) {
    return;
  }
  if (containsRestrictedNameInNarrative(notes, c)) {
    alert("ODPC privacy check: remove client/caregiver names from notes and use the masked case ID only before submission.");
    return;
  }

  c.followups.push({ outcome, notes, by: user.name, ts: nowISO() });
  c.stage = outcome === "Closed" ? "closed" : "followup";

  // Complete the nearest open follow-up appointment for this case (if any).
  const open = getOpenAppointmentsForCase(c.caseId, "followup")
    .slice()
    .sort((a, b) => String(a.dueAt || "").localeCompare(String(b.dueAt || "")));
  if (open.length > 0) {
    const appt = open[0];
    appt.status = "completed";
    appt.completedAt = nowISO();
    appt.completedByUsername = String(user.username || "").trim().toLowerCase();
    appt.updatedAt = nowISO();
  }

  if (outcome === "Closed") {
    // Cancel any remaining open appointments for this case.
    (state.appointments || []).forEach((a) => {
      if (!a) return;
      if (String(a.caseId || "").trim().toUpperCase() !== String(c.caseId || "").trim().toUpperCase()) return;
      const st = String(a.status || "").toLowerCase();
      if (st === "scheduled" || st === "overdue") {
        a.status = "cancelled";
        a.cancelledAt = nowISO();
        a.updatedAt = nowISO();
      }
    });
  }
  if (outcome === "Closed" && c.escalationStatus === "External Referral" && !c.referralClosedAt) {
    c.referralClosedAt = nowISO();
    pushReferralTimeline(c, "Referral Completed", user.name);
  }
  c.updatedAt = nowISO();

  addActivity(c.caseId, `Follow-up recorded: ${outcome}`, user.name);

  followupForm.reset();
  runAppointmentAutomation({ allowNotifications: true });
  saveState();
  renderApp();
}

function handleSupport(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!canAccessSupport(user)) {
    return;
  }
  const formData = new FormData(supportForm);
  const caseId = String(formData.get("caseId") || "");
  const service = String(formData.get("service") || "");
  const serviceDate = String(formData.get("serviceDate") || "");
  const notes = String(formData.get("notes") || "").trim();

  const c = findCase(caseId);
  if (!c) {
    return;
  }
  if (containsRestrictedNameInNarrative(notes, c)) {
    alert("ODPC privacy check: remove client/caregiver names from notes and use the masked case ID only before submission.");
    return;
  }

  c.support.push({ service, serviceDate, notes, by: user.name, ts: nowISO() });
  c.updatedAt = nowISO();

  addActivity(c.caseId, `Support service added: ${service}`, user.name);

  supportForm.reset();
  saveState();
  renderApp();
}

async function handleSubmitStaffReport(event) {
  event.preventDefault();
  const user = getCurrentUser();
  const formData = new FormData(staffReportForm);
  const titleValue = String(formData.get("title") || "").trim();
  const category = String(formData.get("category") || "").trim();
  const details = String(formData.get("details") || "").trim();
  if (!titleValue || !category || !details) {
    return;
  }

  const report = {
    id: `RPT-${String(Date.now()).slice(-6)}`,
    title: `${titleValue} [${category}]`,
    details,
    countyOrigin: normalizeCounty(String(user.county || "National")),
    submittedBy: user.name,
    submittedByUsername: user.username,
    submittedAt: nowISO(),
    updatedAt: nowISO(),
    status: "Pending",
    approvedBy: "",
    approvedAt: ""
  };

  state.staffReports.push(report);
  addActivity("REPORT", `Staff report submitted: ${report.id}`, user.name);
  notifyUserByUsername(user.username, `Your report ${report.id} was uploaded successfully and is pending approval.`);
  staffReportForm.reset();
  saveState();
  if (isSyncEnabled()) {
    try {
      await pushToServer();
    } catch (_) {
      // Keep local write; poll sync will retry.
    }
  }
  alert("Your report was submitted successfully.");
  renderApp();
}

async function handleSubmitBiweeklyReport(event) {
  event.preventDefault();
  const user = getCurrentUser();
  const formData = new FormData(biweeklyReportForm);
  const periodStart = String(formData.get("periodStart") || "").trim();
  const periodEnd = String(formData.get("periodEnd") || "").trim();
  const details = String(formData.get("details") || "").trim();
  if (!periodStart || !periodEnd || !details) {
    return;
  }

  const report = {
    id: `RPT-${String(Date.now()).slice(-6)}`,
    title: `Biweekly General Report [${periodStart} to ${periodEnd}]`,
    details,
    category: "Biweekly General",
    countyOrigin: normalizeCounty(String(user.county || "National")),
    submittedBy: user.name,
    submittedByUsername: user.username,
    submittedAt: nowISO(),
    updatedAt: nowISO(),
    status: "Pending",
    approvedBy: "",
    approvedAt: ""
  };

  state.staffReports.push(report);
  addActivity("REPORT", `Biweekly general report submitted: ${report.id}`, user.name);
  notifyUserByUsername(user.username, `Your biweekly general report ${report.id} was uploaded successfully and is pending approval.`);
  biweeklyReportForm.reset();
  saveState();
  if (isSyncEnabled()) {
    try {
      await pushToServer();
    } catch (_) {
      // Keep local write; poll sync will retry.
    }
  }
  renderApp();
}

function handleGenerateCaseReport(event) {
  event.preventDefault();
  const user = getCurrentUser();
  const formData = new FormData(generateCaseReportForm);
  const caseId = String(formData.get("caseId") || "").trim();
  const titleValue = String(formData.get("title") || "").trim();
  const summary = String(formData.get("summary") || "").trim();
  const record = findCase(caseId);
  if (!record || !titleValue || !summary) {
    return;
  }

  const report = {
    id: `RPT-${String(Date.now()).slice(-6)}`,
    title: `${titleValue} [Generated Case Report]`,
    details: summary,
    countyOrigin: normalizeCounty(String(record.county || user.county || "National")),
    submittedBy: user.name,
    submittedByUsername: user.username,
    submittedAt: nowISO(),
    updatedAt: nowISO(),
    status: "Pending",
    approvedBy: "",
    approvedAt: "",
    caseId: record.caseId,
    generatedFromCase: true,
    caseSnapshot: buildCaseArchiveSnapshot(record)
  };

  state.staffReports.push(report);
  addActivity(record.caseId, `Generated case report submitted: ${report.id}`, user.name);
  notifyUserByUsername(user.username, `Your generated report ${report.id} was submitted to Maxwel and Prof Susannah.`);
  notifyUserByUsername("maxwel.papai", `${user.name} generated case report ${report.id} for ${record.caseId}.`);
  notifyUserByUsername("susannah.leppanen", `${user.name} generated case report ${report.id} for ${record.caseId}.`);
  generateCaseReportForm.reset();
  saveState();
  renderApp();
}

function handlePasswordReset(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!canManageUsers(user)) {
    return;
  }

  const formData = new FormData(passwordResetForm);
  const userId = String(formData.get("userId") || "");
  const newPassword = String(formData.get("newPassword") || "").trim();
  if (!userId || newPassword.length < 6) {
    return;
  }

  const target = state.users.find((u) => u.id === userId);
  if (!target) {
    return;
  }

  target.password = newPassword;
  target.mustChangePassword = true;
  addActivity("USER", `Password reset for ${target.username}`, user.name);
  passwordResetForm.reset();
  saveState();
  renderApp();
}

function handleFirstPasswordChange(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!user) {
    return;
  }

  const formData = new FormData(firstPasswordForm);
  const currentPassword = String(formData.get("currentPassword") || "");
  const newPassword = String(formData.get("newPassword") || "").trim();
  const confirmPassword = String(formData.get("confirmPassword") || "").trim();

  if (currentPassword !== user.password) {
    alert("Current password is incorrect.");
    return;
  }
  if (newPassword.length < 6) {
    alert("New password must be at least 6 characters.");
    return;
  }
  if (newPassword !== confirmPassword) {
    alert("New password and confirmation do not match.");
    return;
  }
  if (newPassword === currentPassword) {
    alert("New password must be different from current password.");
    return;
  }

  user.password = newPassword;
  user.mustChangePassword = false;
  addActivity("USER", `First-login password changed for ${user.username}`, user.name);
  firstPasswordForm.reset();
  saveState();
  renderApp();
}

async function handleAssignmentUpload(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!hasAccess("reports")) {
    return;
  }

  const formData = new FormData(assignmentForm);
  const titleValue = String(formData.get("title") || "").trim();
  const caseId = String(formData.get("caseId") || "").trim();
  const notes = String(formData.get("notes") || "").trim();
  const pdfFile = formData.get("pdfFile");
  if (!titleValue || !(pdfFile instanceof File) || pdfFile.size === 0 || pdfFile.type !== "application/pdf") {
    return;
  }

  const fileData = await readFileAsDataUrl(pdfFile);
  const record = {
    id: `ASN-${String(Date.now()).slice(-6)}`,
    title: titleValue,
    caseId,
    notes,
    fileName: pdfFile.name,
    fileData,
    submittedBy: user.name,
    submittedByUsername: user.username,
    submittedAt: nowISO(),
    updatedAt: nowISO(),
    status: "Pending",
    approvedBy: "",
    approvedAt: ""
  };

  state.assignmentSubmissions.push(record);
  addActivity("ASSIGNMENT", `Assignment uploaded: ${record.id}`, user.name);
  notifyUserByUsername(user.username, `Your assignment ${record.id} was uploaded successfully and is pending approval.`);
  assignmentForm.reset();
  saveState();
  alert("Your upload was submitted successfully.");
  renderApp();
}

function handleTrainingSession(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!isTrainer(user)) {
    return;
  }

  const formData = new FormData(trainingForm);
  const session = {
    id: `TR-${String(Date.now()).slice(-6)}`,
    title: String(formData.get("title") || "").trim(),
    status: String(formData.get("status") || "").trim(),
    date: String(formData.get("date") || ""),
    location: String(formData.get("location") || "").trim(),
    audience: String(formData.get("audience") || "").trim(),
    trainer: "Prof Susannah Leppanen",
    notes: String(formData.get("notes") || "").trim(),
    updatedAt: nowISO()
  };

  if (!session.title || !session.status || !session.date) {
    return;
  }

  state.trainings.push(session);
  addActivity("TRAINING", `Training session added: ${session.title}`, user.name);
  trainingForm.reset();
  saveState();
  renderApp();
}

function handleLiveTrainingSession(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!isTrainer(user) || !liveTrainingForm) {
    return;
  }

  const formData = new FormData(liveTrainingForm);
  const title = String(formData.get("title") || "").trim();
  const county = normalizeCounty(String(formData.get("county") || "").trim());
  const startAt = String(formData.get("startAt") || "").trim();
  const durationMinutes = Math.max(15, Number(formData.get("durationMinutes") || 60) || 60);
  const roomName = String(formData.get("roomName") || "").trim();
  const location = String(formData.get("location") || "").trim() || "Virtual - NEPAS Live Room";
  const notes = String(formData.get("notes") || "").trim();
  const recordingLink = String(formData.get("recordingLink") || "").trim();
  const audienceSelection = formData.getAll("audience").map((value) => String(value || "").trim()).filter(Boolean);
  const audienceKeys = audienceSelection.length ? normalizeTrainingAudienceKeys(audienceSelection) : [];
  if (!title || !startAt || !roomName || audienceKeys.length === 0) {
    return;
  }

  const session = {
    id: `LIV-${String(Date.now()).slice(-6)}`,
    sessionType: "live",
    title,
    status: "Upcoming",
    date: startAt.slice(0, 10),
    startAt,
    endAt: new Date(new Date(startAt).getTime() + durationMinutes * 60 * 1000).toISOString(),
    durationMinutes,
    location,
    county,
    audienceKeys,
    audience: getTrainingAudienceLabels(audienceKeys),
    trainer: "Prof Susannah Leppanen",
    roomName,
    notes,
    recordingLink,
    delayMode: false,
    delayState: {
      enabledAt: "",
      holdMessageAt: "",
      lastActivityAt: "",
      nextActivityIndex: 0,
      currentActivityKey: "",
      promptLog: [],
      pulseEntries: [],
      lieResponses: [],
      scenarioResponses: [],
      expertQuestions: []
    },
    trainerArrivedAt: "",
    endedAt: "",
    participants: [],
    flaggedQuestions: [],
    reminders: { preSessionWhatsAppAt: "", postSessionWhatsAppAt: "" },
    feedbackResponses: [],
    updatedAt: nowISO()
  };

  state.trainings = Array.isArray(state.trainings) ? state.trainings : [];
  state.trainings.push(session);
  addActivity("TRAINING", `Live session created: ${session.title}`, user.name);
  notifyUserByUsername(user.username, `Live session "${title}" was created successfully.`);
  liveTrainingForm.reset();
  saveState();
  renderApp();
}

async function handleTrainingMaterial(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!canPublishTrainingUpdates(user)) {
    return;
  }

  const formData = new FormData(materialForm);
  const titleValue = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const audienceSelection = formData.getAll("audience").map((value) => String(value || "").trim()).filter(Boolean);
  const audienceKeys = audienceSelection.length ? normalizeTrainingAudienceKeys(audienceSelection) : [];
  const audience = getTrainingAudienceLabels(audienceKeys);
  const pdfFile = formData.get("pdfFile");

  if (!titleValue || audienceKeys.length === 0 || !(pdfFile instanceof File) || pdfFile.size === 0 || pdfFile.type !== "application/pdf") {
    return;
  }

  const fileData = await readFileAsDataUrl(pdfFile);
  const uploadedAt = nowISO();
  const expiresAt = addDaysISO(uploadedAt, 5);

  state.trainingMaterials.push({
    id: `MAT-${String(Date.now()).slice(-6)}`,
    title: titleValue,
    fileName: pdfFile.name,
    fileData,
    description,
    audienceKeys,
    audienceKey: audienceKeys[0] || "all-staff",
    audience,
    by: user.name,
    byUsername: user.username,
    ts: uploadedAt,
    expiresAt
  });

  addActivity("TRAINING", `Learning material published: ${titleValue}`, user.name);
  notifyUserByUsername(user.username, `Your learning material ${titleValue} was uploaded successfully.`);
  notifyTrainingAudienceUsers(audienceKeys, `New learning material available: ${titleValue}.`, user.username);
  materialForm.reset();
  populateTrainingAudienceSelects();
  saveState();
  const whatsappResult = await notifyTrainingAudienceByWhatsApp(audienceKeys, `New learning material available: ${titleValue}.`, user.username);
  alert(`Your upload was submitted successfully.${whatsappResult.total ? ` WhatsApp notifications were sent for ${whatsappResult.sent} of ${whatsappResult.total} recipient(s).` : " Audience notifications were created automatically."}`);
  renderApp();
}

async function handleAudioTrainingMaterial(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!canPublishTrainingUpdates(user)) {
    return;
  }

  const formData = new FormData(audioMaterialForm);
  const titleValue = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const audienceSelection = formData.getAll("audience").map((value) => String(value || "").trim()).filter(Boolean);
  const audienceKeys = audienceSelection.length ? normalizeTrainingAudienceKeys(audienceSelection) : [];
  const audience = getTrainingAudienceLabels(audienceKeys);
  const audioFile = formData.get("audioFile");
  const fileName = audioFile instanceof File ? String(audioFile.name || "") : "";
  const isMp3 = audioFile instanceof File
    && audioFile.size > 0
    && (String(audioFile.type || "").toLowerCase() === "audio/mpeg" || fileName.toLowerCase().endsWith(".mp3"));

  if (!titleValue || audienceKeys.length === 0 || !isMp3) {
    return;
  }

  const fileData = await readFileAsDataUrl(audioFile);
  const uploadedAt = nowISO();
  const expiresAt = addDaysISO(uploadedAt, 5);

  state.trainingMaterials.push({
    id: `MAT-${String(Date.now()).slice(-6)}`,
    title: titleValue,
    fileName,
    fileData,
    description,
    audienceKeys,
    audienceKey: audienceKeys[0] || "all-staff",
    audience,
    materialType: "audio",
    mediaMimeType: "audio/mpeg",
    by: user.name,
    byUsername: user.username,
    ts: uploadedAt,
    expiresAt
  });

  addActivity("TRAINING", `Audio learning material published: ${titleValue}`, user.name);
  notifyUserByUsername(user.username, `Your audio learning material ${titleValue} was uploaded successfully.`);
  notifyTrainingAudienceUsers(audienceKeys, `New audio training material available: ${titleValue}.`, user.username);
  audioMaterialForm.reset();
  populateTrainingAudienceSelects();
  saveState();
  const whatsappResult = await notifyTrainingAudienceByWhatsApp(audienceKeys, `New audio training material available: ${titleValue}.`, user.username);
  alert(`Your upload was submitted successfully.${whatsappResult.total ? ` WhatsApp notifications were sent for ${whatsappResult.sent} of ${whatsappResult.total} recipient(s).` : " Audience notifications were created automatically."}`);
  renderApp();
}

async function handleTrainingSubmission(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!hasAccess("training") || !canSubmitTrainingAssignments(user)) {
    return;
  }

  const formData = new FormData(trainingSubmissionForm);
  const titleValue = String(formData.get("title") || "").trim();
  const category = String(formData.get("category") || "").trim();
  const notes = String(formData.get("notes") || "").trim();
  const docFile = formData.get("docFile");
  const fileName = docFile instanceof File ? String(docFile.name || "") : "";
  if (!titleValue || !category || !(docFile instanceof File) || docFile.size === 0) {
    return;
  }

  const fileData = await readFileAsDataUrl(docFile);
  const record = {
    id: `TRN-${String(Date.now()).slice(-6)}`,
    title: titleValue,
    category,
    notes,
    fileName,
    fileData,
    submittedBy: user.name,
    submittedByUsername: user.username,
    submittedAt: nowISO(),
    updatedAt: nowISO(),
    status: "Pending",
    approvedBy: "",
    approvedAt: "",
    deletedAt: ""
  };

  state.trainingSubmissions.push(record);
  addActivity("TRAINING", `Training assignment submitted: ${record.id}`, user.name);
  notifyUserByUsername(user.username, `Your assignment ${record.id} was uploaded successfully and is pending approval by Prof Susannah.`);
  notifyUserByUsername("susannah.leppanen", `${user.name} submitted assignment ${record.id} for your review.`);
  trainingSubmissionForm.reset();
  saveState();
  alert("Your assignment was submitted successfully.");
  renderApp();
}

async function handleTrainingUpdate(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!canPublishTrainingUpdates(user)) {
    return;
  }

  const formData = new FormData(trainingUpdateForm);
  const message = String(formData.get("message") || "").trim();
  const audienceSelection = formData.getAll("audience").map((value) => String(value || "").trim()).filter(Boolean);
  const audienceKeys = audienceSelection.length ? normalizeTrainingAudienceKeys(audienceSelection) : [];
  const audience = getTrainingAudienceLabels(audienceKeys);
  if (!message || audienceKeys.length === 0) {
    return;
  }

  state.trainingUpdates.push({
    id: `UPD-${String(Date.now()).slice(-6)}`,
    message,
    audienceKeys,
    audienceKey: audienceKeys[0] || "all-staff",
    audience,
    by: user.name,
    byUsername: user.username,
    ts: nowISO()
  });

  addActivity("TRAINING", "Training update posted", user.name);
  notifyUserByUsername(user.username, "Your training update was uploaded successfully.");
  notifyTrainingAudienceUsers(audienceKeys, `Training update: ${message}`, user.username);
  trainingUpdateForm.reset();
  populateTrainingAudienceSelects();
  saveState();
  const whatsappResult = await notifyTrainingAudienceByWhatsApp(audienceKeys, `Training update: ${message}`, user.username);
  alert(`Your upload was submitted successfully.${whatsappResult.total ? ` WhatsApp notifications were sent for ${whatsappResult.sent} of ${whatsappResult.total} recipient(s).` : " Audience notifications were created automatically."}`);
  renderApp();
}

function findCase(caseId) {
  return state.cases.find((c) => c.caseId === caseId);
}

function getVisibleCases(user) {
  if (user.role === "Core Team" || user.role === "Super Admin") {
    return state.cases;
  }

  if (user.role === "ICT Officer" || user.role === "HR Supervisor") {
    if (isFacilityScopedUser(user)) {
      return state.cases.filter((c) => doesCaseMatchFacilityScope(c, user));
    }
    return state.cases;
  }

  if (user.role === "Referral Officer") {
    return state.cases.filter(
      (c) => c.reviewer === user.name || c.escalationStatus === "External Referral" || c.stage === "escalation"
    );
  }

  if (user.role === "Cluster Supervisor") {
    const assigned = Array.isArray(user.assignedCounties) ? user.assignedCounties : [];
    const countyScoped = assigned.length > 0
      ? state.cases.filter((c) => assigned.includes(c.county))
      : state.cases.filter((c) => c.cluster === user.cluster);

    if (user.canViewAllReferrals) {
      const referrals = state.cases.filter((c) => c.escalationStatus === "External Referral");
      const byId = new Map();
      [...countyScoped, ...referrals].forEach((c) => byId.set(c.caseId, c));
      return Array.from(byId.values());
    }

    return countyScoped;
  }

  const baselineCases = state.cases.filter((c) => c.county === user.county || c.cluster === user.cluster);
  if (isFacilityScopedUser(user)) {
    return baselineCases.filter((c) => doesCaseMatchFacilityScope(c, user));
  }
  return baselineCases;
}

function isFacilityScopedUser(user) {
  if (!user) {
    return false;
  }
  const facility = String(user.facility || "").trim();
  if (!facility) {
    return false;
  }
  return !["Core Team", "Super Admin", "Referral Officer", "Cluster Supervisor"].includes(String(user.role || ""));
}

function doesCaseMatchFacilityScope(caseRecord, user) {
  if (!caseRecord || !user) {
    return false;
  }
  const userFacility = String(user.facility || "").trim().toLowerCase();
  const userCounty = normalizeCounty(String(user.county || "").trim());
  const caseFacility = String(caseRecord.facility || "").trim().toLowerCase();
  const caseCounty = normalizeCounty(String(caseRecord.county || "").trim());
  if (!userFacility) {
    return caseCounty === userCounty || caseRecord.cluster === user.cluster;
  }
  return caseFacility === userFacility && (!userCounty || caseCounty === userCounty);
}

function addActivity(caseId, action, actor) {
  const current = getCurrentUser();
  state.activity.push({
    ts: nowISO(),
    caseId,
    action,
    user: actor || (current ? current.name : "System"),
    location: current ? deriveActivityLocation(current) : "System"
  });
}

function deriveActivityLocation(user) {
  if (!user) {
    return "System";
  }
  const facility = String(user.facility || "").trim();
  const county = normalizeCounty(String(user.county || "").trim());
  const cluster = String(user.cluster || "").trim();
  if (facility) {
    return `${facility}${county ? `, ${county}` : ""}`;
  }
  if (county && cluster) {
    return `${county} | ${cluster}`;
  }
  if (county) {
    return county;
  }
  return cluster || "Unknown";
}

function getReportOriginCounty(report) {
  const explicit = normalizeCounty(String(report?.countyOrigin || "").trim());
  if (explicit) {
    return explicit;
  }
  const username = String(report?.submittedByUsername || "").trim().toLowerCase();
  const owner = (state.users || []).find((u) => String(u.username || "").trim().toLowerCase() === username);
  return normalizeCounty(String(owner?.county || "National"));
}

function getReportArchiveSortTime(report) {
  return String(report?.updatedAt || report?.archivedAt || report?.submittedAt || "");
}

function buildCaseArchiveSnapshot(record) {
  if (!record) {
    return null;
  }
  return {
    caseId: record.caseId,
    clientName: record.clientName,
    dateOfBirth: record.dateOfBirth,
    age: record.age,
    county: record.county,
    facility: record.facility,
    location: record.location,
    source: record.source,
    caregiver: record.caregiver,
    contactPhone: record.contactPhone,
    stage: record.stage,
    severity: record.severity,
    recommendation: record.recommendation,
    reviewer: record.reviewer,
    referralFacility: record.referralFacility,
    escortStatus: record.escortStatus,
    updatedAt: record.updatedAt
  };
}

function canAccessReferralTracking(user) {
  if (!user) {
    return false;
  }

  const username = String(user.username || "").trim().toLowerCase();
  if (user.role === "Core Team") {
    return true;
  }

  return ["caleb.barasa", "musa.lepose", "dominic.koech"].includes(username);
}

function canAccessSupport(user) {
  if (!user) {
    return false;
  }
  if (user.role === "Core Team" || user.role === "Super Admin") {
    return true;
  }
  return user.username === "scovia.ngecho";
}

function canViewClientNames(user) {
  if (!user) {
    return false;
  }
  if (user.role === "Core Team") {
    return true;
  }
  return String(user.username || "").trim().toLowerCase() === "caleb.barasa";
}

function formatClientDisplay(caseRecord, canViewNames) {
  const caseId = String(caseRecord?.caseId || "-");
  const name = String(caseRecord?.clientName || "").trim();
  if (canViewNames && name) {
    return `${caseId} (${name})`;
  }
  return caseId;
}

function canManageUsers(user) {
  if (!user) {
    return false;
  }
  return canSuperAdmin(user);
}

function canSuperAdmin(user) {
  if (!user) {
    return false;
  }
  return ["maxwel.papai", "steve.wafula"].includes(String(user.username || "").trim().toLowerCase());
}

function canRunAgentAutomation(user) {
  if (!user) {
    return false;
  }
  return canSuperAdmin(user) || String(user.role || "") === "Core Team";
}

function isAllowedReferralOfficerUsername(username) {
  return REFERRAL_OFFICER_USERNAMES.includes(String(username || "").trim().toLowerCase());
}

function isRequiredSystemUser(username) {
  return [
    "officer.nairobi",
    "supervisor.cluster1",
    "maxwel.papai",
    "susannah.leppanen",
    "pascalia.papai",
    "simon.kamar",
    "justus.musyoka",
    "caleb.barasa",
    "musa.lepose",
    "scovia.ngecho",
    "silas.osheyo",
    "elizabeth.amoit",
    "steve.wafula",
    "rosemary.omunyu",
    "lilian.iseren",
    "wilson.nalwa",
    "hudson.obembi",
    "winnie.adeke",
    "vincent.maniagi",
    "steve.njoroge",
    "mariam.maulid",
    "dominic.koech",
    "yvonne.shira",
    "chalean.isabella",
    "levi.ipala",
    "eliud.ojala"
  ].includes(String(username || "").trim().toLowerCase());
}

function canApproveStaffReports(user) {
  if (!user) {
    return false;
  }
  if (["u3", "u4"].includes(String(user.id || ""))) {
    return true;
  }
  return ["maxwel.papai", "susannah.leppanen"].includes(String(user.username || "").trim().toLowerCase());
}

function canAccessReportArchive(user) {
  if (!user) {
    return false;
  }
  if (canApproveStaffReports(user)) {
    return true;
  }
  return !!getActiveArchiveGrant(user);
}

function getArchiveAccessStatus(user) {
  if (!user) {
    return "None";
  }
  const activeGrant = getActiveArchiveGrant(user);
  if (activeGrant) {
    return "Approved";
  }
  const username = String(user.username || "").trim().toLowerCase();
  const latest = (state.archiveAccessRequests || [])
    .filter((item) => String(item.requestedByUsername || "").trim().toLowerCase() === username)
    .slice()
    .sort((a, b) => String(b.updatedAt || b.requestedAt || "").localeCompare(String(a.updatedAt || a.requestedAt || "")))[0];
  if (latest && String(latest.status || "") === "Approved") {
    return "Expired";
  }
  return latest ? String(latest.status || "Pending") : "None";
}

function getActiveArchiveGrant(user) {
  if (!user || canApproveStaffReports(user)) {
    return null;
  }
  const username = String(user.username || "").trim().toLowerCase();
  return (state.archiveAccessRequests || [])
    .filter((item) => String(item.requestedByUsername || "").trim().toLowerCase() === username)
    .filter((item) => String(item.status || "") === "Approved")
    .filter((item) => {
      const expiry = new Date(String(item.expiresAt || "")).getTime();
      return Number.isFinite(expiry) && expiry > Date.now();
    })
    .slice()
    .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")))[0] || null;
}

function getAllowedIntakeCounties(user) {
  if (!user) {
    return [];
  }

  if (isFacilityScopedUser(user)) {
    return [normalizeCounty(user.county)];
  }

  if (user.role === "Cluster Supervisor") {
    if (Array.isArray(user.assignedCounties) && user.assignedCounties.length > 0) {
      return user.assignedCounties.map((county) => normalizeCounty(county));
    }
    return [normalizeCounty(user.county)];
  }

  return OPERATING_COUNTIES.slice();
}

function renderIntakeCountyOptions(user) {
  const select = intakeForm ? intakeForm.querySelector("select[name='county']") : null;
  if (!select) {
    return;
  }

  const counties = getAllowedIntakeCounties(user);
  const current = normalizeCounty(select.value || "");
  const defaultCounty = isFacilityScopedUser(user) && counties.length === 1 ? counties[0] : "";
  const validCurrent = counties.includes(current) ? current : defaultCounty;

  select.innerHTML = `<option value="">Select county</option>${counties
    .map((county) => `<option value="${county}">${county}</option>`)
    .join("")}`;
  select.value = validCurrent;
}

function renderIntakeFacilityOptions(user) {
  const countySelect = intakeForm ? intakeForm.querySelector("select[name='county']") : null;
  const facilitySelect = intakeForm ? intakeForm.querySelector("select[name='facility']") : null;
  if (!countySelect || !facilitySelect) {
    return;
  }

  const selectedCounty = normalizeCounty(String(countySelect.value || ""));
  const allowedCounties = getAllowedIntakeCounties(user);
  const effectiveCounty = allowedCounties.includes(selectedCounty) ? selectedCounty : "";
  const facilities = getAllowedFacilitiesForCounty(effectiveCounty, user);
  const lockedFacility = getLockedFacilityForUser(user, effectiveCounty);
  const current = String(facilitySelect.value || "");
  const validCurrent = facilities.includes(current) ? current : "";

  facilitySelect.innerHTML = `<option value="">Select facility</option>${facilities
    .map((facility) => `<option value="${facility}">${facility}</option>`)
    .join("")}`;
  facilitySelect.value = lockedFacility && facilities.includes(lockedFacility) ? lockedFacility : validCurrent;
}

function renderIntakeLocationOptions(user) {
  const countySelect = intakeForm ? intakeForm.querySelector("select[name='county']") : null;
  const facilitySelect = intakeForm ? intakeForm.querySelector("select[name='facility']") : null;
  const locationSelect = intakeForm ? intakeForm.querySelector("select[name='location']") : null;
  if (!countySelect || !facilitySelect || !locationSelect) {
    return;
  }

  const selectedCounty = normalizeCounty(String(countySelect.value || ""));
  const selectedFacility = String(facilitySelect.value || "").trim();
  const allowedCounties = getAllowedIntakeCounties(user);
  const effectiveCounty = allowedCounties.includes(selectedCounty) ? selectedCounty : "";
  const locations = getLocationsForFacility(selectedFacility, effectiveCounty);
  const current = String(locationSelect.value || "");
  const validCurrent = locations.includes(current) ? current : "";

  locationSelect.innerHTML = `<option value="">Select location</option>${locations
    .map((location) => `<option value="${location}">${location}</option>`)
    .join("")}`;
  locationSelect.value = validCurrent;
}

function getAllowedFacilitiesForCounty(county, user) {
  if (!county) {
    return [];
  }
  const facilities = getFacilitiesForCounty(county);
  const lockedFacility = getLockedFacilityForUser(user, county);
  if (lockedFacility) {
    return facilities.includes(lockedFacility) ? [lockedFacility] : [lockedFacility];
  }
  return facilities;
}

function getLockedFacilityForUser(user, county) {
  if (!isFacilityScopedUser(user)) {
    return "";
  }
  const assignedCounty = normalizeCounty(String(user.county || ""));
  const assignedFacility = String(user.facility || "").trim();
  if (!assignedFacility || (county && assignedCounty !== normalizeCounty(county))) {
    return "";
  }
  return assignedFacility;
}

function getFacilitiesForCounty(county) {
  const normalizedCounty = normalizeCounty(county);
  const explicitFacilities = FACILITY_DIRECTORY
    .filter((item) => item.county === normalizedCounty)
    .map((item) => item.facility);
  if (explicitFacilities.length > 0) {
    return explicitFacilities;
  }
  if (normalizedCounty === "Nairobi County") {
    return ["Neurowell Center of Excellence, Nairobi"];
  }
  return normalizedCounty ? [`${normalizedCounty.replace(" County", "")} Neurowell Clinic`] : [];
}

function getLocationsForFacility(facility, countyHint) {
  const selectedFacility = String(facility || "").trim();
  if (selectedFacility) {
    const mappedFacility = FACILITY_DIRECTORY.find((item) => item.facility === selectedFacility);
    if (mappedFacility) {
      return mappedFacility.wards.slice();
    }
    if (selectedFacility === "Neurowell Center of Excellence, Nairobi") {
      return (COUNTY_WARD_FALLBACK["Nairobi County"] || []).slice();
    }
  }
  const county = normalizeCounty(countyHint || getFacilityCounty(selectedFacility));
  return county ? (COUNTY_WARD_FALLBACK[county] || []).slice() : [];
}

function getFacilityCounty(facility) {
  const selectedFacility = String(facility || "").trim();
  const match = FACILITY_DIRECTORY.find((item) => item.facility === selectedFacility);
  if (match) {
    return match.county;
  }
  if (selectedFacility === "Neurowell Center of Excellence, Nairobi") {
    return "Nairobi County";
  }
  if (selectedFacility.endsWith(" Neurowell Clinic")) {
    return normalizeCounty(selectedFacility.replace(" Neurowell Clinic", ""));
  }
  return "";
}

function deriveClusterForCounty(county) {
  const normalized = normalizeCounty(county);
  if (["Busia County", "Bungoma County", "Transnzoia County", "Kakamega County"].includes(normalized)) {
    return "Cluster 1";
  }
  if (["Nandi County", "Kisii County", "Migori County", "Kericho County", "Bomet County", "Nakuru County"].includes(normalized)) {
    return "Cluster 2";
  }
  if (["Muranga County", "Kiambu County", "Nairobi County", "Kajiado County", "Machakos County", "Kitui County", "Makueni County", "Taita Taveta County"].includes(normalized)) {
    return "Cluster 3";
  }
  if (["Kwale County", "Kilifi County"].includes(normalized)) {
    return "Cluster 4";
  }
  return "Cluster 1";
}

function pushReferralTimeline(caseRecord, status, by) {
  if (!caseRecord.referralTimeline) {
    caseRecord.referralTimeline = [];
  }

  const last = caseRecord.referralTimeline[caseRecord.referralTimeline.length - 1];
  if (last && last.status === status) {
    return;
  }

  caseRecord.referralTimeline.push({
    ts: nowISO(),
    status,
    by: by || "System"
  });
}

function assignReferralOfficer(caseRef, conditionHint) {
  const safeState = globalThis.__NEPAS_STATE__ || null;
  const settings = normalizeSettings(safeState?.settings || makeDefaultSettings());
  const caseRecord = typeof caseRef === "object" && caseRef ? caseRef : null;
  const condition = String(conditionHint || caseRecord?.probableCondition || "").trim().toLowerCase();
  if (isNeurodevelopmentCondition(condition)) {
    return settings.referral.neurodevelopmentSpecialist || "Prof Susannah Leppanen";
  }
  const referralOfficers = (safeState?.users || []).filter((u) => isAllowedReferralOfficerUsername(u.username));
  if (referralOfficers.length === 0) {
    return settings.referral.medicalSpecialist || "Dr Caleb Barasa";
  }
  const key = String(caseRecord?.caseId || condition || "referral");
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash + key.charCodeAt(i)) % referralOfficers.length;
  }
  return referralOfficers[hash].name;
}

function isNeurodevelopmentCondition(conditionHint) {
  const condition = String(conditionHint || "").trim().toLowerCase();
  return ["autism", "adhd", "speech"].includes(condition);
}

function resolveReferralFacility(caseRef, countyHint, severityHint, conditionHint) {
  const safeState = globalThis.__NEPAS_STATE__ || null;
  const settings = normalizeSettings(safeState?.settings || makeDefaultSettings());
  const caseRecord = typeof caseRef === "object" && caseRef ? caseRef : null;
  const county = normalizeCounty(String(countyHint || caseRecord?.county || ""));
  const condition = String(conditionHint || caseRecord?.probableCondition || "").trim().toLowerCase();
  if (isNeurodevelopmentCondition(condition)) {
    return settings.referral.nationalReferralCenter || "Neurowell Center of Excellence, Nairobi";
  }
  return defaultFacilityForCounty(county);
}

function nextEscortStatus(current) {
  const sequence = ["Pending Escort", "Escorted", "Arrived at Facility", "Referral Completed"];
  const idx = sequence.indexOf(current || "Pending Escort");
  return sequence[idx >= 0 && idx < sequence.length - 1 ? idx + 1 : sequence[0]];
}

function defaultFacilityForCounty(county) {
  const normalized = normalizeCounty(county);
  const safeState = globalThis.__NEPAS_STATE__ || null;
  const settings = normalizeSettings(safeState?.settings || makeDefaultSettings());
  if (!normalized) {
    return settings.referral.nationalReferralCenter || "Neurowell Center of Excellence, Nairobi";
  }
  if (normalized === "Nairobi County") {
    return "Nairobi County Referral Hospital";
  }
  return `${normalized.replace(" County", "")} County Referral Hospital`;
}

function removeExpiredMaterials(materials) {
  const now = Date.now();
  return materials.filter((m) => {
    if (!m.expiresAt) {
      return false;
    }
    return new Date(m.expiresAt).getTime() > now;
  });
}

function removeExpiredApprovedReports(reports) {
  const now = Date.now();
  return (reports || []).filter((r) => {
    if (!r || typeof r !== "object") {
      return false;
    }
    if (r.deletedAt) {
      const deletedTime = new Date(r.deletedAt).getTime();
      if (!Number.isFinite(deletedTime)) {
        return false;
      }
      // Keep tombstones for sync conflict resolution for 30 days.
      return now - deletedTime <= 30 * 24 * 60 * 60 * 1000;
    }
    if (r.archivedAt) {
      return true;
    }
    if (r.status !== "Approved") {
      return true;
    }
    if (!r.expiresAt) {
      return true;
    }
    const expiry = new Date(r.expiresAt).getTime();
    return Number.isFinite(expiry) && expiry > now;
  });
}

function makeNotification(message, toUsername, meta) {
  const id = `NTF-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    id,
    toUsername: String(toUsername || "").trim().toLowerCase(),
    message: String(message || "").trim(),
    ts: nowISO(),
    updatedAt: nowISO(),
    readAt: "",
    ...(meta || {})
  };
}

function notifyUserByUsername(username, message, meta) {
  const toUsername = String(username || "").trim().toLowerCase();
  if (!toUsername || !message) {
    return;
  }
  if (!Array.isArray(state.notifications)) {
    state.notifications = [];
  }
  state.notifications.push(makeNotification(message, toUsername, meta));
}

function getUserNotifications(user) {
  if (!user) {
    return [];
  }
  const username = String(user.username || "").trim().toLowerCase();
  return (state.notifications || [])
    .filter((n) => String(n.toUsername || "").trim().toLowerCase() === username)
    .slice()
    .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")));
}

function renderNotifications(user) {
  if (!notificationsBtn || !notificationsPanel || !notificationsList || !notificationCount) {
    return;
  }
  const items = getUserNotifications(user);
  const unread = items.filter((n) => !n.readAt).length;
  notificationCount.textContent = String(unread);
  notificationsList.innerHTML = items
    .slice(0, 30)
    .map((n) => `<div class="notification-item ${n.readAt ? "" : "unread"}">
      <p>${n.message}</p>
      <small>${formatDateTime(n.ts)}</small>
    </div>`)
    .join("") || `<p class="empty">No notifications.</p>`;
}

function toggleNotificationsPanel() {
  if (!notificationsPanel) {
    return;
  }
  notificationsPanel.hidden = !notificationsPanel.hidden;
}

function handleMarkNotificationsRead() {
  const user = getCurrentUser();
  if (!user) {
    return;
  }
  const username = String(user.username || "").trim().toLowerCase();
  let changed = false;
  (state.notifications || []).forEach((n) => {
    if (String(n.toUsername || "").trim().toLowerCase() === username && !n.readAt) {
      n.readAt = nowISO();
      n.updatedAt = n.readAt;
      changed = true;
    }
  });
  if (changed) {
    saveState();
  }
  renderNotifications(user);
}

function addDaysISO(isoString, days) {
  const dt = new Date(isoString);
  dt.setDate(dt.getDate() + days);
  return dt.toISOString();
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

async function startCrossDeviceSync() {
  if (!isSyncEnabled()) {
    return;
  }
  if (browserSeemsOnline()) {
    await syncWhenOnline("boot");
  } else {
    updateSyncStatusBanner("offline");
  }
  window.addEventListener("focus", async () => {
    if (browserSeemsOnline()) {
      await syncWhenOnline("focus");
    } else {
      updateSyncStatusBanner(hasPendingLocalChanges ? "offline-pending" : "offline");
    }
  });
  window.addEventListener("online", () => {
    updateSyncStatusBanner("syncing", "Network detected. Syncing changes...");
    syncWhenOnline("online").catch((error) => {
      console.warn("NEPAS reconnect sync failed:", error?.message || error);
    });
  });
  window.addEventListener("offline", () => {
    updateSyncStatusBanner(hasPendingLocalChanges ? "offline-pending" : "offline");
  });
  setInterval(async () => {
    if (browserSeemsOnline()) {
      await syncWhenOnline("interval");
    } else {
      updateSyncStatusBanner(hasPendingLocalChanges ? "offline-pending" : "offline");
    }
  }, SYNC_INTERVAL_MS);
}

function renderAppIfIdle() {
  if (shouldDeferInteractiveRender()) {
    return;
  }
  renderApp();
}

function shouldDeferInteractiveRender() {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) {
    return false;
  }
  const tag = active.tagName;
  const inputType = String(active.getAttribute("type") || "").toLowerCase();
  const editableInput = tag === "TEXTAREA"
    || tag === "SELECT"
    || (tag === "INPUT" && !["button", "submit", "checkbox", "radio", "file", "range", "color"].includes(inputType))
    || active.isContentEditable;
  if (!editableInput) {
    return false;
  }
  if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) {
    if (active.readOnly || active.disabled) {
      return false;
    }
  }
  if (active instanceof HTMLSelectElement && active.disabled) {
    return false;
  }
  const containers = [settingsContent, authSection, workspaceSection, document.getElementById("trainingSectionMonitor"), document.getElementById("reportsSection"), document.getElementById("referralContent")].filter((node) => node instanceof HTMLElement);
  if (!containers.some((node) => node.contains(active))) {
    return false;
  }
  return true;
}

function scheduleServerSync() {
  if (!isSyncEnabled()) {
    return;
  }
  if (!browserSeemsOnline()) {
    updateSyncStatusBanner("offline-pending");
    return;
  }
  if (pendingSyncTimer) {
    clearTimeout(pendingSyncTimer);
  }
  pendingSyncTimer = setTimeout(() => {
    updateSyncStatusBanner("syncing");
    pushToServer().catch((error) => {
      updateSyncStatusBanner(browserSeemsOnline() ? "pending" : "offline-pending");
      console.warn("NEPAS sync push failed:", error?.message || error);
    });
  }, 400);
}

async function pushToServer() {
  const hbChanged = touchDeviceHeartbeat({ kind: "sync" });
  if (hbChanged) {
    persistStateToLocal(state);
    lastLocalWriteAt = Date.now();
    hasPendingLocalChanges = true;
  }
  const writeAt = Math.max(Date.now(), lastLocalWriteAt);
  const cfg = getResolvedSyncConfig();
  if (!cfg.enabled) {
    return;
  }
  if (!browserSeemsOnline()) {
    updateSyncStatusBanner("offline-pending");
    return;
  }

  let mergedShared = getSharedState();
  try {
    const latest = await fetch(withNoCache(cfg.readUrl), { method: "GET", cache: "no-store" });
    if (latest.ok) {
      const remotePayload = await latest.json();
      if (remotePayload && remotePayload.shared) {
        mergedShared = mergeSharedState(remotePayload.shared, mergedShared);
      }
    }
  } catch (_) {
    // Continue with local shared state if remote read fails.
  }

  const payload = {
    shared: mergedShared,
    updatedAt: new Date(writeAt).toISOString()
  };

  if (cfg.provider === "firebase") {
    const res = await fetch(cfg.firebaseWriteUrl, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      throw new Error(`Firebase sync failed: ${res.status}`);
    }
    hasPendingLocalChanges = false;
    lastAppliedServerAt = writeAt;
    updateSyncStatusBanner("synced");
    return;
  }

  if (cfg.provider === "http") {
    const res = await fetch(cfg.httpWriteUrl, {
      method: cfg.httpWriteMethod,
      headers: { "Content-Type": "application/json", ...(cfg.httpHeaders || {}) },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      throw new Error(`HTTP sync failed: ${res.status}`);
    }
    hasPendingLocalChanges = false;
    lastAppliedServerAt = writeAt;
    updateSyncStatusBanner("synced");
    return;
  }

  const res = await fetch(cfg.localApiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    throw new Error(`Local sync failed: ${res.status}`);
  }
  hasPendingLocalChanges = false;
  lastAppliedServerAt = writeAt;
  updateSyncStatusBanner("synced");
}

async function syncFromServer() {
  if (isSyncingFromServer) {
    return;
  }

  isSyncingFromServer = true;
  try {
    const cfg = getResolvedSyncConfig();
    if (!cfg.enabled) {
      return;
    }
    if (!browserSeemsOnline()) {
      updateSyncStatusBanner(hasPendingLocalChanges ? "offline-pending" : "offline");
      return;
    }

    const response = await fetch(withNoCache(cfg.readUrl), {
      method: "GET",
      cache: "no-store"
    });
    if (!response.ok) {
      return;
    }
    const payload = await response.json();
    if (!payload || !payload.shared) {
      return;
    }
    const serverAt = payload.updatedAt ? new Date(payload.updatedAt).getTime() : 0;
    if (!Number.isFinite(serverAt) || serverAt <= 0) {
      return;
    }

    if (serverAt <= lastAppliedServerAt) {
      return;
    }

    if (hasPendingLocalChanges && serverAt < lastLocalWriteAt) {
      return;
    }

    applySharedState(payload.shared);
    lastAppliedServerAt = serverAt;
	    if (serverAt >= lastLocalWriteAt) {
	      hasPendingLocalChanges = false;
	    }
	    persistStateToLocal(state);
	    const hbChanged = touchDeviceHeartbeat({ kind: "sync" });
	    if (hbChanged) {
	      persistStateToLocal(state);
	      lastLocalWriteAt = Date.now();
	      hasPendingLocalChanges = true;
	      scheduleServerSync();
	    }
      updateSyncStatusBanner(hasPendingLocalChanges ? "pending" : "synced");
	  } catch (_) {
    updateSyncStatusBanner(browserSeemsOnline() ? (hasPendingLocalChanges ? "pending" : "offline") : "offline-pending");
    // Keep local-first behavior if sync endpoint is unreachable.
  } finally {
    isSyncingFromServer = false;
  }
}

async function syncWhenOnline(reason = "manual") {
  if (!isSyncEnabled()) {
    return;
  }
  if (!browserSeemsOnline()) {
    updateSyncStatusBanner(hasPendingLocalChanges ? "offline-pending" : "offline");
    return;
  }
  updateSyncStatusBanner("syncing", reason === "online" ? "Network detected. Syncing changes..." : "");
  if (hasPendingLocalChanges) {
    await pushToServer();
  }
  await syncFromServer();
  if (hasPendingLocalChanges) {
    await pushToServer();
  }
  renderAppIfIdle();
}

function getSharedState() {
  const shared = {};
  SHARED_KEYS.forEach((key) => {
    shared[key] = state[key];
  });
  return shared;
}

function applySharedState(shared) {
  const stickySessionUserId = String(localStorage.getItem(SESSION_USER_KEY) || "").trim();
  SHARED_KEYS.forEach((key) => {
    if (shared[key] !== undefined) {
      state[key] = shared[key];
    }
  });
  if (!state.sessionUserId && stickySessionUserId) {
    state.sessionUserId = stickySessionUserId;
  }
  state.settings = normalizeSettings(state.settings);
  state.users = normalizeUsers(mergeRequiredUsers(state.users || []), state.settings);
  state.cases = normalizeCases(state.cases || []);
  state.appointments = normalizeAppointments(Array.isArray(state.appointments) ? state.appointments : []);
  state.staffReports = removeExpiredApprovedReports(Array.isArray(state.staffReports) ? state.staffReports : []);
  state.smsOutbox = normalizeSmsOutbox(Array.isArray(state.smsOutbox) ? state.smsOutbox : []);
  state.deviceHeartbeats = normalizeDeviceHeartbeats(Array.isArray(state.deviceHeartbeats) ? state.deviceHeartbeats : []);
  state.analytics = normalizeAnalytics(Array.isArray(state.analytics) ? state.analytics : []);
  state.assignmentSubmissions = Array.isArray(state.assignmentSubmissions) ? state.assignmentSubmissions : [];
  state.trainingMaterials = removeExpiredMaterials(Array.isArray(state.trainingMaterials) ? state.trainingMaterials : []);
  state.trainingVideos = Array.isArray(state.trainingVideos) ? state.trainingVideos : [];
  state.trainingSubmissions = Array.isArray(state.trainingSubmissions) ? state.trainingSubmissions : [];
  state.trainingCompletions = normalizeTrainingCompletions(Array.isArray(state.trainingCompletions) ? state.trainingCompletions : []);
  state.notifications = normalizeNotifications(Array.isArray(state.notifications) ? state.notifications : []);

  // Keep appointments consistent across devices after sync (no notifications during sync apply).
  if (getCurrentUser()) {
    runAppointmentAutomation({ allowNotifications: false });
  }
}

function normalizeUsers(users, settingsSource) {
  const rolePermissions = getRolePermissionsMap(settingsSource);
  const departmentDirectory = getDepartmentDirectory(settingsSource, users);
  return (users || [])
    .filter((u) => u && typeof u === "object")
    .map((u) => {
      const fallbackRole = "Assessment Officer";
      let role = rolePermissions[u.role] ? u.role : fallbackRole;
      if (role === "Referral Officer" && !isAllowedReferralOfficerUsername(u.username)) {
        role = fallbackRole;
      }
      const department = String(u.department || defaultDepartmentForUser({ ...u, role }) || "").trim();
      return {
        id: String(u.id || ""),
        username: String(u.username || "").trim(),
        email: String(u.email || "").trim().toLowerCase(),
        whatsapp: normalizeWhatsAppNumber(String(u.whatsapp || "").trim()),
        password: String(u.password || "nepas123"),
        name: String(u.name || "Staff User"),
        role,
        department: departmentDirectory.includes(department) ? department : defaultDepartmentForUser({ ...u, role }),
        trainingIdentifier: normalizeTrainingIdentifier(String(u.trainingIdentifier || defaultTrainingIdentifierForUser({ ...u, role }) || "").trim()),
        accountType: String(u.accountType || (role === "External Trainee" ? "non-staff" : "staff")).trim().toLowerCase(),
        county: normalizeCounty(String(u.county || "Nairobi County")),
        facility: String(u.facility || ""),
        cluster: String(u.cluster || "Cluster 1"),
        assignedCounties: Array.isArray(u.assignedCounties) ? u.assignedCounties.map((c) => normalizeCounty(String(c))) : undefined,
        canViewAllReferrals: !!u.canViewAllReferrals,
        escortOfficer: !!u.escortOfficer,
        competencyScore: Math.max(0, Math.min(100, Number(u.competencyScore || 0) || 0)),
        mentorTier: String(u.mentorTier || "").trim(),
        mentorUnlockedAt: String(u.mentorUnlockedAt || "").trim(),
        active: u.active !== false,
        twoFactorLocked: !!u.twoFactorLocked,
        mustChangePassword: u.mustChangePassword !== false
      };
    })
    .filter((u) => u.username.length > 0);
}

function getRolePermissionsMap() {
  const fallbackSettings = (globalThis.__NEPAS_STATE__ && globalThis.__NEPAS_STATE__.settings) || makeDefaultSettings();
  const settings = normalizeSettings(arguments.length > 0 ? arguments[0] : fallbackSettings);
  const custom = {};
  (settings.customRoles || []).forEach((role) => {
    custom[role.name] = Array.isArray(role.permissions) ? role.permissions : [];
  });
  return { ...ROLE_PERMISSIONS, ...custom };
}

function isCustomRole(roleName) {
  const settings = normalizeSettings(state.settings);
  return (settings.customRoles || []).some((role) => role.name === roleName);
}

function normalizeCases(cases) {
  return (cases || [])
    .filter((c) => c && typeof c === "object")
    .map((c) => {
      const timeline = Array.isArray(c.referralTimeline) ? c.referralTimeline : [];
      if (timeline.length === 0 && c.escalationStatus === "External Referral") {
        timeline.push({ ts: c.updatedAt || nowISO(), status: "External Referral", by: c.reviewer || "System" });
      }
      const referralToken = String(c.referralToken || "").trim() || (String(c.escalationStatus || "") === "External Referral" ? generateReferralToken(c) : "");

      return {
        ...c,
	        caseId: String(c.caseId || ""),
	        createdByUsername: String(c.createdByUsername || ""),
	        createdByName: String(c.createdByName || ""),
	        assessedAt: String(c.assessedAt || ""),
	        assessedByUsername: String(c.assessedByUsername || ""),
	        assessedByName: String(c.assessedByName || ""),
	        county: normalizeCounty(c.county || ""),
        facility: String(c.facility || ""),
        location: String(c.location || ""),
        clientName: String(c.clientName || ""),
        contactPhone: String(c.contactPhone || ""),
        age: Number.isFinite(Number(c.age)) ? Number(c.age) : 0,
        dateOfBirth: String(c.dateOfBirth || ""),
        stage: String(c.stage || "onboarding"),
        severity: String(c.severity || "none"),
        score: Number.isFinite(Number(c.score)) ? Number(c.score) : null,
        intakeScreening: c.intakeScreening && typeof c.intakeScreening === "object"
          ? c.intakeScreening
          : { communication: 0, behavior: 0, function: 0, caregiver: 0 },
        intakeScreeningScore: Number.isFinite(Number(c.intakeScreeningScore))
          ? Number(c.intakeScreeningScore)
          : totalScreeningScore(c.intakeScreening || {}),
        assessmentScreening: c.assessmentScreening && typeof c.assessmentScreening === "object"
          ? c.assessmentScreening
          : { communication: 0, behavior: 0, function: 0, caregiver: 0 },
        assessmentScreeningScore: Number.isFinite(Number(c.assessmentScreeningScore))
          ? Number(c.assessmentScreeningScore)
          : totalScreeningScore(c.assessmentScreening || {}),
        screeningInsights: c.screeningInsights && typeof c.screeningInsights === "object"
          ? c.screeningInsights
          : buildScreeningInsights(c.assessmentScreening || c.intakeScreening || {}),
        assessmentTrack: String(c.assessmentTrack || ""),
        longitudinalInsight: String(c.longitudinalInsight || ""),
        assessmentHistory: Array.isArray(c.assessmentHistory) ? c.assessmentHistory : [],
        agentDraftReferral: String(c.agentDraftReferral || ""),
        agentDraftFollowup: String(c.agentDraftFollowup || ""),
        probableCondition: String(c.probableCondition || inferCondition(c)),
        escalationStatus: String(c.escalationStatus || "Not Required"),
        referralFacility: c.referralFacility || "",
        referralToken,
        referralTokenIssuedAt: String(c.referralTokenIssuedAt || ""),
        escortStatus: c.escortStatus || (c.escalationStatus === "External Referral" ? "Pending Escort" : "Not Applicable"),
        referralTimeline: timeline,
	        followups: Array.isArray(c.followups) ? c.followups : [],
	        interventions: Array.isArray(c.interventions) ? c.interventions : [],
	        support: Array.isArray(c.support) ? c.support : [],
	        triage: c.triage && typeof c.triage === "object" ? c.triage : null,
	        arrivedAt: c.arrivedAt || "",
        referralClosedAt: c.referralClosedAt || "",
        cluster: String(c.cluster || deriveClusterForCounty(c.county || "")),
        registeredAt: c.registeredAt || c.createdAt || nowISO(),
        createdAt: c.createdAt || c.registeredAt || nowISO(),
        updatedAt: c.updatedAt || nowISO()
      };
    })
    .filter((c) => c.caseId.length > 0);
}

function normalizeAppointments(appointments) {
  return (appointments || [])
    .filter((a) => a && typeof a === "object" && a.id)
    .map((a) => {
      const statusRaw = String(a.status || "scheduled").toLowerCase();
      const status = ["scheduled", "overdue", "completed", "cancelled"].includes(statusRaw) ? statusRaw : "scheduled";
      return {
        ...a,
        id: String(a.id),
        caseId: String(a.caseId || "").trim().toUpperCase(),
        county: normalizeCounty(String(a.county || "")),
        facility: String(a.facility || ""),
        type: String(a.type || "followup"),
        status,
        dueAt: String(a.dueAt || ""),
        assignedToUsername: String(a.assignedToUsername || "").trim().toLowerCase(),
        createdByUsername: String(a.createdByUsername || "").trim().toLowerCase(),
        notes: String(a.notes || ""),
        reminders: a.reminders && typeof a.reminders === "object" ? a.reminders : { preAt: "", dueAt: "", overdueAt: "" },
        locked: !!a.locked,
        auto: !!a.auto,
        completedAt: String(a.completedAt || ""),
        completedByUsername: String(a.completedByUsername || "").trim().toLowerCase(),
        cancelledAt: String(a.cancelledAt || ""),
        updatedAt: String(a.updatedAt || a.completedAt || a.cancelledAt || a.createdAt || nowISO()),
        createdAt: String(a.createdAt || a.updatedAt || nowISO())
      };
    })
    .filter((a) => a.caseId.length > 0);
}

function normalizeSmsOutbox(items) {
  return (items || [])
    .filter((m) => m && typeof m === "object" && m.id)
    .map((m) => ({
      ...m,
      id: String(m.id),
      caseId: String(m.caseId || "").trim().toUpperCase(),
      county: normalizeCounty(String(m.county || "")),
      facility: String(m.facility || ""),
      toPhone: String(m.toPhone || "").trim(),
      toPhoneMasked: String(m.toPhoneMasked || ""),
      message: String(m.message || ""),
      kind: String(m.kind || "checkin"),
      scheduledAt: String(m.scheduledAt || ""),
      status: String(m.status || "queued"),
      sentAt: String(m.sentAt || ""),
      createdByUsername: String(m.createdByUsername || "").trim().toLowerCase(),
      createdAt: String(m.createdAt || m.updatedAt || nowISO()),
      updatedAt: String(m.updatedAt || m.sentAt || m.createdAt || nowISO()),
      deletedAt: String(m.deletedAt || "")
    }))
    .filter((m) => m.caseId.length > 0);
}

function normalizeDeviceHeartbeats(items) {
  return (items || [])
    .filter((h) => h && typeof h === "object" && h.id)
    .map((h) => ({
      ...h,
      id: String(h.id),
      deviceId: String(h.deviceId || ""),
      username: String(h.username || "").trim().toLowerCase(),
      name: String(h.name || ""),
      role: String(h.role || ""),
      county: normalizeCounty(String(h.county || "")),
      facility: String(h.facility || ""),
      location: String(h.location || ""),
      tz: String(h.tz || ""),
      userAgent: String(h.userAgent || ""),
      platform: String(h.platform || ""),
      lastLoginAt: String(h.lastLoginAt || ""),
      lastSyncAt: String(h.lastSyncAt || ""),
      lastSeenAt: String(h.lastSeenAt || ""),
      lastAlertAt: String(h.lastAlertAt || ""),
      updatedAt: String(h.updatedAt || h.lastSeenAt || h.lastSyncAt || h.lastLoginAt || nowISO()),
      createdAt: String(h.createdAt || h.updatedAt || nowISO())
    }));
}

function normalizeTrainingCompletions(items) {
  return (items || [])
    .filter((entry) => entry && typeof entry === "object" && entry.materialId && entry.username)
    .map((entry) => ({
      id: String(entry.id || `${entry.materialId}:${entry.username}`),
      materialId: String(entry.materialId || "").trim(),
      username: String(entry.username || "").trim().toLowerCase(),
      name: String(entry.name || ""),
      county: normalizeCounty(String(entry.county || "")),
      completedAt: String(entry.completedAt || entry.updatedAt || nowISO()),
      updatedAt: String(entry.updatedAt || entry.completedAt || nowISO()),
      createdAt: String(entry.createdAt || entry.completedAt || nowISO())
    }))
    .sort((a, b) => String(b.completedAt || "").localeCompare(String(a.completedAt || "")));
}

function normalizeSimpleDatedRecords(items) {
  return (items || [])
    .filter((entry) => entry && typeof entry === "object" && entry.id)
    .map((entry) => ({
      ...entry,
      id: String(entry.id),
      createdAt: String(entry.createdAt || entry.completedAt || entry.issuedAt || entry.updatedAt || nowISO()),
      updatedAt: String(entry.updatedAt || entry.completedAt || entry.issuedAt || entry.createdAt || nowISO())
    }))
    .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
}

function normalizeSuccessStories(items) {
  return (items || [])
    .filter((entry) => entry && typeof entry === "object" && entry.id)
    .map((entry) => ({
      id: String(entry.id || ""),
      caseId: String(entry.caseId || "").trim().toUpperCase(),
      county: normalizeCounty(String(entry.county || "")),
      facility: String(entry.facility || ""),
      staffId: String(entry.staffId || "").trim().toLowerCase(),
      staffName: String(entry.staffName || ""),
      impactSummary: String(entry.impactSummary || ""),
      parentQuote: String(entry.parentQuote || ""),
      audioData: String(entry.audioData || ""),
      audioDataStripped: !!entry.audioDataStripped,
      transcription: String(entry.transcription || ""),
      source: String(entry.source || "manual"),
      mentorVerifiedBy: String(entry.mentorVerifiedBy || "").trim().toLowerCase(),
      mentorVerifiedAt: String(entry.mentorVerifiedAt || ""),
      createdAt: String(entry.createdAt || entry.updatedAt || nowISO()),
      updatedAt: String(entry.updatedAt || entry.createdAt || nowISO())
    }))
    .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
}

function normalizeDiscussionRooms(items) {
  return (items || [])
    .filter((entry) => entry && typeof entry === "object" && entry.id)
    .map((entry) => ({
      ...entry,
      id: String(entry.id),
      type: String(entry.type || "peer"),
      status: String(entry.status || "pending"),
      title: String(entry.title || "Discussion Room"),
      topic: String(entry.topic || entry.title || ""),
      prompt: String(entry.prompt || ""),
      roomName: String(entry.roomName || `nepas-discussion-${entry.id}`),
      countyScope: normalizeCounty(String(entry.countyScope || "")),
      createdByUsername: String(entry.createdByUsername || "").trim().toLowerCase(),
      createdByName: String(entry.createdByName || ""),
      participants: Array.isArray(entry.participants) ? entry.participants.map((u) => String(u || "").trim().toLowerCase()).filter(Boolean) : [],
      invitedUsernames: Array.isArray(entry.invitedUsernames) ? entry.invitedUsernames.map((u) => String(u || "").trim().toLowerCase()).filter(Boolean) : [],
      attendance: Array.isArray(entry.attendance) ? entry.attendance : [],
      agentMessages: Array.isArray(entry.agentMessages) ? entry.agentMessages : [],
      summary: entry.summary && typeof entry.summary === "object" ? entry.summary : {},
      summaryReview: entry.summaryReview && typeof entry.summaryReview === "object" ? entry.summaryReview : {},
      recordingLink: String(entry.recordingLink || ""),
      recordingPublishedAt: String(entry.recordingPublishedAt || ""),
      startAt: String(entry.startAt || entry.createdAt || nowISO()),
      startedAt: String(entry.startedAt || ""),
      endAt: String(entry.endAt || ""),
      endedAt: String(entry.endedAt || ""),
      createdAt: String(entry.createdAt || nowISO()),
      updatedAt: String(entry.updatedAt || entry.createdAt || nowISO())
    }))
    .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
}

function normalizeAnalytics(items) {
  return (items || [])
    .filter((a) => a && typeof a === "object" && a.id)
    .map((a) => ({
      ...a,
      id: String(a.id),
      generatedAt: String(a.generatedAt || a.createdAt || nowISO()),
      updatedAt: String(a.updatedAt || a.generatedAt || nowISO()),
      createdAt: String(a.createdAt || a.generatedAt || nowISO()),
      trafficLight: String(a.trafficLight || "green"),
      periodStart: String(a.periodStart || ""),
      periodEnd: String(a.periodEnd || ""),
      summary: a.summary && typeof a.summary === "object" ? a.summary : {},
      alerts: Array.isArray(a.alerts) ? a.alerts : [],
      countyMetrics: Array.isArray(a.countyMetrics) ? a.countyMetrics : [],
      userMetrics: Array.isArray(a.userMetrics) ? a.userMetrics : [],
      leakage: a.leakage && typeof a.leakage === "object" ? a.leakage : {},
      integrity: a.integrity && typeof a.integrity === "object" ? a.integrity : {}
    }))
    .sort((x, y) => String(y.generatedAt || "").localeCompare(String(x.generatedAt || "")));
}

function isSyncEnabled() {
  return getResolvedSyncConfig().enabled;
}

function getResolvedSyncConfig() {
  const userConfig = window.NEPAS_SYNC_CONFIG || {};
  const config = mergeSyncConfig(DEFAULT_SYNC_CONFIG, userConfig);
  const mode = String(config.mode || "auto").toLowerCase();
  const host = (window.location && window.location.hostname) || "";
  const protocol = (window.location && window.location.protocol) || "";
  const isGithubPages = host.endsWith("github.io");
  const isFileProtocol = protocol === "file:";

  if (mode === "off") {
    return { enabled: false };
  }

  if (mode === "firebase") {
    return resolveFirebaseConfig(config);
  }

  if (mode === "http") {
    return resolveHttpConfig(config);
  }

  if (mode === "local") {
    return {
      enabled: true,
      provider: "local",
      localApiUrl: config.localApiUrl || "/api/state",
      readUrl: config.localApiUrl || "/api/state"
    };
  }

  if (isGithubPages || isFileProtocol) {
    if (config.firebase && config.firebase.databaseUrl) {
      return resolveFirebaseConfig(config);
    }
    if (config.http && config.http.readUrl && config.http.writeUrl) {
      return resolveHttpConfig(config);
    }
    return { enabled: false };
  }

  return {
    enabled: true,
    provider: "local",
    localApiUrl: config.localApiUrl || "/api/state",
    readUrl: config.localApiUrl || "/api/state"
  };
}

function resolveFirebaseConfig(config) {
  const dbUrl = String(config.firebase?.databaseUrl || "").replace(/\/+$/, "");
  const path = String(config.firebase?.path || "nepas-demo/state").replace(/^\/+/, "");
  if (!dbUrl) {
    return { enabled: false };
  }
  const authToken = String(config.firebase?.authToken || "").trim();
  const authPart = authToken ? `?auth=${encodeURIComponent(authToken)}` : "";
  const url = `${dbUrl}/${path}.json${authPart}`;
  return {
    enabled: true,
    provider: "firebase",
    readUrl: url,
    firebaseWriteUrl: url
  };
}

function resolveHttpConfig(config) {
  const readUrl = String(config.http?.readUrl || "").trim();
  const writeUrl = String(config.http?.writeUrl || "").trim();
  if (!readUrl || !writeUrl) {
    return { enabled: false };
  }
  return {
    enabled: true,
    provider: "http",
    readUrl,
    httpWriteUrl: writeUrl,
    httpWriteMethod: String(config.http?.writeMethod || "POST").toUpperCase(),
    httpHeaders: config.http?.headers || {}
  };
}

function mergeSyncConfig(base, overrides) {
  return {
    ...base,
    ...overrides,
    firebase: { ...base.firebase, ...(overrides.firebase || {}) },
    http: { ...base.http, ...(overrides.http || {}) }
  };
}

function mergeSharedState(remoteShared, localShared) {
  const merged = { ...remoteShared, ...localShared };

  merged.users = mergeUsersByUsername(remoteShared.users || [], localShared.users || []);
  merged.cases = mergeRecordsById(remoteShared.cases || [], localShared.cases || [], "caseId");
  merged.appointments = mergeModeratedRecords(remoteShared.appointments || [], localShared.appointments || [], "id");
  merged.smsOutbox = mergeModeratedRecords(remoteShared.smsOutbox || [], localShared.smsOutbox || [], "id");
  merged.deviceHeartbeats = mergeModeratedRecords(remoteShared.deviceHeartbeats || [], localShared.deviceHeartbeats || [], "id");
  merged.staffReports = mergeModeratedRecords(remoteShared.staffReports || [], localShared.staffReports || [], "id");
  merged.archiveAccessRequests = mergeModeratedRecords(remoteShared.archiveAccessRequests || [], localShared.archiveAccessRequests || [], "id");
  merged.assignmentSubmissions = mergeModeratedRecords(remoteShared.assignmentSubmissions || [], localShared.assignmentSubmissions || [], "id");
  merged.trainingMaterials = mergeRecordsById(remoteShared.trainingMaterials || [], localShared.trainingMaterials || [], "id");
  merged.trainingVideos = mergeRecordsById(remoteShared.trainingVideos || [], localShared.trainingVideos || [], "id");
  merged.trainingSubmissions = mergeModeratedRecords(remoteShared.trainingSubmissions || [], localShared.trainingSubmissions || [], "id");
  merged.trainingCompletions = mergeRecordsById(remoteShared.trainingCompletions || [], localShared.trainingCompletions || [], "id");
  merged.discussionRooms = mergeModeratedRecords(remoteShared.discussionRooms || [], localShared.discussionRooms || [], "id");
  merged.trainingSimulations = mergeRecordsById(remoteShared.trainingSimulations || [], localShared.trainingSimulations || [], "id");
  merged.microLearningProgress = mergeRecordsById(remoteShared.microLearningProgress || [], localShared.microLearningProgress || [], "id");
  merged.trainingCertificates = mergeRecordsById(remoteShared.trainingCertificates || [], localShared.trainingCertificates || [], "id");
  merged.trainingUpdates = mergeRecordsById(remoteShared.trainingUpdates || [], localShared.trainingUpdates || [], "id");
  merged.successStories = mergeModeratedRecords(remoteShared.successStories || [], localShared.successStories || [], "id");
  merged.trainings = normalizeTrainings(mergeRecordsById(remoteShared.trainings || [], localShared.trainings || [], "id"));
  merged.notifications = mergeNotifications(remoteShared.notifications || [], localShared.notifications || []);
  merged.analytics = mergeModeratedRecords(remoteShared.analytics || [], localShared.analytics || [], "id");
  merged.activity = mergeActivity(remoteShared.activity || [], localShared.activity || []);
  merged.sequence = Math.max(Number(remoteShared.sequence || 0), Number(localShared.sequence || 0));
  merged.staffReports = removeExpiredApprovedReports(merged.staffReports || []);
  merged.notifications = normalizeNotifications(Array.isArray(merged.notifications) ? merged.notifications : []);
  merged.smsOutbox = normalizeSmsOutbox(Array.isArray(merged.smsOutbox) ? merged.smsOutbox : []);
  merged.deviceHeartbeats = normalizeDeviceHeartbeats(Array.isArray(merged.deviceHeartbeats) ? merged.deviceHeartbeats : []);
  merged.trainingCompletions = normalizeTrainingCompletions(Array.isArray(merged.trainingCompletions) ? merged.trainingCompletions : []);
  merged.discussionRooms = normalizeDiscussionRooms(Array.isArray(merged.discussionRooms) ? merged.discussionRooms : []);
  merged.trainingSimulations = normalizeSimpleDatedRecords(Array.isArray(merged.trainingSimulations) ? merged.trainingSimulations : []);
  merged.microLearningProgress = normalizeSimpleDatedRecords(Array.isArray(merged.microLearningProgress) ? merged.microLearningProgress : []);
  merged.trainingCertificates = normalizeSimpleDatedRecords(Array.isArray(merged.trainingCertificates) ? merged.trainingCertificates : []);
  merged.successStories = normalizeSuccessStories(Array.isArray(merged.successStories) ? merged.successStories : []);
  merged.analytics = normalizeAnalytics(Array.isArray(merged.analytics) ? merged.analytics : []);

  return merged;
}

function mergeModeratedRecords(remoteList, localList, idKey) {
  const byId = new Map();
  const upsert = (item) => {
    if (!item || !item[idKey]) {
      return;
    }
    const key = String(item[idKey]);
    const existing = byId.get(key);
    if (!existing) {
      byId.set(key, item);
      return;
    }
    byId.set(key, pickLatestModeratedRecord(existing, item));
  };
  remoteList.forEach(upsert);
  localList.forEach(upsert);
  return Array.from(byId.values());
}

function mergeNotifications(remoteList, localList) {
  const byId = new Map();
  const put = (n) => {
    if (!n || !n.id) {
      return;
    }
    const key = String(n.id);
    const existing = byId.get(key);
    if (!existing) {
      byId.set(key, n);
      return;
    }
    byId.set(key, pickLatestNotification(existing, n));
  };
  remoteList.forEach(put);
  localList.forEach(put);
  return normalizeNotifications(Array.from(byId.values()));
}

function pickLatestNotification(a, b) {
  const aRead = !!a?.readAt;
  const bRead = !!b?.readAt;
  if (aRead && !bRead) {
    return { ...b, ...a };
  }
  if (bRead && !aRead) {
    return { ...a, ...b };
  }
  const av = getModeratedRecordVersion(a);
  const bv = getModeratedRecordVersion(b);
  return bv >= av ? b : a;
}

function normalizeNotifications(list) {
  return (list || [])
    .filter((n) => n && typeof n === "object" && n.id)
    .map((n) => ({
      ...n,
      id: String(n.id),
      toUsername: String(n.toUsername || "").trim().toLowerCase(),
      message: String(n.message || ""),
      ts: String(n.ts || nowISO()),
      readAt: String(n.readAt || ""),
      updatedAt: String(n.updatedAt || n.readAt || n.ts || nowISO())
    }));
}

function pickLatestModeratedRecord(a, b) {
  const aDeleted = !!a?.deletedAt;
  const bDeleted = !!b?.deletedAt;
  if (aDeleted && !bDeleted) {
    return a;
  }
  if (bDeleted && !aDeleted) {
    return b;
  }

  const av = getModeratedRecordVersion(a);
  const bv = getModeratedRecordVersion(b);
  if (bv > av) {
    return b;
  }
  if (av > bv) {
    return a;
  }

  const aApproved = String(a?.status || "") === "Approved";
  const bApproved = String(b?.status || "") === "Approved";
  if (aApproved && !bApproved) {
    return a;
  }
  if (bApproved && !aApproved) {
    return b;
  }
  return b;
}

function getModeratedRecordVersion(item) {
  const times = [
    item?.updatedAt,
    item?.approvedAt,
    item?.submittedAt,
    item?.ts,
    item?.createdAt
  ];
  let max = 0;
  times.forEach((t) => {
    const v = new Date(String(t || "")).getTime();
    if (Number.isFinite(v) && v > max) {
      max = v;
    }
  });
  return max;
}

function mergeUsersByUsername(remoteUsers, localUsers) {
  const byUsername = new Map();
  remoteUsers.forEach((u) => {
    if (u && u.username) byUsername.set(String(u.username).trim(), u);
  });
  localUsers.forEach((u) => {
    if (u && u.username) byUsername.set(String(u.username).trim(), u);
  });
  return Array.from(byUsername.values());
}

function mergeRecordsById(remoteList, localList, idKey) {
  const byId = new Map();
  remoteList.forEach((item) => {
    if (item && item[idKey]) byId.set(String(item[idKey]), item);
  });
  localList.forEach((item) => {
    if (item && item[idKey]) byId.set(String(item[idKey]), item);
  });
  return Array.from(byId.values());
}

function mergeActivity(remoteActivity, localActivity) {
  const byKey = new Map();
  [...remoteActivity, ...localActivity].forEach((a) => {
    if (!a) return;
    const key = `${a.ts || ""}|${a.caseId || ""}|${a.action || ""}|${a.user || ""}`;
    byKey.set(key, { ...a, location: String(a.location || "") });
  });
  return Array.from(byKey.values()).sort((a, b) => String(a.ts || "").localeCompare(String(b.ts || "")));
}

function withNoCache(url) {
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}_t=${Date.now()}`;
}

function normalizeCounty(county) {
  if (!county) {
    return county;
  }

  const map = {
    "busia": "Busia County",
    "bungoma": "Bungoma County",
    "transnzoia": "Transnzoia County",
    "trans nzoia": "Transnzoia County",
    "kakamega": "Kakamega County",
    "nandi": "Nandi County",
    "kisii": "Kisii County",
    "migori": "Migori County",
    "kericho": "Kericho County",
    "bomet": "Bomet County",
    "nakuru": "Nakuru County",
    "muranga": "Muranga County",
    "murang'a": "Muranga County",
    "kiambu": "Kiambu County",
    "nairobi": "Nairobi County",
    "kajiado": "Kajiado County",
    "machakos": "Machakos County",
    "kitui": "Kitui County",
    "makueni": "Makueni County",
    "taita taveta": "Taita Taveta County",
    "kwale": "Kwale County",
    "kilifi": "Kilifi County"
  };

  const trimmed = county.trim();
  const key = trimmed.replace(/county/gi, "").trim().toLowerCase();
  return map[key] || trimmed;
}

function getTrainingAudienceOptions() {
  const safeState = globalThis.__NEPAS_STATE__ || null;
  const settingsSource = safeState?.settings || makeDefaultSettings();
  const usersSource = safeState?.users || [];
  const counties = [...new Set(FACILITY_DIRECTORY.map((item) => normalizeCounty(String(item.county || "").trim())).filter(Boolean))].sort();
  const departments = getDepartmentDirectory(settingsSource, usersSource)
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));
  const identifiers = getTrainingIdentifierDirectory(settingsSource, usersSource)
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));
  return [
    { value: "all-staff", label: "All Staff" },
    { value: "core-team", label: "Core Team" },
    { value: "super-admin-only", label: "Super Admin Only (Maxwel & Steve Wafula)" },
    { value: "assessment-officers", label: "Assessment Officers" },
    { value: "cluster-supervisors", label: "Cluster Supervisors" },
    { value: "referral-team", label: "Referral Team" },
    { value: "caregiver-team", label: "Caregiver Support Team" },
    ...departments.map((department) => ({ value: `department:${department}`, label: `Department: ${department}` })),
    ...identifiers.map((identifier) => ({ value: `identifier:${identifier}`, label: `Identifier: ${identifier}` })),
    ...counties.map((county) => ({ value: `county:${county}`, label: `County: ${county}` }))
  ];
}

function normalizeTrainingAudienceKey(raw) {
  const value = String(raw || "").trim();
  if (!value) {
    return "all-staff";
  }
  const normalized = value.toLowerCase();
  if (normalized.startsWith("county:")) {
    return `county:${normalizeCounty(value.split(":").slice(1).join(":").trim())}`;
  }
  if (normalized.startsWith("department:")) {
    return `department:${value.split(":").slice(1).join(":").trim()}`;
  }
  if (normalized.startsWith("identifier:")) {
    return `identifier:${value.split(":").slice(1).join(":").trim()}`;
  }
  const map = {
    "all staff": "all-staff",
    "all-staff": "all-staff",
    "core team": "core-team",
    "core-team": "core-team",
    "super admin only (maxwel & steve wafula)": "super-admin-only",
    "super-admin-only": "super-admin-only",
    "assessment officers": "assessment-officers",
    "assessment-officers": "assessment-officers",
    "cluster supervisors": "cluster-supervisors",
    "cluster-supervisors": "cluster-supervisors",
    "referral officers": "referral-team",
    "referral team": "referral-team",
    "referral-team": "referral-team",
    "caregiver support team": "caregiver-team",
    "caregiver-team": "caregiver-team"
  };
  return map[normalized] || "all-staff";
}

function normalizeTrainingAudienceKeys(raw) {
  const values = Array.isArray(raw)
    ? raw
    : String(raw || "").split("|");
  const normalized = values
    .map((value) => normalizeTrainingAudienceKey(value))
    .filter(Boolean);
  return Array.from(new Set(normalized.length ? normalized : ["all-staff"]));
}

function getTrainingAudienceLabel(raw) {
  const key = normalizeTrainingAudienceKey(raw);
  if (key.startsWith("county:")) {
    return `County: ${key.slice(7)}`;
  }
  if (key.startsWith("department:")) {
    return `Department: ${key.slice(11)}`;
  }
  if (key.startsWith("identifier:")) {
    return `Identifier: ${key.slice(11)}`;
  }
  const match = getTrainingAudienceOptions().find((item) => item.value === key);
  return match ? match.label : "All Staff";
}

function getTrainingAudienceLabels(raw) {
  return normalizeTrainingAudienceKeys(raw).map((item) => getTrainingAudienceLabel(item)).join(", ");
}

function populateTrainingAudienceSelects() {
  document.querySelectorAll("[data-training-audience-select]").forEach((node) => {
    if (!(node instanceof HTMLSelectElement)) {
      return;
    }
    const selectedValues = node.multiple
      ? normalizeTrainingAudienceKeys(node.dataset.selected || Array.from(node.selectedOptions).map((option) => option.value))
      : normalizeTrainingAudienceKeys(node.value || node.dataset.selected || "all-staff");
    const options = getTrainingAudienceOptions().map((item) => `<option value="${escapeAttr(item.value)}"${selectedValues.includes(item.value) ? " selected" : ""}>${escapeHtml(item.label)}</option>`);
    node.innerHTML = node.multiple ? options.join("") : [`<option value="">Select audience</option>`, ...options].join("");
  });
  bindTrainingAudiencePickers();
}

function bindTrainingAudiencePickers() {
  document.querySelectorAll("[data-audience-picker]").forEach((picker) => {
    if (!(picker instanceof HTMLElement)) {
      return;
    }
    const toggle = picker.querySelector("[data-audience-toggle]");
    const panel = picker.querySelector("[data-audience-panel]");
    const summary = picker.querySelector("[data-audience-summary]");
    const select = picker.querySelector("[data-training-audience-select]");
    if (!(toggle instanceof HTMLButtonElement) || !(panel instanceof HTMLElement) || !(summary instanceof HTMLElement) || !(select instanceof HTMLSelectElement)) {
      return;
    }
    const updateSummary = () => {
      const values = Array.from(select.selectedOptions).map((option) => option.value);
      summary.textContent = values.length ? getTrainingAudienceLabels(values) : "Select one or more audiences";
    };
    updateSummary();
    if (toggle.dataset.bound !== "1") {
      toggle.dataset.bound = "1";
      toggle.addEventListener("click", () => {
        const willOpen = panel.hidden;
        document.querySelectorAll("[data-audience-picker]").forEach((otherPicker) => {
          if (!(otherPicker instanceof HTMLElement)) {
            return;
          }
          const otherPanel = otherPicker.querySelector("[data-audience-panel]");
          const otherToggle = otherPicker.querySelector("[data-audience-toggle]");
          if (otherPanel instanceof HTMLElement) {
            otherPanel.hidden = true;
          }
          if (otherToggle instanceof HTMLButtonElement) {
            otherToggle.setAttribute("aria-expanded", "false");
          }
        });
        panel.hidden = !willOpen;
        toggle.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });
    }
    if (select.dataset.boundSummary !== "1") {
      select.dataset.boundSummary = "1";
      select.addEventListener("change", updateSummary);
      select.addEventListener("input", updateSummary);
    }
  });
}

function isUserInSingleTrainingAudience(user, audienceKey) {
  if (!user) {
    return false;
  }
  const key = normalizeTrainingAudienceKey(audienceKey);
  const username = String(user.username || "").trim().toLowerCase();
  const county = normalizeCounty(String(user.county || "").trim());

  if (key === "all-staff") return true;
  if (key === "core-team") return user.role === "Core Team";
  if (key === "super-admin-only") return ["maxwel.papai", "steve.wafula"].includes(username);
  if (key === "assessment-officers") return user.role === "Assessment Officer";
  if (key === "cluster-supervisors") return user.role === "Cluster Supervisor";
  if (key === "referral-team") return canAccessReferralTracking(user);
  if (key === "caregiver-team") return canAccessSupport(user);
  if (key.startsWith("county:")) return county === normalizeCounty(key.slice(7));
  if (key.startsWith("department:")) {
    const targetDepartment = key.slice(11);
    return String(user.department || "").trim() === targetDepartment || String(user.role || "").trim() === targetDepartment;
  }
  if (key.startsWith("identifier:")) return String(user.trainingIdentifier || "").trim() === key.slice(11);
  return true;
}

function isUserInTrainingAudience(user, audienceKey) {
  return normalizeTrainingAudienceKeys(audienceKey).some((key) => isUserInSingleTrainingAudience(user, key));
}

function canUserSeeTrainingAudience(user, audienceKey, createdByUsername = "") {
  if (!user) {
    return false;
  }
  const username = String(user.username || "").trim().toLowerCase();
  if (username && username === String(createdByUsername || "").trim().toLowerCase()) {
    return true;
  }
  if (canPublishTrainingUpdates(user) || isTrainer(user)) {
    return true;
  }
  return isUserInTrainingAudience(user, audienceKey);
}

function getTrainingAudienceRecipients(audienceKey, excludeUsername = "") {
  const excluded = String(excludeUsername || "").trim().toLowerCase();
  return (state.users || []).filter((user) => {
    const username = String(user?.username || "").trim().toLowerCase();
    const email = String(user?.email || "").trim().toLowerCase();
    if (!username || username === excluded || user?.active === false) {
      return false;
    }
    if (!isUserInTrainingAudience(user, audienceKey)) {
      return false;
    }
    return !!email;
  });
}

function getTrainingAudienceWhatsAppRecipients(audienceKey, excludeUsername = "") {
  const excluded = String(excludeUsername || "").trim().toLowerCase();
  return (state.users || []).filter((user) => {
    const username = String(user?.username || "").trim().toLowerCase();
    const whatsapp = normalizeWhatsAppNumber(String(user?.whatsapp || "").trim());
    if (!username || username === excluded || user?.active === false) {
      return false;
    }
    if (!isUserInTrainingAudience(user, audienceKey)) {
      return false;
    }
    return !!whatsapp;
  });
}

function notifyTrainingAudienceUsers(audienceKey, message, excludeUsername = "") {
  getTrainingAudienceRecipients(audienceKey, excludeUsername).forEach((user) => {
    const username = String(user?.username || "").trim().toLowerCase();
    if (username) {
      notifyUserByUsername(username, message);
    }
  });
}

async function notifyTrainingAudienceByWhatsApp(audienceKey, message, excludeUsername = "") {
  const recipients = getTrainingAudienceWhatsAppRecipients(audienceKey, excludeUsername);
  let sent = 0;
  for (const user of recipients) {
    const result = await sendWhatsAppMessage(
      user.whatsapp,
      `NEPAS Update\n\n${message}\n\nPlease log in to the NEPAS system for full details.`
    );
    if (result.ok) {
      sent += 1;
    }
  }
  return { ok: true, sent, total: recipients.length };
}

async function notifyTrainingAudienceByEmail(audienceKey, {
  subject,
  message,
  notificationType = "training_notice",
  audienceLabel = ""
} = {}, excludeUsername = "") {
  const recipients = getTrainingAudienceRecipients(audienceKey, excludeUsername);
  if (recipients.length === 0) {
    return { ok: true, sent: 0, failed: 0 };
  }

  const results = await Promise.all(
    recipients.map((user) =>
      sendEmailJsEmail({
        toEmail: String(user.email || "").trim().toLowerCase(),
        toName: String(user.name || "Staff"),
        username: String(user.username || ""),
        subject,
        message,
        extraParams: {
          audience: audienceLabel || getTrainingAudienceLabel(audienceKey),
          notification_type: notificationType
        }
      })
    )
  );

  return {
    ok: results.every((result) => result?.ok),
    sent: results.filter((result) => result?.ok).length,
    failed: results.filter((result) => !result?.ok).length
  };
}

function isTrainer(user) {
  return !!user && user.username === "susannah.leppanen";
}

function canPublishTrainingUpdates(user) {
  if (!user) {
    return false;
  }
  return ["maxwel.papai", "steve.wafula"].includes(String(user.username || "").trim().toLowerCase());
}

function canManageTrainingVideos(user) {
  if (!user) {
    return false;
  }
  const username = String(user.username || "").trim().toLowerCase();
  return ["maxwel.papai", "steve.wafula", "susannah.leppanen"].includes(username);
}

function severityBadge(severity) {
  return `<span class="status ${severity}">${title(severity)}</span>`;
}

function isCaseHighRisk(caseRecord) {
  if (!caseRecord) return false;
  if (caseRecord.triage && typeof caseRecord.triage === "object") {
    return !!caseRecord.triage.highRisk;
  }
  const overall = String(caseRecord?.assessmentInas?.fields?.inas_j_overall_risk || "").trim().toLowerCase();
  const total = Number(caseRecord?.assessmentInas?.fields?.inas_i_total || 0);
  return String(caseRecord.severity || "").toLowerCase() === "severe" || overall === "high" || (Number.isFinite(total) && total >= 46);
}

function buildAssessmentTriage(caseRecord, severity) {
  const inasOverall = String(caseRecord?.assessmentInas?.fields?.inas_j_overall_risk || "").trim();
  const inasTotalRaw = String(caseRecord?.assessmentInas?.fields?.inas_i_total || "").trim();
  const inasTotal = Number(inasTotalRaw || 0);
  const overallHigh = String(inasOverall || "").trim().toLowerCase() === "high";
  const inasHigh = Number.isFinite(inasTotal) && inasTotal >= 46;
  const severe = String(severity || "").toLowerCase() === "severe";
  const highRisk = severe || overallHigh || inasHigh;
  const reasons = [];
  if (severe) reasons.push("Assessment severity is Severe");
  if (overallHigh) reasons.push("INAS overall risk is High");
  if (inasHigh) reasons.push("INAS total score is 46+");
  return {
    highRisk,
    inasOverallRisk: inasOverall,
    inasTotal: Number.isFinite(inasTotal) ? inasTotal : 0,
    reason: reasons.join("; "),
    flaggedAt: nowISO(),
    updatedAt: nowISO()
  };
}

function title(value) {
  if (!value) {
    return "-";
  }
  return value
    .replace(/_/g, " ")
    .split(" ")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function nowISO() {
  return new Date().toISOString();
}

function formatDateTime(iso) {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) {
    return "-";
  }
  return dt.toLocaleString();
}

function setDefaultIntakeDateTime() {
  const input = intakeForm ? intakeForm.querySelector("input[name='registrationDateTime']") : null;
  if (!input || input.value) {
    return;
  }

  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  input.value = local;
}

function handleShowPassword() {
  if (!passwordInput || !showPassword) {
    return;
  }
  passwordInput.type = showPassword.checked ? "text" : "password";
}

function ensureCaptchaEnabled() {
  if (!captchaWrap) {
    return;
  }
  captchaWrap.hidden = false;
  createCaptcha();
}

function createCaptcha() {
  if (!captchaQuestion || !captchaAnswer) {
    return;
  }
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  captchaExpected = a + b;
  captchaQuestion.textContent = `${a} + ${b} = ?`;
  captchaAnswer.value = "";
}

function toggleAssistant() {
  if (!assistantPanel) {
    return;
  }
  assistantPanel.hidden = !assistantPanel.hidden;
  if (!assistantPanel.hidden && assistantInput) {
    assistantInput.focus();
  }
  if (!assistantPanel.hidden) {
    ensureAssistantGreeting();
    pushAssistantSystemInsights();
  }
}

function closeAssistant() {
  if (!assistantPanel) {
    return;
  }
  assistantPanel.hidden = true;
}

async function handleAssistantSubmit(event) {
  event.preventDefault();
  const text = String(assistantInput?.value || "").trim();
  if (!text || !assistantMessages) {
    return;
  }

  appendAssistantMessage("user", text);
  if (assistantInput) assistantInput.value = "";

  const thinkingNode = appendAssistantMessage("bot", "NEPAS Agent is reviewing your request...");
  const reply = await assistantReply(text);
  if (thinkingNode && thinkingNode.parentNode) {
    thinkingNode.remove();
  }
  appendAssistantMessage("bot", reply);
}

function appendAssistantMessage(kind, text) {
  if (!assistantMessages) {
    return;
  }
  const node = document.createElement("div");
  node.className = `assistant-msg ${kind}`;
  node.textContent = text;
  assistantMessages.appendChild(node);
  assistantMessages.scrollTop = assistantMessages.scrollHeight;
  return node;
}

function ensureAssistantGreeting() {
  if (!assistantMessages || assistantMessages.children.length > 0) {
    return;
  }
  const user = getCurrentUser();
  appendAssistantMessage("bot", getCountyGreeting(user?.county));
}

function getAssistantVisibleTrainingMaterials(user) {
  return (state.trainingMaterials || [])
    .filter((item) => canUserSeeTrainingAudience(user, item.audienceKeys || item.audienceKey || item.audience, item.byUsername || item.createdByUsername || ""))
    .slice()
    .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")));
}

function getAssistantVisibleTrainingUpdates(user) {
  return (state.trainingUpdates || [])
    .filter((item) => canUserSeeTrainingAudience(user, item.audienceKeys || item.audienceKey || item.audience, item.byUsername || item.createdByUsername || ""))
    .slice()
    .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")));
}

function getAssistantCountyFromMessage(text) {
  const value = String(text || "").toLowerCase();
  const counties = [...new Set(FACILITY_DIRECTORY.map((item) => normalizeCounty(String(item.county || "").trim())).filter(Boolean))];
  return counties.find((county) => {
    const normalized = county.toLowerCase();
    return value.includes(normalized) || value.includes(normalized.replace(" county", ""));
  }) || "";
}

function getAssistantMonthRangeFromMessage(text) {
  const value = String(text || "").toLowerCase();
  const now = new Date();
  let year = now.getFullYear();
  let monthIndex = now.getMonth();
  if (value.includes("last month") || value.includes("previous month")) {
    monthIndex -= 1;
    if (monthIndex < 0) {
      monthIndex = 11;
      year -= 1;
    }
  }
  const monthNames = [
    "january", "february", "march", "april", "may", "june",
    "july", "august", "september", "october", "november", "december"
  ];
  monthNames.forEach((name, idx) => {
    if (value.includes(name)) {
      monthIndex = idx;
    }
  });
  const start = new Date(Date.UTC(year, monthIndex, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, monthIndex + 1, 1, 0, 0, 0, 0));
  return { start, end };
}

function getAssistantAssessmentTime(caseRecord) {
  const value = new Date(String(caseRecord?.assessedAt || caseRecord?.updatedAt || "")).getTime();
  return Number.isFinite(value) ? value : NaN;
}

function buildAssistantCountyReport(text, user) {
  const county = getAssistantCountyFromMessage(text);
  const { start, end } = getAssistantMonthRangeFromMessage(text);
  const startMs = start.getTime();
  const endMs = end.getTime();
  const monthLabel = start.toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const visibleCases = getVisibleCases(user || getCurrentUser());
  const scopedCases = visibleCases.filter((item) => {
    const countyOk = county ? normalizeCounty(String(item.county || "")) === county : true;
    const registeredAt = new Date(String(item.registeredAt || item.createdAt || item.updatedAt || "")).getTime();
    return countyOk && Number.isFinite(registeredAt) && registeredAt >= startMs && registeredAt < endMs;
  });
  const assessed = scopedCases.filter((item) => Number.isFinite(Number(item.score)));
  const highRisk = assessed.filter((item) => isCaseHighRisk(item));
  const referred = scopedCases.filter((item) => String(item.referralFacility || "").trim());
  const arrived = scopedCases.filter((item) => String(item.arrivedAt || "").trim());
  const followups = scopedCases.filter((item) => Array.isArray(item.followups) && item.followups.length > 0);
  const trainings = (state.trainings || []).filter((item) => {
    const countyOk = county
      ? String(item.location || "").toLowerCase().includes(county.toLowerCase().replace(" county", ""))
      : true;
    const ts = new Date(String(item.date || item.createdAt || "")).getTime();
    return countyOk && Number.isFinite(ts) && ts >= startMs && ts < endMs;
  });
  const reports = (state.staffReports || []).filter((item) => {
    const countyOk = county ? normalizeCounty(String(item.countyOrigin || "")) === county : true;
    const ts = new Date(String(item.submittedAt || item.updatedAt || "")).getTime();
    return countyOk && Number.isFinite(ts) && ts >= startMs && ts < endMs;
  });
  const scope = county || "the visible NEPAS counties";
  return (
    `County report for ${scope} during ${monthLabel}:\n` +
    `- Registered cases: ${scopedCases.length}\n` +
    `- Assessments completed: ${assessed.length}\n` +
    `- High-Risk cases: ${highRisk.length}\n` +
    `- Referrals documented: ${referred.length}\n` +
    `- Hospital arrivals documented: ${arrived.length}\n` +
    `- Cases with follow-up activity: ${followups.length}\n` +
    `- Training sessions logged: ${trainings.length}\n` +
    `- Reports submitted: ${reports.length}\n\n` +
    `Summary:\n` +
    `During ${monthLabel}, ${scope} recorded ${scopedCases.length} registered case(s). ${assessed.length} case(s) progressed to assessment, ${highRisk.length} were flagged as High-Risk, and ${referred.length} referral pathway entry/entries were documented. ${arrived.length} arrival confirmation(s) and ${followups.length} follow-up record(s) were captured in the same period.`
  );
}

function buildAssistantCountyLetter(text, user) {
  const county = getAssistantCountyFromMessage(text);
  if (!county) {
    return "Specify the county for the letter, for example: draft a Busia County specific letter.";
  }
  const visibleCases = getVisibleCases(user || getCurrentUser()).filter((item) => normalizeCounty(String(item.county || "")) === county);
  const assessed = visibleCases.filter((item) => Number.isFinite(Number(item.score)));
  const highRisk = assessed.filter((item) => isCaseHighRisk(item));
  const referred = visibleCases.filter((item) => String(item.referralFacility || "").trim());
  return [
    `Subject: NEPAS Pilot Update for ${county}`,
    "",
    "Dear County Director of Health,",
    "",
    `Please receive this formal county-specific update on ongoing NEPAS pilot implementation in ${county}.`,
    `To date, ${visibleCases.length} case(s) have been registered, ${assessed.length} assessment(s) have been completed, ${highRisk.length} High-Risk case(s) have been identified for priority review, and ${referred.length} referral pathway entry/entries have been documented.`,
    "The programme continues to support early identification, timely assessment, referral coordination, and follow-up across the participating facilities and communities.",
    "",
    "We appreciate your continued collaboration in strengthening county-level neurodevelopmental services.",
    "",
    "Yours faithfully,",
    "NEPAS Program Secretariat"
  ].join("\n");
}

function buildAssistantWeeklySnapshot(user) {
  const visibleCases = getVisibleCases(user || getCurrentUser());
  const weekStart = getCurrentIsoWeekStart(new Date());
  const currentWeekStartMs = weekStart.getTime();
  const nextWeekStartMs = currentWeekStartMs + 7 * 24 * 60 * 60 * 1000;
  const lastWeekStartMs = currentWeekStartMs - 7 * 24 * 60 * 60 * 1000;
  const thisWeek = visibleCases.filter((item) => {
    const ts = getAssistantAssessmentTime(item);
    return Number.isFinite(ts) && ts >= currentWeekStartMs && ts < nextWeekStartMs;
  }).length;
  const lastWeek = visibleCases.filter((item) => {
    const ts = getAssistantAssessmentTime(item);
    return Number.isFinite(ts) && ts >= lastWeekStartMs && ts < currentWeekStartMs;
  }).length;
  const diff = thisWeek - lastWeek;
  return (
    `Weekly Pilot Snapshot:\n` +
    `- Assessments this week: ${thisWeek}\n` +
    `- Assessments last week: ${lastWeek}\n` +
    `- Difference: ${diff >= 0 ? "+" : ""}${diff}\n` +
    `- Interpretation: ${diff > 0 ? "assessment throughput increased" : diff < 0 ? "assessment throughput decreased" : "assessment throughput is unchanged"} compared with last week.`
  );
}

function answerWhatsAppAssistantQuery(text) {
  const t = String(text || "").toLowerCase();
  if (!t.includes("whatsapp")) {
    return "";
  }
  const county = getAssistantCountyFromMessage(text);
  if (county && /(county lead|sub-county lead|lead|staff|contact)/.test(t)) {
    const baseContacts = (state.users || [])
      .filter((user) => normalizeCounty(String(user.county || "")) === county && normalizeWhatsAppNumber(String(user.whatsapp || "")))
      .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
    const contacts = /lead|supervisor|coordinator/.test(t)
      ? (() => {
          const narrowed = baseContacts.filter((user) => ["County Coordinator", "Cluster Supervisor", "Super Admin", "Core Team"].includes(String(user.role || "")));
          return narrowed.length ? narrowed : baseContacts;
        })()
      : baseContacts;
    if (contacts.length === 0) {
      return `No WhatsApp contact is saved yet for ${county}.`;
    }
    const lines = contacts.slice(0, 10).map((user) => {
      const role = String(user.role || "Staff");
      const url = makeWhatsAppUrl(user.whatsapp, `Hello ${user.name}, this is a NEPAS system contact check-in.`);
      return `- ${user.name} | ${role} | ${user.whatsapp} | ${url}`;
    });
    return `WhatsApp contacts for ${county}:\n${lines.join("\n")}`;
  }
  if (/(staff whatsapp|whatsapp contacts|contact staff)/.test(t)) {
    const contacts = (state.users || [])
      .filter((user) => normalizeWhatsAppNumber(String(user.whatsapp || "")))
      .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
    if (contacts.length === 0) {
      return "No staff WhatsApp numbers have been saved yet.";
    }
    const lines = contacts.slice(0, 10).map((user) => `- ${user.name} | ${user.role} | ${user.whatsapp}`);
    return `Saved WhatsApp contacts:\n${lines.join("\n")}`;
  }
  return "";
}

function answerOperationalAssistantQuery(text, user) {
  const t = String(text || "").toLowerCase();
  const whatsappAnswer = answerWhatsAppAssistantQuery(text);
  if (whatsappAnswer) {
    return whatsappAnswer;
  }
  if (/(proofread|policy alignment|cog report|mou wording)/.test(t)) {
    return "Policy alignment review is available against the approved NEPAS documents in the agent folder. For full Council of Governors wording checks, upload the signed COG MOU into the approved agent documents folder first.";
  }
  if (/(draft|write|generate).*(letter|correspondence)/.test(t) || (t.includes("specific letter") && !!getAssistantCountyFromMessage(t))) {
    return buildAssistantCountyLetter(text, user);
  }
  if (/(county report|pilot progress|county-specific report|generate a county report|summari|summary)/.test(t)) {
    return buildAssistantCountyReport(text, user);
  }
  if (/(weekly pilot snapshot|weekly snapshot|friday briefing|this week.*last week|last week.*this week)/.test(t)) {
    return buildAssistantWeeklySnapshot(user);
  }
  return "";
}

function answerTrainingAssistantQuery(text, user) {
  const t = String(text || "").toLowerCase();
  const materials = getAssistantVisibleTrainingMaterials(user);
  const updates = getAssistantVisibleTrainingUpdates(user);
  const sessions = (state.trainings || []).slice().sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));

  const asksMaterials = /(learning material|training material|audio material|material uploaded|materials uploaded|uploaded material|uploaded learning|uploaded audio)/.test(t);
  const asksUpdates = /(training update|training updates|any update|updates uploaded|posted update)/.test(t);
  const asksTrainingStatus = /(ongoing training|upcoming training|training session|training sessions)/.test(t);
  const asksLeaderboard = /(leaderboard|county ranking|training completion rate|which county)/.test(t);
  const asksBadges = /(badge|badges|neuro-specialist|master screener|certificate)/.test(t);

  if (asksMaterials) {
    const wantsAudio = /audio|mp3/.test(t);
    const filtered = wantsAudio ? materials.filter((item) => item.materialType === "audio") : materials;
    if (filtered.length === 0) {
      return wantsAudio
        ? "No active MP3 audio training material is currently visible to you."
        : "No active learning material is currently visible to you.";
    }
    const listed = filtered.slice(0, 5).map((item) => {
      const type = item.materialType === "audio" ? "Audio (MP3)" : "PDF";
      return `- ${item.title} | ${type} | ${formatDateTime(item.ts)}`;
    });
    return `Visible learning materials:\n${listed.join("\n")}`;
  }

  if (asksUpdates) {
    if (updates.length === 0) {
      return "No training updates are currently visible to you.";
    }
    const listed = updates.slice(0, 5).map((item) => `- ${item.message} | ${formatDateTime(item.ts)}`);
    return `Recent training updates:\n${listed.join("\n")}`;
  }

  if (asksTrainingStatus) {
    const ongoing = sessions.filter((item) => item.status === "Ongoing");
    const upcoming = sessions.filter((item) => item.status === "Upcoming");
    return `Training status summary: ${ongoing.length} ongoing and ${upcoming.length} upcoming session(s).`;
  }

  if (asksLeaderboard) {
    const top = buildCountyTrainingLeaderboard().slice(0, 3);
    if (!top.length) {
      return "No county leaderboard data is available yet.";
    }
    return `Top counties this month:\n${top.map((entry, index) => `${index + 1}. ${entry.county} - ${entry.rate}% completion`).join("\n")}`;
  }

  if (asksBadges) {
    const badges = getUserTrainingBadges(user);
    return `Your current training rewards:\n${badges.map((badge) => `- ${badge.name}: ${badge.detail}`).join("\n")}`;
  }

  return "";
}

async function assistantReply(text) {
  const remoteReply = await queryServerAgent(text);
  if (remoteReply) {
    return remoteReply;
  }
  const t = String(text || "").toLowerCase();
  const operationsAnswer = answerOperationalAssistantQuery(text, getCurrentUser());
  if (operationsAnswer) {
    return operationsAnswer;
  }
  if (t.startsWith("/monitor_team")) {
    const user = getCurrentUser();
    if (!isMentorUser(user)) {
      return "The /monitor_team view is unlocked for Senior Mentors only.";
    }
    const peers = (state.users || [])
      .filter((peer) => peer && peer.active !== false && String(peer.username || "").trim().toLowerCase() !== String(user.username || "").trim().toLowerCase())
      .filter((peer) => normalizeCounty(String(peer.county || "")) === normalizeCounty(String(user.county || "")) || String(peer.cluster || "") === String(user.cluster || ""))
      .slice(0, 8);
    if (!peers.length) {
      return "No junior peers were found in your current mentor scope.";
    }
    return `Mentor monitor for ${user.county || user.cluster}:\n${peers.map((peer) => `- ${peer.name}: competency ${getUserCompetencyScore(peer)}%`).join("\n")}`;
  }
  if (t.startsWith("/story")) {
    return "Story Mode is ready. Open Referral Tracking, choose a completed referral, then click Story Mode to capture the impact summary or a voice note.";
  }
  const caseMatch = t.match(/(nep-\d{4}-\d{4})/i);
  if (caseMatch) {
    const caseId = String(caseMatch[1] || "").toUpperCase();
    const c = findCase(caseId);
    if (c) {
      const insights = c.screeningInsights || buildScreeningInsights(c.assessmentScreening || c.intakeScreening || {});
      const longitudinal = String(c.longitudinalInsight || "").trim();
      const draftNote = c.agentDraftReferral
        ? " Draft referral letter is ready for clinician review."
        : c.agentDraftFollowup
          ? " Draft follow-up plan is ready for clinician review."
          : "";
      return `AI Case Insight ${c.caseId}: Severity ${title(c.severity)}. Communication: ${insights.communicationRisk}. Social: ${insights.socialRisk}. Motor: ${insights.motorRisk}. Recommended action: ${insights.recommendation}.${longitudinal ? ` Longitudinal review: ${longitudinal}` : ""}${draftNote}`;
    }
    return `I could not find case ${caseId}. Check the case ID and try again.`;
  }
  if (t.includes("missed follow") || t.includes("missed appointment")) {
    const now = Date.now();
    const missed = (state.cases || []).filter((c) => {
      const logs = Array.isArray(c.followups) ? c.followups : [];
      const ts = logs.length ? new Date(String(logs[logs.length - 1]?.ts || "")).getTime() : new Date(String(c.updatedAt || "")).getTime();
      return Number.isFinite(ts) && (now - ts) > 30 * 24 * 60 * 60 * 1000 && c.stage !== "closed";
    });
    return `AI Follow-up Alert: ${missed.length} case(s) have missed follow-up for 30+ days. Prioritize outreach and caregiver engagement.`;
  }
  if (t.includes("predict") || t.includes("risk")) {
    const high = (state.cases || []).filter((c) => c.severity === "severe" && c.stage !== "closed").length;
    return `AI Risk Forecast: ${high} active severe case(s) are likely to need immediate referral follow-up.`;
  }
  if (t.includes("login") || t.includes("2fa") || t.includes("otp")) {
    return "Use username and password first, then enter your registered email and 4-digit OTP. If locked, contact Maxwel or Steve for reset.";
  }
  if (t.includes("intake") || t.includes("register") || t.includes("onboard")) {
    return "Go to Client Intake, fill client name, date of birth, county, location, and screening questions. System will assign case ID automatically.";
  }
  if (t.includes("assessment") || t.includes("score")) {
    return "In Assessment, select case ID and complete clinical plus screening scores. Severe composite score auto-triggers escalation.";
  }
  if (t.includes("referral") || t.includes("escalation")) {
    return "Severe cases move to External Referral with facility and escort timeline. Referral tracking is role-restricted.";
  }
  const trainingAnswer = answerTrainingAssistantQuery(text, getCurrentUser());
  if (trainingAnswer) {
    return trainingAnswer;
  }
  if (t.includes("report") || t.includes("assignment") || t.includes("upload")) {
    return "Use Reports tab to submit reports and assignments. Approvals are visible to Maxwel and Susannah; approved items remain approved after sync.";
  }
  if (t.includes("training") || t.includes("material")) {
    return "Training tab shows ongoing/upcoming sessions. Maxwel uploads learning materials and updates; staff can download active files.";
  }
  if (t.includes("help") || t.includes("support")) {
    return "Use the green Help button to open WhatsApp chat with Maxwel directly.";
  }
  return "I can help with login, intake, assessment, escalation, referral tracking, reports, and training. Ask a specific question.";
}

async function queryServerAgent(text) {
  try {
    const response = await fetch("/api/agent/query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: String(text || ""),
        user: getCurrentUser() ? {
          username: String(getCurrentUser().username || ""),
          name: String(getCurrentUser().name || ""),
          role: String(getCurrentUser().role || ""),
          county: String(getCurrentUser().county || ""),
          cluster: String(getCurrentUser().cluster || ""),
          department: String(getCurrentUser().department || ""),
          trainingIdentifier: String(getCurrentUser().trainingIdentifier || ""),
          accountType: String(getCurrentUser().accountType || "staff")
        } : null
      })
    });
    if (!response.ok) {
      return null;
    }
    const payload = await response.json();
    if (!payload || !payload.answer) {
      return null;
    }
    if (payload.changed) {
      await syncFromServer().catch(() => {});
      renderAppIfIdle();
    }
    const citations = Array.isArray(payload.citations) && payload.citations.length
      ? `\n\nSources:\n- ${payload.citations.join("\n- ")}`
      : "";
    return `${payload.answer}${citations}`;
  } catch (_) {
    return null;
  }
}

function pushAssistantScreeningSuggestion(caseId, source, severity, insights) {
  if (!assistantMessages) {
    return;
  }
  const message =
    `${source} AI Result (${caseId})\n` +
    `Communication Delay: ${insights.communicationRisk}\n` +
    `Social Interaction: ${insights.socialRisk}\n` +
    `Motor Skills: ${insights.motorRisk}\n` +
    `Overall Severity: ${title(severity)}\n` +
    `Recommendation: ${insights.recommendation}`;
  appendAssistantMessage("bot", message);
  if (assistantPanel) {
    assistantPanel.hidden = false;
  }
}

function setupRealtimeScoringAssist() {
  if (intakeForm) {
    const screeningFields = intakeForm.querySelectorAll(
      "select[name='screenComm'], select[name='screenBehavior'], select[name='screenFunction'], select[name='screenCaregiver']"
    );
    screeningFields.forEach((field) => {
      field.addEventListener("change", () => {
        updateRealtimeSuggestion("intake");
      });
      field.addEventListener("input", () => {
        updateRealtimeSuggestion("intake");
      });
    });
  }

  if (assessmentForm) {
    const fields = assessmentForm.querySelectorAll(
      "select[name='caseId'], input[name='score'], select[name='screenComm'], select[name='screenBehavior'], select[name='screenFunction']"
    );
    fields.forEach((field) => {
      field.addEventListener("change", () => {
        updateRealtimeSuggestion("assessment");
      });
      field.addEventListener("input", () => {
        updateRealtimeSuggestion("assessment");
      });
    });
  }
}

function setupIntakeScreeningToolUi() {
  if (!intakeForm) {
    return;
  }
  if (intakeForm.dataset.intakeToolBound === "1") {
    return;
  }
  intakeForm.dataset.intakeToolBound = "1";
  if (intakeScreeningTabs) {
    intakeScreeningTabs.querySelectorAll("[data-intake-screen-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = String(btn.getAttribute("data-intake-screen-tab") || "quick");
        intakeScreeningTabs.querySelectorAll("[data-intake-screen-tab]").forEach((b) => b.classList.toggle("active", b === btn));
        if (key === "tool") {
          const opened = openIntakeScreeningModal();
          if (!opened) {
            // Revert to quick if prerequisites are not met.
            const quick = intakeScreeningTabs.querySelector("[data-intake-screen-tab='quick']");
            if (quick instanceof HTMLElement) {
              intakeScreeningTabs.querySelectorAll("[data-intake-screen-tab]").forEach((b) => b.classList.toggle("active", b === quick));
            }
          }
        } else {
          closeIntakeScreeningModal();
        }
      });
    });
  }

  if (intakeToolSectionTabs) {
    intakeToolSectionTabs.querySelectorAll("[data-tool-section]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = String(btn.getAttribute("data-tool-section") || "s2");
        intakeToolSectionKey = key;
        intakeToolSectionTabs.querySelectorAll("[data-tool-section]").forEach((b) => b.classList.toggle("active", b === btn));
        showIntakeToolSection(key);
      });
    });
  }

  if (intakeScreeningModalClose) {
    intakeScreeningModalClose.addEventListener("click", () => closeIntakeScreeningModal());
  }

  if (intakeScreeningModal) {
    intakeScreeningModal.addEventListener("click", (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.id === "intakeScreeningModal") {
        closeIntakeScreeningModal();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeIntakeScreeningModal();
    }
  });

  // Auto-close after Section 8 is fully answered.
  intakeForm.querySelectorAll("input[name='tool_s8_support'], input[name='tool_s8_missed_school'], input[name='tool_s8_welcome']").forEach((field) => {
    field.addEventListener("change", () => maybeAutoCloseIntakeTool());
  });

  // Derive quick-score fields directly from the detailed screening tool so staff do not score manually.
  intakeForm.querySelectorAll("input[name^='tool_']").forEach((field) => {
    field.addEventListener("change", () => applyAutoDerivedIntakeScores());
    if (field instanceof HTMLInputElement && (field.type === "text" || field.type === "search")) {
      field.addEventListener("input", () => applyAutoDerivedIntakeScores());
    }
  });
  intakeForm.querySelectorAll("select[data-auto-derived='intake']").forEach((field) => {
    if (!(field instanceof HTMLSelectElement)) {
      return;
    }
    field.classList.add("auto-derived-select");
    field.tabIndex = -1;
    field.addEventListener("mousedown", (event) => event.preventDefault());
    field.addEventListener("keydown", (event) => event.preventDefault());
    field.addEventListener("change", () => applyAutoDerivedIntakeScores());
  });

  showIntakeToolSection(intakeToolSectionKey);
  applyAutoDerivedIntakeScores();
}

function openIntakeScreeningModal() {
  if (!intakeScreeningModal) {
    return false;
  }
  const prereq = getMissingIntakeSection1Fields();
  if (prereq.length > 0) {
    alert(`Complete Section 1 (Client Details) first before using the screening tool:\n- ${prereq.join("\n- ")}`);
    intakeScreeningModal.hidden = true;
    return false;
  }
  // Always start from Section 2 when opening the tool.
  intakeToolSectionKey = "s2";
  if (intakeToolSectionTabs) {
    const s2Btn = intakeToolSectionTabs.querySelector("[data-tool-section='s2']");
    if (s2Btn instanceof HTMLElement) {
      intakeToolSectionTabs.querySelectorAll("[data-tool-section]").forEach((b) => b.classList.toggle("active", b === s2Btn));
    }
  }
  intakeScreeningModal.hidden = false;
  showIntakeToolSection(intakeToolSectionKey);
  return true;
}

function closeIntakeScreeningModal() {
  if (!intakeScreeningModal) {
    return;
  }
  intakeScreeningModal.hidden = true;
  if (intakeScreeningTabs) {
    const quick = intakeScreeningTabs.querySelector("[data-intake-screen-tab='quick']");
    if (quick instanceof HTMLElement) {
      intakeScreeningTabs.querySelectorAll("[data-intake-screen-tab]").forEach((b) => b.classList.toggle("active", b === quick));
    }
  }
}

function showIntakeToolSection(key) {
  const sections = {
    s2: document.getElementById("toolSectionS2"),
    s3: document.getElementById("toolSectionS3"),
    s4: document.getElementById("toolSectionS4"),
    s5: document.getElementById("toolSectionS5"),
    s6: document.getElementById("toolSectionS6"),
    s7: document.getElementById("toolSectionS7"),
    s8: document.getElementById("toolSectionS8")
  };
  Object.entries(sections).forEach(([sectionKey, node]) => {
    if (node) {
      node.hidden = sectionKey !== key;
    }
  });
}

function getMissingIntakeSection1Fields() {
  if (!intakeForm) {
    return [];
  }
  const required = [
    ["clientName", "Client Name"],
    ["dateOfBirth", "Date of Birth"],
    ["registrationDateTime", "Registration Date & Time"],
    ["county", "County"],
    ["facility", "Facility"],
    ["location", "Village/Area/Location"],
    ["source", "Source"],
    ["caregiver", "Caregiver Name"],
    ["contactPhone", "Contact Telephone"]
  ];
  const missing = [];
  required.forEach(([name, label]) => {
    const field = intakeForm.querySelector(`[name='${name}']`);
    const value = field && "value" in field ? String(field.value || "").trim() : "";
    if (!value) {
      missing.push(label);
    }
  });
  return missing;
}

function maybeAutoCloseIntakeTool() {
  if (!intakeScreeningModal || intakeScreeningModal.hidden) {
    return;
  }
  if (!intakeForm) {
    return;
  }
  const data = new FormData(intakeForm);
  const a = String(data.get("tool_s8_support") || "").trim();
  const b = String(data.get("tool_s8_missed_school") || "").trim();
  const c = String(data.get("tool_s8_welcome") || "").trim();
  if (a && b && c) {
    closeIntakeScreeningModal();
  }
}

function readIntakeScreeningToolFromForm(formData) {
  const readBool = (name) => {
    const v = formData.get(name);
    return v === "on" || v === "true" || v === "1";
  };
  const readText = (name) => String(formData.get(name) || "").trim();
  const readChoice = (name) => {
    const v = String(formData.get(name) || "").trim();
    return v || "";
  };
  return {
    s2: {
      q1: readBool("tool_s2_q1"),
      q2: readBool("tool_s2_q2"),
      q3: readBool("tool_s2_q3"),
      q4: readBool("tool_s2_q4"),
      q5: readBool("tool_s2_q5"),
      q6: readBool("tool_s2_q6"),
      healthWorkerNoted: readBool("tool_s2_healthworker"),
      earlyIntervention: readText("tool_s2_intervention")
    },
    s3: {
      q1: readBool("tool_s3_q1"),
      q2: readBool("tool_s3_q2"),
      q3: readBool("tool_s3_q3"),
      q4: readBool("tool_s3_q4"),
      q5: readBool("tool_s3_q5"),
      q6: readBool("tool_s3_q6"),
      assistiveDevice: readBool("tool_s3_assistive")
    },
    s4: {
      q1: readBool("tool_s4_q1"),
      q2: readBool("tool_s4_q2"),
      q3: readBool("tool_s4_q3"),
      q4: readBool("tool_s4_q4"),
      q5: readBool("tool_s4_q5"),
      q6: readBool("tool_s4_q6"),
      q7: readBool("tool_s4_q7"),
      q8: readBool("tool_s4_q8"),
      impact: readChoice("tool_s4_impact")
    },
    s5: {
      q1: readBool("tool_s5_q1"),
      q2: readBool("tool_s5_q2"),
      q3: readBool("tool_s5_q3"),
      q4: readBool("tool_s5_q4"),
      q5: readBool("tool_s5_q5"),
      q6: readBool("tool_s5_q6"),
      teacherConcern: readBool("tool_s5_teacher"),
      knownDiagnosis: readText("tool_s5_known_dx")
    },
    s6: {
      q1: readBool("tool_s6_q1"),
      q2: readBool("tool_s6_q2"),
      q3: readBool("tool_s6_q3"),
      q4: readBool("tool_s6_q4"),
      q5: readBool("tool_s6_q5"),
      q6: readBool("tool_s6_q6"),
      affectsSchoolPerformance: readBool("tool_s6_affects")
    },
    s7: {
      q1: readBool("tool_s7_q1"),
      q2: readBool("tool_s7_q2"),
      q3: readBool("tool_s7_q3"),
      q4: readBool("tool_s7_q4"),
      q5: readBool("tool_s7_q5"),
      affectsHomeSchool: readBool("tool_s7_affects")
    },
    s8: {
      needsExtraSupport: readChoice("tool_s8_support"),
      missedSchool: readChoice("tool_s8_missed_school"),
      caregiverWelcomeSupport: readChoice("tool_s8_welcome")
    }
  };
}

function hasAnyNestedToolAnswer(tool) {
  if (!tool || typeof tool !== "object") {
    return false;
  }
  const stack = [tool];
  while (stack.length > 0) {
    const current = stack.pop();
    if (current && typeof current === "object") {
      Object.values(current).forEach((value) => stack.push(value));
      continue;
    }
    if (current === true) {
      return true;
    }
    if (typeof current === "string" && current.trim()) {
      return true;
    }
  }
  return false;
}

function hasAnyIntakeToolAnswer(tool) {
  return hasAnyNestedToolAnswer(tool);
}

function deriveIntakeQuickScoresFromTool(tool) {
  if (!hasAnyIntakeToolAnswer(tool)) {
    return {
      communication: "",
      behavior: "",
      function: "",
      caregiver: ""
    };
  }

  const impactWeight = tool?.s4?.impact === "Severe"
    ? 3
    : tool?.s4?.impact === "Moderate"
      ? 2
      : tool?.s4?.impact === "Mild"
        ? 1
        : 0;
  const supportWeight = tool?.s8?.needsExtraSupport === "Yes" ? 2 : 0;
  const missedSchoolWeight = tool?.s8?.missedSchool === "Yes" ? 2 : 0;
  const welcomeWeight = tool?.s8?.caregiverWelcomeSupport === "Yes"
    ? 2
    : tool?.s8?.caregiverWelcomeSupport === "Unsure"
      ? 1
      : 0;

  const communicationWeight =
    countTrueValues([
      tool?.s2?.q2, tool?.s2?.q3, tool?.s2?.q4, tool?.s2?.q5, tool?.s2?.q6,
      tool?.s5?.q1, tool?.s5?.q2, tool?.s5?.q3, tool?.s5?.q4, tool?.s5?.q5, tool?.s5?.q6,
      tool?.s6?.q1, tool?.s6?.q2, tool?.s6?.q3,
      tool?.s2?.healthWorkerNoted, tool?.s5?.teacherConcern
    ]) + (tool?.s5?.knownDiagnosis ? 1 : 0);

  const behaviorWeight =
    countTrueValues([
      tool?.s4?.q1, tool?.s4?.q2, tool?.s4?.q3, tool?.s4?.q4, tool?.s4?.q5, tool?.s4?.q6, tool?.s4?.q7, tool?.s4?.q8,
      tool?.s5?.q3, tool?.s5?.q4, tool?.s5?.q5, tool?.s5?.q6,
      tool?.s7?.q1, tool?.s7?.q2, tool?.s7?.q3, tool?.s7?.q4, tool?.s7?.q5, tool?.s7?.affectsHomeSchool,
      tool?.s5?.teacherConcern
    ]) + impactWeight;

  const functionWeight =
    countTrueValues([
      tool?.s3?.q1, tool?.s3?.q2, tool?.s3?.q3, tool?.s3?.q4, tool?.s3?.q5, tool?.s3?.q6, tool?.s3?.assistiveDevice,
      tool?.s6?.q4, tool?.s6?.q5, tool?.s6?.q6, tool?.s6?.affectsSchoolPerformance,
      tool?.s2?.q1
    ]) + supportWeight + missedSchoolWeight;

  const caregiverWeight =
    countTrueValues([
      tool?.s2?.healthWorkerNoted,
      tool?.s5?.teacherConcern,
      tool?.s6?.affectsSchoolPerformance,
      tool?.s7?.affectsHomeSchool
    ]) + impactWeight + supportWeight + missedSchoolWeight + welcomeWeight + (tool?.s2?.earlyIntervention ? 1 : 0);

  return {
    communication: String(scoreFromWeightedDomain(communicationWeight, 17)),
    behavior: String(scoreFromWeightedDomain(behaviorWeight, 22)),
    function: String(scoreFromWeightedDomain(functionWeight, 17)),
    caregiver: String(scoreFromWeightedDomain(caregiverWeight, 12))
  };
}

function applyAutoDerivedIntakeScores() {
  if (!intakeForm || !intakeForm.querySelector("[data-auto-derived='intake']")) {
    return;
  }
  const data = new FormData(intakeForm);
  const tool = readIntakeScreeningToolFromForm(data);
  const scores = deriveIntakeQuickScoresFromTool(tool);
  const fieldMap = {
    screenComm: scores.communication,
    screenBehavior: scores.behavior,
    screenFunction: scores.function,
    screenCaregiver: scores.caregiver
  };

  Object.entries(fieldMap).forEach(([name, value]) => {
    const field = intakeForm.querySelector(`select[name='${name}'][data-auto-derived='intake']`);
    if (!(field instanceof HTMLSelectElement)) {
      return;
    }
    field.value = String(value || "");
  });

  updateRealtimeSuggestion("intake");
}

function countCheckedPrefixes(checked, prefixes) {
  const checkedItems = Array.isArray(checked) ? checked : [];
  const prefixList = Array.isArray(prefixes) ? prefixes.filter(Boolean) : [];
  if (checkedItems.length === 0 || prefixList.length === 0) {
    return 0;
  }
  return checkedItems.reduce((sum, item) => {
    const key = String(item || "");
    return sum + (prefixList.some((prefix) => key.startsWith(prefix)) ? 1 : 0);
  }, 0);
}

function scoreWeightFromInasRisk(risk) {
  const normalized = String(risk || "").trim().toLowerCase();
  if (normalized === "high") return 4;
  if (normalized === "moderate") return 3;
  if (normalized === "mild") return 2;
  if (normalized === "low") return 1;
  return 0;
}

function hasAnyAssessmentInasAnswer(tool) {
  return hasAnyNestedToolAnswer(tool);
}

function deriveAssessmentQuickScoresFromInas(tool, caseId) {
  if (!hasAnyAssessmentInasAnswer(tool)) {
    return {
      communication: "",
      behavior: "",
      function: ""
    };
  }

  const section = defaultInasSectionForCase(caseId);
  const communicationPrefixes = {
    b1: ["inas_c1_"],
    b2: ["inas_c2_"],
    b3: ["inas_c3_"]
  };
  const behaviorPrefixes = {
    b1: ["inas_e1_", "inas_f1_"],
    b2: ["inas_e2_", "inas_f2_"],
    b3: ["inas_e3_", "inas_f3_"]
  };
  const functionPrefixes = {
    b1: ["inas_b1_", "inas_d1_", "inas_g1_"],
    b2: ["inas_b2_", "inas_d2_", "inas_g2_"],
    b3: ["inas_b3_", "inas_d3_", "inas_g3_"]
  };

  const overallRiskWeight = scoreWeightFromInasRisk(tool?.fields?.inas_j_overall_risk);
  const totalRiskWeight = Math.max(0, Number(tool?.fields?.inas_i_total || 0) >= 46
    ? 4
    : Number(tool?.fields?.inas_i_total || 0) >= 31
      ? 3
      : Number(tool?.fields?.inas_i_total || 0) >= 16
        ? 2
        : Number(tool?.fields?.inas_i_total || 0) > 0
          ? 1
          : 0);

  const communicationWeight =
    countCheckedPrefixes(tool?.checked, communicationPrefixes[section]) +
    countCheckedPrefixes(tool?.checked, ["inas_j_language"]) +
    Math.max(overallRiskWeight - 1, 0);

  const behaviorWeight =
    countCheckedPrefixes(tool?.checked, behaviorPrefixes[section]) +
    countCheckedPrefixes(tool?.checked, ["inas_j_attention", "inas_j_exec", "inas_j_socio"]) +
    overallRiskWeight +
    totalRiskWeight;

  const functionWeight =
    countCheckedPrefixes(tool?.checked, functionPrefixes[section]) +
    countCheckedPrefixes(tool?.checked, ["inas_j_learning", "inas_j_motor", "inas_j_dev_delay"]) +
    totalRiskWeight;

  return {
    communication: String(scoreFromWeightedDomain(communicationWeight, 8)),
    behavior: String(scoreFromWeightedDomain(behaviorWeight, 15)),
    function: String(scoreFromWeightedDomain(functionWeight, 15))
  };
}

function applyAutoDerivedAssessmentScores() {
  if (!assessmentForm || !assessmentForm.querySelector("[data-auto-derived='assessment']")) {
    return;
  }
  const data = new FormData(assessmentForm);
  const caseId = String(data.get("caseId") || "").trim();
  const inasTool = readInasAssessmentToolFromForm(data);
  const scores = deriveAssessmentQuickScoresFromInas(inasTool, caseId);
  const fieldMap = {
    screenComm: scores.communication,
    screenBehavior: scores.behavior,
    screenFunction: scores.function
  };

  Object.entries(fieldMap).forEach(([name, value]) => {
    const field = assessmentForm.querySelector(`select[name='${name}'][data-auto-derived='assessment']`);
    if (!(field instanceof HTMLSelectElement)) {
      return;
    }
    field.value = String(value || "");
  });

  updateRealtimeSuggestion("assessment");
}

function setupAssessmentInasToolUi() {
  if (!assessmentForm) {
    return;
  }
  if (assessmentForm.dataset.inasToolBound === "1") {
    return;
  }
  assessmentForm.dataset.inasToolBound = "1";

  if (assessmentToolTabs) {
    assessmentToolTabs.querySelectorAll("[data-assess-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = String(btn.getAttribute("data-assess-tab") || "quick");
        assessmentToolTabs.querySelectorAll("[data-assess-tab]").forEach((b) => b.classList.toggle("active", b === btn));
        if (key === "inas") {
          const opened = openAssessmentInasModal();
          if (!opened) {
            const quick = assessmentToolTabs.querySelector("[data-assess-tab='quick']");
            if (quick instanceof HTMLElement) {
              assessmentToolTabs.querySelectorAll("[data-assess-tab]").forEach((b) => b.classList.toggle("active", b === quick));
            }
          }
        } else {
          closeAssessmentInasModal();
        }
      });
    });
  }

  if (assessmentInasSectionTabs) {
    assessmentInasSectionTabs.querySelectorAll("[data-inas-section]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = String(btn.getAttribute("data-inas-section") || "b1");
        inasSectionKey = key;
        assessmentInasSectionTabs.querySelectorAll("[data-inas-section]").forEach((b) => b.classList.toggle("active", b === btn));
        showInasSection(key);
      });
    });
  }

  if (assessmentInasModalClose) {
    assessmentInasModalClose.addEventListener("click", () => closeAssessmentInasModal());
  }

  if (assessmentInasModal) {
    assessmentInasModal.addEventListener("click", (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.id === "assessmentInasModal") {
        closeAssessmentInasModal();
      }
    });
  }

  // Auto risk label (Section I)
  const totalScoreInput = assessmentForm.querySelector("input[name='inas_i_total']");
  if (totalScoreInput) {
    totalScoreInput.addEventListener("input", () => updateInasRiskLabel());
    totalScoreInput.addEventListener("change", () => updateInasRiskLabel());
  }

  // Update recommendation guidance as scoring/profile/recommendation inputs change.
  assessmentForm
    .querySelectorAll("input[name='inas_j_overall_risk'], input[name='inas_i_total'], input[name^='inas_j_'], input[name^='inas_k_']")
    .forEach((field) => field.addEventListener("change", () => updateInasRecommendationAssist()));

  // Keep "No additional recommendation now" mutually exclusive with other Section K selections.
  assessmentForm.querySelectorAll("input[name^='inas_k_']").forEach((field) => {
    field.addEventListener("change", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      enforceInasRecommendationExclusivity(String(target.name || ""));
    });
  });

  if (inasFinishBtn) {
    inasFinishBtn.addEventListener("click", () => finishInasRecommendations());
  }

  if (inasApplySuggestedBtn) {
    inasApplySuggestedBtn.addEventListener("click", () => applyInasSuggestedRecommendations());
  }
  if (inasClearRecsBtn) {
    inasClearRecsBtn.addEventListener("click", () => clearInasRecommendations());
  }

  assessmentForm
    .querySelectorAll("input[name^='inas_'], textarea[name^='inas_'], select[name='caseId']")
    .forEach((field) => {
      field.addEventListener("change", () => applyAutoDerivedAssessmentScores());
      field.addEventListener("input", () => applyAutoDerivedAssessmentScores());
    });

  assessmentForm.querySelectorAll("select[data-auto-derived='assessment']").forEach((field) => {
    if (!(field instanceof HTMLSelectElement)) {
      return;
    }
    field.classList.add("auto-derived-select");
    field.tabIndex = -1;
    field.addEventListener("mousedown", (event) => event.preventDefault());
    field.addEventListener("keydown", (event) => event.preventDefault());
  });

  showInasSection(inasSectionKey);
  updateInasRiskLabel();
  updateInasRecommendationAssist();
  applyAutoDerivedAssessmentScores();
}

function openAssessmentInasModal() {
  if (!assessmentInasModal || !assessmentForm) {
    return false;
  }
  const missing = getMissingAssessmentPrereq();
  if (missing.length > 0) {
    alert(`Complete assessment selection first before using INAS tool:\n- ${missing.join("\n- ")}`);
    assessmentInasModal.hidden = true;
    return false;
  }

  const caseId = String(new FormData(assessmentForm).get("caseId") || "").trim();
  inasSectionKey = defaultInasSectionForCase(caseId);
  if (assessmentInasSectionTabs) {
    const btn = assessmentInasSectionTabs.querySelector(`[data-inas-section='${inasSectionKey}']`);
    if (btn instanceof HTMLElement) {
      assessmentInasSectionTabs.querySelectorAll("[data-inas-section]").forEach((b) => b.classList.toggle("active", b === btn));
    }
  }

  assessmentInasModal.hidden = false;
  showInasSection(inasSectionKey);
  updateInasRiskLabel();
  return true;
}

function closeAssessmentInasModal() {
  if (!assessmentInasModal) {
    return;
  }
  assessmentInasModal.hidden = true;
  updateAssistantInasRecommendationGuidance();
  if (assessmentToolTabs) {
    const quick = assessmentToolTabs.querySelector("[data-assess-tab='quick']");
    if (quick instanceof HTMLElement) {
      assessmentToolTabs.querySelectorAll("[data-assess-tab]").forEach((b) => b.classList.toggle("active", b === quick));
    }
  }
}

function showInasSection(key) {
  const sections = {
    b1: document.getElementById("inasSectionB1"),
    b2: document.getElementById("inasSectionB2"),
    b3: document.getElementById("inasSectionB3"),
    h: document.getElementById("inasSectionH"),
    i: document.getElementById("inasSectionI"),
    j: document.getElementById("inasSectionJ"),
    k: document.getElementById("inasSectionK")
  };
  Object.entries(sections).forEach(([sectionKey, node]) => {
    if (node) {
      node.hidden = sectionKey !== key;
    }
  });
  updateInasRecommendationAssist();
}

function updateInasRiskLabel() {
  if (!assessmentForm || !inasRiskLabel) {
    return;
  }
  const raw = String(new FormData(assessmentForm).get("inas_i_total") || "").trim();
  const n = Number(raw || 0);
  if (!raw || !Number.isFinite(n)) {
    inasRiskLabel.textContent = "-";
    return;
  }
  let label = "Typical Development";
  if (n >= 46) label = "High Risk";
  else if (n >= 31) label = "Moderate Risk";
  else if (n >= 16) label = "Mild Risk";
  inasRiskLabel.textContent = label;
}

function getMissingAssessmentPrereq() {
  if (!assessmentForm) {
    return [];
  }
  const data = new FormData(assessmentForm);
  const missing = [];
  const caseId = String(data.get("caseId") || "").trim();
  const rawScore = String(data.get("score") || "").trim();
  const score = Number(rawScore || 0);
  if (!caseId) missing.push("Case ID");
  if (!rawScore || !Number.isFinite(score) || score < 1 || score > 9) missing.push("Clinical Score (1-9)");
  return missing;
}

function defaultInasSectionForCase(caseId) {
  const c = findCase(String(caseId || "").trim());
  const age = Number(c?.age || 0);
  if (Number.isFinite(age) && age <= 5) return "b1";
  if (Number.isFinite(age) && age <= 10) return "b2";
  return "b3";
}

function computeInasRecommendationData() {
  if (!assessmentForm) {
    return null;
  }
  const data = new FormData(assessmentForm);
  const overall = String(data.get("inas_j_overall_risk") || "").trim();
  const scoreRaw = String(data.get("inas_i_total") || "").trim();
  const score = Number(scoreRaw || 0);
  const caseId = String(data.get("caseId") || "").trim().toUpperCase();

  const flags = {
    language: !!assessmentForm.querySelector("input[name='inas_j_language']")?.checked,
    motor: !!assessmentForm.querySelector("input[name='inas_j_motor']")?.checked,
    learning: !!assessmentForm.querySelector("input[name='inas_j_learning']")?.checked,
    socio: !!assessmentForm.querySelector("input[name='inas_j_socio']")?.checked,
    attention: !!assessmentForm.querySelector("input[name='inas_j_attention']")?.checked,
    exec: !!assessmentForm.querySelector("input[name='inas_j_exec']")?.checked,
    dev: !!assessmentForm.querySelector("input[name='inas_j_dev_delay']")?.checked
  };

  let risk = overall;
  if (!risk && scoreRaw && Number.isFinite(score)) {
    if (score >= 46) risk = "High";
    else if (score >= 31) risk = "Moderate";
    else if (score >= 16) risk = "Mild";
    else risk = "Low";
  }

  if (!risk) {
    return {
      caseId,
      risk: "",
      flags,
      suggestions: []
    };
  }

  const suggestions = [];
  const add = (text) => (suggestions.includes(text) ? null : suggestions.push(text));

  if (risk === "High") {
    add("Multidisciplinary Team Review");
    add("Psychological Assessment");
  }
  if (risk === "Moderate") {
    add("Multidisciplinary Team Review");
  }
  if (flags.language) add("Speech & Language Assessment");
  if (flags.motor) add("Occupational Therapy Assessment");
  if (flags.learning) add("Educational Intervention Plan (IEP)");
  if (flags.socio || flags.dev) add("Psychological Assessment");
  if (flags.attention || flags.exec) add("Behavioural Support Plan");
  if (suggestions.length === 0) {
    add("Multidisciplinary Team Review");
  }

  return {
    caseId,
    risk,
    flags,
    suggestions
  };
}

function upsertAssistantTransient(id, text) {
  if (!assistantMessages) {
    return;
  }
  const nodeId = String(id || "").trim();
  if (!nodeId) {
    return;
  }
  if (!text) {
    const existing = document.getElementById(nodeId);
    if (existing) existing.remove();
    return;
  }
  let node = document.getElementById(nodeId);
  if (!node) {
    node = document.createElement("div");
    node.id = nodeId;
    node.className = "assistant-msg bot";
    assistantMessages.appendChild(node);
  }
  node.textContent = String(text);
  if (assistantPanel) assistantPanel.hidden = false;
  assistantMessages.scrollTop = assistantMessages.scrollHeight;
}

function updateAssistantInasRecommendationGuidance() {
  if (!assessmentInasModal || assessmentInasModal.hidden) {
    upsertAssistantTransient("assistantInasRecommendations", "");
    assistantLastInasRecKey = "";
    return;
  }
  const rec = computeInasRecommendationData();
  if (!rec || !rec.risk) {
    upsertAssistantTransient("assistantInasRecommendations", "");
    assistantLastInasRecKey = "";
    return;
  }

  const selected = assessmentForm ? assessmentForm.querySelectorAll("input[name^='inas_k_']:checked").length : 0;
  const key = `${rec.caseId}|${rec.risk}|${rec.suggestions.join("|")}|${selected}|${inasSectionKey}`;
  if (assistantLastInasRecKey === key) {
    return;
  }
  assistantLastInasRecKey = key;

  const where = inasSectionKey === "k" ? "Recommendations (K)" : "Recommendations (K) when you are ready";
  const lines = [
    `INAS Recommendation Guidance${rec.caseId ? `: ${rec.caseId}` : ""}`,
    `Overall Risk Level: ${rec.risk}`,
    `Selected in Section K: ${selected}`,
    "Suggested recommendations to consider:",
    ...rec.suggestions.map((s) => `- ${s}`),
    `Tip: Open ${where} and tick the appropriate items before clicking "Finish Recommendations".`
  ];
  upsertAssistantTransient("assistantInasRecommendations", lines.join("\n"));
}

function clearInasRecommendations() {
  if (!assessmentForm) {
    return;
  }
  assessmentForm.querySelectorAll("input[name^='inas_k_']").forEach((el) => {
    if (el instanceof HTMLInputElement) {
      el.checked = false;
    }
  });
  updateInasRecommendationAssist();
}

function enforceInasRecommendationExclusivity(changedName) {
  if (!assessmentForm) {
    return;
  }
  const name = String(changedName || "").trim();
  if (!name.startsWith("inas_k_")) {
    return;
  }

  const none = assessmentForm.querySelector("input[name='inas_k_none']");
  const noneChecked = none instanceof HTMLInputElement ? none.checked : false;

  if (name === "inas_k_none" && noneChecked) {
    assessmentForm.querySelectorAll("input[name^='inas_k_']").forEach((el) => {
      if (el instanceof HTMLInputElement && el.name !== "inas_k_none") {
        el.checked = false;
      }
    });
    updateInasRecommendationAssist();
    return;
  }

  // If any other recommendation is checked, uncheck "none".
  const anyOther = Array.from(assessmentForm.querySelectorAll("input[name^='inas_k_']")).some((el) => {
    return el instanceof HTMLInputElement && el.name !== "inas_k_none" && el.checked;
  });
  if (anyOther && none instanceof HTMLInputElement) {
    none.checked = false;
  }
  updateInasRecommendationAssist();
}

function applyInasSuggestedRecommendations() {
  if (!assessmentForm) {
    return;
  }
  const rec = computeInasRecommendationData();
  if (!rec || !rec.risk || rec.suggestions.length === 0) {
    alert("Complete INAS Section I (Scoring) and Section J (Overall Risk Level) first to get recommendation guidance.");
    return;
  }

  const map = {
    "Psychological Assessment": "inas_k_psych",
    "Speech & Language Assessment": "inas_k_slt",
    "Occupational Therapy Assessment": "inas_k_ot",
    "Educational Intervention Plan (IEP)": "inas_k_iep",
    "Behavioural Support Plan": "inas_k_beh",
    "Multidisciplinary Team Review": "inas_k_mdt"
  };

  // Apply suggested checks without blocking the assessor from adjusting manually.
  rec.suggestions.forEach((text) => {
    const name = map[text];
    if (!name) {
      return;
    }
    const el = assessmentForm.querySelector(`input[name='${name}']`);
    if (el instanceof HTMLInputElement) {
      el.checked = true;
    }
  });

  // "None" is mutually exclusive with other selections.
  const none = assessmentForm.querySelector("input[name='inas_k_none']");
  if (none instanceof HTMLInputElement) {
    none.checked = false;
  }

  updateInasRecommendationAssist();
}

function updateInasRecommendationAssist() {
  updateAssistantInasRecommendationGuidance();
  if (!inasAssistBox) {
    return;
  }
  if (!assessmentInasModal || assessmentInasModal.hidden || inasSectionKey !== "k" || !assessmentForm) {
    inasAssistBox.innerHTML = `<p class="muted">NEPAS Assist will suggest recommendations here once you select Overall Risk Level.</p>`;
    if (inasApplySuggestedBtn) inasApplySuggestedBtn.disabled = true;
    if (inasClearRecsBtn) inasClearRecsBtn.disabled = true;
    return;
  }

  const rec = computeInasRecommendationData();
  if (!rec || !rec.risk) {
    inasAssistBox.innerHTML = `<p class="muted">Select <strong>Overall Risk Level</strong> in Section J to see recommendation guidance.</p>`;
    if (inasApplySuggestedBtn) inasApplySuggestedBtn.disabled = true;
    if (inasClearRecsBtn) inasClearRecsBtn.disabled = false;
    return;
  }

  if (inasApplySuggestedBtn) inasApplySuggestedBtn.disabled = rec.suggestions.length === 0;
  if (inasClearRecsBtn) inasClearRecsBtn.disabled = false;

  inasAssistBox.innerHTML = `
    <p><strong>NEPAS Assist:</strong> Before completing Section K, consider the following recommendations based on selected risk/domains:</p>
    <ul>${rec.suggestions.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
    <p class="muted">This guidance is non-diagnostic and supports decision-making for next-step referrals and care planning.</p>
  `;
}

function finishInasRecommendations() {
  if (!assessmentInasModal || assessmentInasModal.hidden || !assessmentForm) {
    return;
  }
  const data = new FormData(assessmentForm);
  const overall = String(data.get("inas_j_overall_risk") || "").trim();
  if (!overall) {
    alert("Select Overall Risk Level in Section J before finishing recommendations.");
    return;
  }
  const anyRecommendation = assessmentForm.querySelectorAll("input[name^='inas_k_']:checked").length > 0;
  if (!anyRecommendation) {
    alert("Select at least one recommendation (or 'No additional recommendation now') before finishing.");
    return;
  }
  closeAssessmentInasModal();
}

function readInasAssessmentToolFromForm(formData) {
  const tool = { checked: [], fields: {} };
  for (const [key, value] of formData.entries()) {
    if (!String(key || "").startsWith("inas_")) {
      continue;
    }
    if (value === "on") {
      tool.checked.push(String(key));
    } else {
      tool.fields[String(key)] = String(value || "").trim();
    }
  }
  tool.fields.inas_j_overall_risk = String(formData.get("inas_j_overall_risk") || "").trim();
  tool.fields.inas_i_total = String(formData.get("inas_i_total") || "").trim();
  return tool;
}

function updateRealtimeSuggestion(context) {
  const payload = getRealtimeScoringPayload(context);
  if (!assistantMessages) {
    return;
  }

  if (!payload) {
    clearRealtimeSuggestion(context);
    return;
  }

  const id = context === "intake" ? "assistantRealtimeIntake" : "assistantRealtimeAssessment";
  let node = document.getElementById(id);
  if (!node) {
    node = document.createElement("div");
    node.id = id;
    node.className = "assistant-msg bot";
    assistantMessages.appendChild(node);
  }

  const lines = [
    `${payload.source} (Ready Before Submit${payload.caseId ? `: ${payload.caseId}` : ""})`,
    `Communication Delay: ${payload.insights.communicationRisk}`,
    `Social Interaction: ${payload.insights.socialRisk}`,
    `Motor Skills: ${payload.insights.motorRisk}`,
    `Overall Severity: ${title(payload.severity)}`,
    `AI Recommended Next Step: ${payload.nextStep}`
  ];
  node.textContent = lines.join("\n");

  if (assistantPanel) {
    assistantPanel.hidden = false;
  }
  if (assistantMessages) {
    assistantMessages.scrollTop = assistantMessages.scrollHeight;
  }
}

function getRealtimeScoringPayload(context) {
  const form = context === "intake" ? intakeForm : assessmentForm;
  if (!form) {
    return null;
  }

  const formData = new FormData(form);
  const rawValues = (context === "assessment"
    ? [formData.get("screenComm"), formData.get("screenBehavior"), formData.get("screenFunction")]
    : [formData.get("screenComm"), formData.get("screenBehavior"), formData.get("screenFunction"), formData.get("screenCaregiver")]
  ).map((v) => String(v ?? "").trim());
  const allScreeningCaptured = rawValues.every((v) => v !== "");
  if (!allScreeningCaptured) {
    return null;
  }

  const screening = readScreeningFromForm(formData);
  const screeningScore = totalScreeningScore(screening);
  const insights = buildScreeningInsights(screening);
  const clinical = context === "assessment" ? Number(formData.get("score") || 0) : 0;
  const rawClinical = context === "assessment" ? String(formData.get("score") || "").trim() : "";
  const caseId = context === "assessment" ? String(formData.get("caseId") || "").trim() : "";
  if (context === "assessment" && (!caseId || !rawClinical || !Number.isFinite(clinical) || clinical < 1 || clinical > 9)) {
    return null;
  }

  const severity = deriveSeverityFromComposite(screeningScore, clinical);
  const nextStep = buildPreSubmitNextStep(context, severity, insights);
  return {
    source: context === "assessment" ? "Assessment Screening AI Result" : "Intake Screening AI Result",
    caseId: caseId || "",
    severity,
    insights,
    nextStep
  };
}

function clearRealtimeSuggestion(context) {
  if (!assistantMessages) {
    return;
  }
  const id = context === "intake" ? "assistantRealtimeIntake" : "assistantRealtimeAssessment";
  const node = document.getElementById(id);
  if (node) {
    node.remove();
  }
}

function buildPreSubmitNextStep(context, severity, insights) {
  const pathway = recommendationForSeverity(severity);
  if (context === "intake") {
    return `Screening signs captured. Review entries, then submit to register the case and proceed to assessment for decision-making. ${insights.recommendation}`;
  }

  if (severity === "severe") {
    const caseIdField = assessmentForm ? assessmentForm.querySelector("select[name='caseId']") : null;
    const selectedCase = findCase(String(caseIdField?.value || "").trim());
    const facility = resolveReferralFacility(selectedCase, selectedCase?.county || "", severity, insights.condition);
    return `Submit when ready. This assessment will auto-escalate to direct external referral to ${facility}. ${insights.recommendation}`;
  }
  if (severity === "moderate") {
    return `Submit when ready. This case will move to intervention for structured support. ${insights.recommendation}`;
  }
  return `Submit when ready. This case will remain on the support pathway with follow-up planning. ${pathway}.`;
}

function pushAssistantSystemInsights() {
  if (!assistantMessages) {
    return;
  }
  const severeOpen = (state.cases || []).filter((c) => isCaseHighRisk(c) && c.stage !== "closed").length;
  const now = Date.now();
  const missed = (state.cases || []).filter((c) => {
    const logs = Array.isArray(c.followups) ? c.followups : [];
    const ts = logs.length ? new Date(String(logs[logs.length - 1]?.ts || "")).getTime() : new Date(String(c.updatedAt || "")).getTime();
    return Number.isFinite(ts) && (now - ts) > 30 * 24 * 60 * 60 * 1000 && c.stage !== "closed";
  }).length;
  const key = `${severeOpen}|${missed}|${state.cases?.length || 0}`;
  if (assistantLastInsightKey === key) {
    return;
  }
  assistantLastInsightKey = key;
  appendAssistantMessage(
    "bot",
    `NEPAS Assist Smart Brief:\nHigh-risk open cases: ${severeOpen}\nMissed follow-ups (30+ days): ${missed}\nAsk me: "analyze case NEP-2026-0001"`
  );
}

