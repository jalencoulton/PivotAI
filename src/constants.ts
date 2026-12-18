export const INDUSTRIES = [
  "Technology",
  "Financial Services",
  "Healthcare and Life Sciences",
  "Energy and Utilities",
  "Manufacturing and Industrial Goods",
  "Consumer Goods and Retail",
  "Media, Entertainment and Communications",
  "Transportation and Logistics",
  "Real Estate and Construction",
  "Professional and Business Services",
  "Government and Public Sector",
  "Education and Training",
  "Telecommunications",
  "Agriculture, Food and Natural Resources",
  "Travel, Hospitality and Leisure",
  "Automotive and Mobility",
  "Aerospace, Aviation and Defense",
  "Chemicals and Materials",
  "Mining and Metals",
  "Environmental and Sustainability Services",
  "Insurance and Risk Services",
  "Legal, Compliance and Regulatory Services",
  "Human Resources and Workforce Services",
  "Agriculture Technology and Food Innovation",
  "Personal and Consumer Services",
  "Sports and Recreation",
  "Fashion, Luxury and Lifestyle",
  "Pharmaceuticals, Biotechnology and Research",
  "Security and Protective Services",
  "Nonprofit and Social Impact",
  "Other Specialized Industries"
] as const;

export type Industry = (typeof INDUSTRIES)[number];

export const TECHNICAL_SKILLS = [
  "Python", "JavaScript", "TypeScript", "React", "Node.js", "SQL", "NoSQL", "Cloud Computing (AWS/Azure/GCP)",
  "Machine Learning", "Data Analysis", "Data Visualization", "Software Engineering", "DevOps",
  "Cybersecurity", "Blockchain", "Mobile Development (iOS/Android)", "API Design", "Microservices",
  "Docker", "Kubernetes", "Terraform", "CI/CD", "Testing/QA", "UI/UX Design", "Product Management",
  "Agile/Scrum", "Project Management", "Digital Marketing", "SEO/SEM", "Content Strategy",
  "CRM (Salesforce/HubSpot)", "ERP (SAP/Oracle)", "Business Intelligence", "Tableau", "Power BI",
  "R", "Java", "C++", "C#", "Go", "Rust", "Swift", "Kotlin", "Flutter", "React Native",
  "Natural Language Processing", "Computer Vision", "Deep Learning", "TensorFlow", "PyTorch",
  "Excel (Advanced)", "Financial Modeling", "Risk Management", "Compliance", "Legal Research",
  "M&A (Mergers & Acquisitions)", "Due Diligence", "Post-Merger Integration", "Corporate Strategy",
  "Copywriting", "Technical Writing", "Graphic Design", "Video Editing", "Motion Graphics",
  "Social Media Management", "Public Relations", "Event Planning", "Sales", "Business Development",
  "Account Management", "Customer Success", "Technical Support", "Network Administration",
  "System Architecture", "Database Administration", "Linux/Unix", "Shell Scripting"
];

export const SOFT_SKILLS = [
  "Public Speaking", "Leadership", "Teamwork", "Problem Solving", "Critical Thinking",
  "Emotional Intelligence", "Conflict Resolution", "Mentoring", "Coaching",
  "Intercultural Communication", "Time Management", "Adaptability", "Negotiation",
  "Empathy", "Active Listening", "Presentation Skills", "Strategic Thinking",
  "Decision Making", "Creativity", "Innovation", "Resilience", "Self-Motivation",
  "Collaboration", "Networking", "Influence", "Persuasion", "Storytelling"
];

export const COMMON_SKILLS = [...TECHNICAL_SKILLS, ...SOFT_SKILLS];

export const COMMON_ROLES = [
  "Software Engineer", "Frontend Developer", "Backend Developer", "Full Stack Developer",
  "Data Scientist", "Data Analyst", "Machine Learning Engineer", "DevOps Engineer",
  "Product Manager", "Project Manager", "Program Manager", "UX Designer", "UI Designer",
  "Marketing Manager", "Sales Representative", "Account Executive", "Customer Success Manager",
  "Financial Analyst", "Accountant", "Business Analyst", "Consultant", "HR Manager",
  "Recruiter", "Operations Manager", "Content Writer", "Graphic Designer", "Social Media Manager",
  "M&A Integration Manager", "Corporate Strategy Manager", "Investment Banker",
  "Legal Counsel", "Attorney", "Paralegal", "Teacher", "Professor", "Doctor", "Nurse",
  "Pharmacist", "Architect", "Civil Engineer", "Mechanical Engineer", "Electrical Engineer"
];

export const COMMON_INTERESTS = [
  // Tech Trends
  "Artificial Intelligence", "Generative AI", "Quantum Computing", "Space Exploration",
  "Robotics", "Autonomous Vehicles", "Metaverse", "AR/VR", "Web 3.0", "Edge Computing",
  "Cybersecurity", "Blockchain", "Cloud Technology", "Internet of Things (IoT)",
  "5G Technology", "Biotechnology", "Nanotechnology", "Renewable Energy Tech",
  
  // Industry Sectors
  "Sustainability", "Renewable Energy", "Clean Energy", "Circular Economy", "Fintech",
  "Healthtech", "Edtech", "E-commerce", "Agritech", "Proptech", "Insurtech", "Legaltech",
  "Govtech", "Deeptech", "Biotech", "Medtech", "Pharmaceuticals", "Aerospace",
  "Automotive", "Entertainment", "Gaming", "Real Estate", "Hospitality", "Travel",
  "Retail", "Fashion", "Food & Beverage", "Education", "Non-Profit", "Public Sector",
  
  // Global Themes
  "Climate Action", "Social Justice", "Diversity & Inclusion", "Future of Work",
  "Remote Work", "Decentralization", "Globalization", "Urban Planning",
  "Regenerative Agriculture", "Mental Health Awareness",
  "Digital Privacy", "Data Ethics", "Universal Basic Income", "Space Colonization",
  
  // Personal & Lifestyle
  "Entrepreneurship", "Personal Finance", "Investing", "Mindfulness", "Biohacking",
  "Longevity", "Minimalism", "Digital Nomadism", "Creative Arts", "Photography",
  "Culinary Arts", "Urban Gardening", "DIY / Maker Movement", "Fitness",
  "Mental Health", "Social Impact", "Music Production", "Podcasting",
  "Reading", "Writing", "Volunteering", "Hiking", "Yoga", "Meditation", "Cooking",
  "Learning Languages", "History", "Philosophy", "Psychology", "Sociology"
];
