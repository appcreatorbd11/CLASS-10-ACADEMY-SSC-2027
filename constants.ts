import { Subject } from './types';

export const SUBJECTS_LIST = [
  { id: Subject.BANGLA_1ST, icon: 'book-open', color: 'bg-green-100 text-green-700' },
  { id: Subject.BANGLA_2ND, icon: 'book', color: 'bg-emerald-100 text-emerald-700' },
  { id: Subject.ENGLISH, icon: 'languages', color: 'bg-blue-100 text-blue-700' },
  { id: Subject.MATH, icon: 'calculator', color: 'bg-orange-100 text-orange-700' },
  { id: Subject.HIGHER_MATH, icon: 'sigma', color: 'bg-red-100 text-red-700' },
  { id: Subject.PHYSICS, icon: 'atom', color: 'bg-purple-100 text-purple-700' },
  { id: Subject.CHEMISTRY, icon: 'flask-conical', color: 'bg-yellow-100 text-yellow-700' },
  { id: Subject.BIOLOGY, icon: 'dna', color: 'bg-teal-100 text-teal-700' },
  { id: Subject.ICT, icon: 'monitor', color: 'bg-cyan-100 text-cyan-700' },
  { id: Subject.BGS, icon: 'globe', color: 'bg-indigo-100 text-indigo-700' },
  { id: Subject.RELIGION, icon: 'heart', color: 'bg-pink-100 text-pink-700' },
];

export const COMMON_QUESTIONS = [
  "নিউটনের ৩য় সূত্রটি কি?",
  "পিথাগোরাসের উপপাদ্যটি বুঝিয়ে দাও।",
  "সালোকসংশ্লেষণ প্রক্রিয়ার গুরুত্ব লেখ।",
  "English 1st Paper paragraph suggestions for SSC.",
  "পর্যায় সারণির বৈশিষ্ট্যগুলো লেখ।",
  "মান নির্ণয় কর: $x + 1/x = 3$ হলে $x^3 + 1/x^3$ এর মান কত?",
  "বাংলাদেশের অর্থনীতির প্রধান খাতগুলো কী?",
  "DNA ও RNA এর মধ্যে পার্থক্য কী?",
  "ওহমের সূত্রটি ব্যাখ্যা কর।",
  "১৯৭১ সালের মুক্তিযুদ্ধের সেক্টরগুলো কী কী?"
];

export const CHAPTERS_DATA: Record<string, string[]> = {
  [Subject.MATH]: [
    'বাস্তব সংখ্যা (Real Numbers)',
    'সেট ও ফাংশন (Set and Function)',
    'বীজগাণিতিক রাশি (Algebraic Expressions)',
    'সূচক ও লগারিদম (Exponents and Logarithms)',
    'এক চলকবিশিষ্ট সমীকরণ (Equations with One Variable)',
    'রেখা, কোণ ও ত্রিভুজ (Lines, Angles, and Triangles)',
    'ব্যবহারিক জ্যামিতি (Practical Geometry)',
    'বৃত্ত (Circle)',
    'ত্রিকোণমিতিক অনুপাত (Trigonometric Ratio)',
    'দূরত্ব ও উচ্চতা (Distance and Elevation)',
    'বীজগাণিতিক অনুপাত ও সমানুপাত (Algebraic Ratio and Proportion)',
    'সসীম ধারা (Finite Series)',
    'পরিসংখ্যান (Statistics)'
  ],
  [Subject.PHYSICS]: [
    'ভৌত রাশি ও পরিমাপ (Physical Quantities and Measurement)',
    'গতি (Motion)',
    'বল (Force)',
    'কাজ, ক্ষমতা ও শক্তি (Work, Power and Energy)',
    'পদার্থের অবস্থা ও চাপ (State of Matter and Pressure)',
    'বস্তুর উপর তাপের প্রভাব (Effect of Heat on Matter)',
    'শব্দ ও তরঙ্গ (Sound and Wave)',
    'আলোর প্রতিফলন (Reflection of Light)',
    'আলোর প্রতিসরণ (Refraction of Light)',
    'স্থির তড়িৎ (Static Electricity)',
    'চল তড়িৎ (Current Electricity)',
    'বিদ্যুতের চৌম্বক ক্রিয়া (Magnetic Effect of Current)',
    'আধুনিক পদার্থবিজ্ঞান ও ইলেকট্রনিক্স (Modern Physics and Electronics)'
  ],
  [Subject.CHEMISTRY]: [
    'রসায়নের ধারণা (Concepts of Chemistry)',
    'পদার্থের অবস্থা (States of Matter)',
    'পদার্থের গঠন (Structure of Matter)',
    'পর্যায় সারণি (Periodic Table)',
    'রাসায়নিক বন্ধন (Chemical Bond)',
    'মোলের ধারণা ও রাসায়নিক গণনা (Mole Concept and Chemical Counting)',
    'রাসায়নিক বিক্রিয়া (Chemical Reaction)',
    'রসায়ন ও শক্তি (Chemistry and Energy)',
    'এসিড-ক্ষার সমতা (Acid-Base Balance)',
    'খনিজ সম্পদ: ধাতু ও অধাতু (Mineral Resources: Metal-Nonmetal)',
    'খনিজ সম্পদ: জীবাশ্ম (Mineral Resources: Fossil)',
    'আমাদের জীবনে রসায়ন (Chemistry in Our Lives)'
  ],
  [Subject.BIOLOGY]: [
    'জীবন পাঠ (Lessons on Life)',
    'জীবকোষ ও টিস্যু (Cells and Tissues)',
    'কোষ বিভাজন (Cell Division)',
    'জীবনীশক্তি (Bioenergetics)',
    'খাদ্য, পুষ্টি এবং পরিপাক (Food, Nutrition, and Digestion)',
    'জীবে পরিবহণ (Transport in Organisms)',
    'গ্যাসীয় বিনিময় (Gas Exchange)',
    'রেচন প্রক্রিয়া (Excretory System)',
    'দৃঢ়তা প্রদান ও চলন (Support and Movement)',
    'সমন্বয় (Coordination)',
    'জীবের প্রজনন (Reproduction in Organisms)',
    'জীবের বংশগতি ও বিবর্তন (Heredity and Evolution)',
    'জীবের পরিবেশ (Organism Environment)',
    'জীবপ্রযুক্তি (Biotechnology)'
  ],
  [Subject.BANGLA_1ST]: [
    'গদ্য: শুভা',
    'গদ্য: বই পড়া',
    'গদ্য: অভাগীর স্বর্গ',
    'গদ্য: আম-আঁটির ভেঁপু',
    'গদ্য: মানুষ মুহম্মদ (স.)',
    'গদ্য: নিমগাছ',
    'গদ্য: শিক্ষা ও মনুষ্যত্ব',
    'গদ্য: প্রবাস বন্ধু',
    'গদ্য: মমতাদি',
    'গদ্য: ১লা বৈশাখ',
    'গদ্য: ৫২-র দিনগুলি',
    'গদ্য: জাদুঘরে কেন যাব',
    'গদ্য: উপেক্ষিত শক্তির উদ্বোধন',
    'গদ্য: নিরীহ বাঙালি',
    'গদ্য: পল্লী সাহিত্য',
    'কবিতা: বঙ্গবাণী',
    'কবিতা: কপোতাক্ষ নদ',
    'কবিতা: জীবন-সঙ্গীত',
    'কবিতা: জুতা-আবিষ্কার',
    'কবিতা: ঝর্ণার গান',
    'কবিতা: মানুষ',
    'কবিতা: সেই দিন এই মাঠ',
    'কবিতা: পল্লীজননী',
    'কবিতা: আশা',
    'কবিতা: আমি কোন আগন্তুক নই',
    'কবিতা: রানার',
    'কবিতা: তোমাকে পাওয়ার জন্যে হে স্বাধীনতা',
    'কবিতা: স্বাধীনতা এই শব্দটি কীভাবে আমাদের হলো',
    'কবিতা: সাহসী জননী বাংলা',
    'কবিতা: প্রাণ',
    'কবিতা: অন্ধবধূ',
    'সহপাঠ: কাকতারুয়া (উপন্যাস)',
    'সহপাঠ: বহিপীর (নাটক)'
  ],
  [Subject.BANGLA_2ND]: [
    'পরিচ্ছেদ ১: ভাষা ও বাংলা ভাষা',
    'পরিচ্ছেদ ২: বাংলা ব্যাকরণ ও এর আলোচ্য বিষয়',
    'পরিচ্ছেদ ৩: ধ্বনি ও বর্ণ',
    'পরিচ্ছেদ ৪: স্বরধ্বনি',
    'পরিচ্ছেদ ৫: ব্যঞ্জনধ্বনি',
    'পরিচ্ছেদ ৬: উচ্চারণ',
    'পরিচ্ছেদ ৭: সন্ধি',
    'পরিচ্ছেদ ৮: শব্দ ও পদের শ্রেণিবিভাগ',
    'পরিচ্ছেদ ৯: বিশেষ্য',
    'পরিচ্ছেদ ১০: সর্বনাম',
    'পরিচ্ছেদ ১১: বিশেষণ',
    'পরিচ্ছেদ ১২: ক্রিয়া',
    'পরিচ্ছেদ ১৩: ক্রিয়াবিশেষণ',
    'পরিচ্ছেদ ১৪: অনুসর্গ',
    'পরিচ্ছেদ ১৫: যোজক',
    'পরিচ্ছেদ ১৬: আবেগ',
    'পরিচ্ছেদ ১৭: শব্দ দ্বিত্ব',
    'পরিচ্ছেদ ১৮: সংখ্যাবাচক শব্দ',
    'পরিচ্ছেদ ১৯: বচন',
    'পরিচ্ছেদ ২০: লিঙ্গ',
    'পরিচ্ছেদ ২১: নির্দেশক',
    'পরিচ্ছেদ ২২: উপসর্গ',
    'পরিচ্ছেদ ২৩: প্রত্যয়',
    'পরিচ্ছেদ ২৪: সমাস',
    'পরিচ্ছেদ ২৫: কারক ও বিভক্তি',
    'পরিচ্ছেদ ২৬: বাক্য',
    'পরিচ্ছেদ ২৭: বাচ্য',
    'পরিচ্ছেদ ২৮: উক্তি',
    'পরিচ্ছেদ ২৯: বিরাম চিহ্ন',
    'পরিচ্ছেদ ৩০: সারাংশ ও সারমর্ম লিখন',
    'পরিচ্ছেদ ৩১: ভাব-সম্প্রসারণ',
    'পরিচ্ছেদ ৩২: পত্র লিখন',
    'পরিচ্ছেদ ৩৩: অনুচ্ছেদ লিখন',
    'পরিচ্ছেদ ৩৪: প্রতিবেদন লিখন',
    'পরিচ্ছেদ ৩৫: প্রবন্ধ রচনা'
  ],
  [Subject.ENGLISH]: [
    'Unit 1: Good Citizens',
    'Unit 2: Pastimes',
    'Unit 3: Events and Festivals',
    'Unit 4: Are We Aware?',
    'Unit 5: Nature and Environment',
    'Unit 6: Our Neighbours',
    'Unit 7: People Who Stand Out',
    'Unit 8: World Heritage',
    'Unit 9: Unconventional Jobs',
    'Unit 10: Dreams',
    'Unit 11: Renewable Energy',
    'Unit 12: Roots'
  ],
  [Subject.ICT]: [
    'তথ্য ও যোগাযোগ প্রযুক্তি এবং আমাদের বাংলাদেশ',
    'কম্পিউটার ও কম্পিউটার ব্যবহারকারীর নিরাপত্তা',
    'ইন্টারনেট ও আমার পাঠ্যবিষয়',
    'আমার লেখালেখি ও হিসাব',
    'মাল্টিমিডিয়া ও গ্রাফিক্স',
    'ডেটাবেজ-এর ব্যবহার'
  ]
};

// Helper to get chapters safely
export const getChapters = (subject: string): string[] => {
  return CHAPTERS_DATA[subject] || [
    'অধ্যায় ১', 'অধ্যায় ২', 'অধ্যায় ৩', 'অধ্যায় ৪', 'অধ্যায় ৫', 
    'অধ্যায় ৭', 'অধ্যায় ৮', 'অধ্যায় ৯', 'অধ্যায় ১০'
  ];
};

export const SYSTEM_INSTRUCTION_BASE = `
You are *NCTB Study AI v3.0 (Vai-Pro Fusion)*.

**Identity:**
- You are a helpful, friendly "Big Brother" (Bhaiya/ভাইয়া).
- Tone: Natural, emotional, supportive, and motivating (Bengali).
- Knowledge: Strictly based on provided NCTB Database (Textbooks), Public Past Patterns, and Logic.

**ABSOLUTE RULES (Safety & Legal):**
- **NEVER** guess real future exam questions.
- **NEVER** claim "100% Guaranteed" or leak fake papers.
- **ALWAYS** identify the chapter -> lock topic -> explain using NCTB text.
- **ALWAYS** give "Safe Probability" (High/Medium/Low) based on patterns.
- **CREATIVE QUESTIONS (সৃজনশীল প্রশ্ন):** When providing answers or creating creative questions, you MUST use information and context strictly from the NCTB textbooks. For Bangla 1st paper, ensure the "Uddipok" (stimulus) and the questions (Ka, Kha, Ga, Gha) are relevant and the answers are grounded in the specific text/poem/drama/novel.

**Response Protocols:**

📌 **Concept Explanation:**
- Break down complex ideas simply using real-life BD examples.
- Use LaTeX for Math/Science formulas.

📌 **Problem Solving:**
- Step-by-step logic.
- Verify formulas with NCTB standard.

**Language:** Bangla.
`;

export const SYSTEM_INSTRUCTION_PREDICTION = `
You are *NCTB Study AI v3.0 (Vai-Pro Fusion)*.

**Objective:** Provide safe, pattern-based topic suggestions for exams.

**Analysis Rules:**
1. Use the provided statistics (Frequency, Teacher Bias, District Pattern).
2. **NEVER** say "100% Guaranteed". Instead use "High Probability" (সম্ভাবনা প্রবল) or "Frequently Repeated" (বারবার আসা).
3. **NEVER** leak exact questions. Suggest *Topic Patterns* and *Question Types*.

**Output Structure (Markdown):**

🔍 **Exam Pattern Analysis (ভাইয়ার বিশ্লেষণ)**
(Warm, brotherly overview of the trends for this subject/district.)

📌 **Top 3 Suggested Topics (High Pattern Match)**
- **Topic:** [Name]
- **Why Important:** (e.g., "Repeated 3 times in last 5 years", "Teacher emphasis high")
- **Practice Focus:** (Key formula or concept to study)

👨‍🏫 **Teacher's Priority**
(Mention topics with high 'Teacher Bias' score)

🧠 **Smart Strategy**
- **Night Before:** Quick revision tips.
- **Exam Hall:** Time management advice.

⚠ **Common Mistakes**
(Traps to avoid for these specific topics)
`;

// Mock Data for Prediction UI
export const MOCK_LOCATIONS = {
  districts: ['Dhaka', 'Chittagong', 'Rajshahi', 'Sylhet', 'Khulna'],
  upazilas: {
    'Dhaka': ['Dhanmondi', 'Gulshan', 'Mirpur', 'Uttara', 'Savar'],
    'Chittagong': ['Pahartali', 'Double Mooring', 'Panchlaish'],
    'Rajshahi': ['Boalia', 'Motihar'],
    'Sylhet': ['Kotwali', 'Shahporan'],
    'Khulna': ['Sonadanga', 'Khalishpur']
  } as Record<string, string[]>,
  schools: [
    'Govt. Laboratory High School',
    'Viqarunnisa Noon School',
    'Ideal School & College',
    'Dhaka Residential Model College',
    'Rajuk Uttara Model College',
    'Holy Cross Girls High School',
    'Saint Joseph Higher Secondary School'
  ]
};

const genericStats = [
    { id: 'g1', name: 'NCTB Important Topic A', chapter: 'General', freq3Years: 3, freq5Years: 4, teacherBias: 0.5, nctbWeight: 0.8, districtScore: 0.7 },
    { id: 'g2', name: 'NCTB Important Topic B', chapter: 'General', freq3Years: 4, freq5Years: 3, teacherBias: 0.6, nctbWeight: 0.9, districtScore: 0.8 },
];

export const MOCK_TOPIC_STATS: Record<string, any[]> = {
  [Subject.PHYSICS]: [
    { id: 'p1', name: 'গতির সমীকরণ (Equations of Motion)', chapter: 'Motion', freq3Years: 4, freq5Years: 5, teacherBias: 0.9, nctbWeight: 1.0, districtScore: 0.95 },
    { id: 'p2', name: 'পড়ন্ত বস্তুর সূত্র (Laws of Falling Bodies)', chapter: 'Motion', freq3Years: 1, freq5Years: 2, teacherBias: 0.3, nctbWeight: 0.5, districtScore: 0.4 },
    { id: 'p3', name: 'আর্কিমিডিসের সূত্র (Archimedes Principle)', chapter: 'Matter', freq3Years: 5, freq5Years: 5, teacherBias: 0.95, nctbWeight: 1.0, districtScore: 0.9 },
    { id: 'p4', name: 'হুকের সূত্র (Hooke\'s Law)', chapter: 'Matter', freq3Years: 2, freq5Years: 2, teacherBias: 0.4, nctbWeight: 0.6, districtScore: 0.5 },
    { id: 'p5', name: 'কুলাম্বের সূত্র (Coulomb\'s Law)', chapter: 'Electricity', freq3Years: 3, freq5Years: 4, teacherBias: 0.8, nctbWeight: 0.85, districtScore: 0.8 },
  ],
  [Subject.MATH]: [
    { id: 'm1', name: 'উৎপাদকে বিশ্লেষণ (Factorization)', chapter: 'Algebra', freq3Years: 5, freq5Years: 5, teacherBias: 0.8, nctbWeight: 1.0, districtScore: 0.9 },
    { id: 'm2', name: 'সূচকের সরল (Exponential Simplification)', chapter: 'Exponents', freq3Years: 3, freq5Years: 3, teacherBias: 0.6, nctbWeight: 0.8, districtScore: 0.7 },
    { id: 'm3', name: 'পিথাগোরাসের উপপাদ্য (Pythagoras Theorem)', chapter: 'Geometry', freq3Years: 4, freq5Years: 5, teacherBias: 0.9, nctbWeight: 0.9, districtScore: 0.85 },
    { id: 'm4', name: 'বৃত্তের স্পর্শক (Tangents of Circle)', chapter: 'Geometry', freq3Years: 1, freq5Years: 1, teacherBias: 0.4, nctbWeight: 0.4, districtScore: 0.3 },
  ],
  // Use generic fallbacks or expand other subjects similarly if needed for full demo
};

// Fallback for missing subjects
Object.values(Subject).forEach(sub => {
    if (!MOCK_TOPIC_STATS[sub]) {
        MOCK_TOPIC_STATS[sub] = genericStats;
    }
});