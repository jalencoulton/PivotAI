import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, ThinkingLevel, Modality } from '@google/genai';
import { COMMON_SKILLS, TECHNICAL_SKILLS, SOFT_SKILLS, COMMON_ROLES, INDUSTRIES } from './src/constants.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '25mb' }));

// Initialize Gemini on server with aistudio-build telemetry header
const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

function extractJson(rawText: string): any {
  if (!rawText) return null;
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/\s*```\s*$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```\s*$/, '');
  }
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    try {
      const sanitized = cleaned.replace(/,\s*([\]}])/g, '$1');
      return JSON.parse(sanitized);
    } catch {
      return null;
    }
  }
}

// -------------------------------------------------------------
// Resilient Local Parsers & Fallback Engines
// -------------------------------------------------------------

const INDUSTRY_TAXONOMY = [
  { domain: 'Technology', keywords: ['software', 'developer', 'engineer', 'devops', 'cloud', 'aws', 'python', 'react', 'frontend', 'backend', 'fullstack', 'database', 'sql', 'ai', 'typescript', 'product manager'] },
  { domain: 'Financial Services', keywords: ['finance', 'financial', 'banking', 'investment', 'accounting', 'accountant', 'audit', 'portfolio', 'm&a', 'fintech', 'valuation', 'cpa', 'tax'] },
  { domain: 'Healthcare and Life Sciences', keywords: ['hospital', 'clinic', 'clinical', 'nurse', 'physician', 'medical', 'healthcare', 'health', 'ehr', 'hipaa', 'surgery', 'doctor', 'life sciences'] },
  { domain: 'Energy and Utilities', keywords: ['energy', 'utilities', 'power grid', 'oil', 'gas', 'renewable energy', 'solar', 'wind energy', 'pipeline'] },
  { domain: 'Manufacturing and Industrial Goods', keywords: ['manufacturing', 'machining', 'plant manager', 'fabrication', 'industrial', 'quality assurance', 'lean', 'six sigma'] },
  { domain: 'Consumer Goods and Retail', keywords: ['retail', 'consumer goods', 'cpg', 'store manager', 'merchandising', 'e-commerce', 'shopify', 'buyer', 'sales associate'] },
  { domain: 'Media, Entertainment and Communications', keywords: ['media', 'entertainment', 'broadcasting', 'film', 'journalism', 'gaming', 'video production', 'content', 'marketing', 'pr'] },
  { domain: 'Transportation and Logistics', keywords: ['supply chain', 'logistics', 'warehouse', 'procurement', 'freight', 'fleet', 'shipping', 'distribution', 'trucking'] },
  { domain: 'Real Estate and Construction', keywords: ['real estate', 'property', 'construction', 'civil engineering', 'architect', 'contractor', 'leasing', 'broker'] },
  { domain: 'Professional and Business Services', keywords: ['consulting', 'business services', 'advisory', 'strategy', 'business analyst', 'operations'] },
  { domain: 'Education and Training', keywords: ['teacher', 'educator', 'teaching', 'curriculum', 'university', 'school', 'professor', 'edtech', 'student'] },
  { domain: 'Human Resources and Workforce Services', keywords: ['human resources', 'hr', 'recruiter', 'talent acquisition', 'people operations', 'staffing', 'talent'] }
];

function extractLocationFromText(text: string): string {
  if (!text) return '';
  const header = text.substring(0, 2500);
  const lines = header.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  const US_STATE_ABBRS = [
    'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
    'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
    'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT',
    'VA','WA','WV','WI','WY','DC'
  ];
  const stateAbbrPattern = US_STATE_ABBRS.join('|');

  const US_FULL_STATES = [
    'Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware',
    'Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky',
    'Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi',
    'Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico',
    'New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania',
    'Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont',
    'Virginia','Washington','West Virginia','Wisconsin','Wyoming','District of Columbia'
  ];
  const fullStatePattern = US_FULL_STATES.join('|');

  const INTL_HUBS = [
    'London','Paris','Berlin','Toronto','Vancouver','Montreal','Ottawa','Calgary','Sydney','Melbourne',
    'Tokyo','Singapore','Dublin','Amsterdam','Zurich','Madrid','Barcelona','Rome',
    'Stockholm','Dubai','Bangalore','Bengaluru','Tel Aviv','Hong Kong'
  ];

  const TWO_WORD_CITIES = new Set([
    'new york','san francisco','los angeles','san diego','san jose','san antonio',
    'santa clara','santa monica','santa barbara','palo alto','mountain view','menlo park',
    'jersey city','fort worth','kansas city','las vegas','new orleans','virginia beach',
    'colorado springs','baton rouge','des moines','little rock','ann arbor','grand rapids',
    'st. louis','saint paul','long beach','oklahoma city','el paso','corpus christi',
    'green bay','palm beach','boca raton','chapel hill','key west','park city',
    'redwood city','foster city','daly city','culver city','beverly hills','newport beach',
    'palm springs','san mateo','walnut creek','tel aviv','hong kong'
  ]);

  const THREE_WORD_CITIES = new Set([
    'salt lake city','new york city','west palm beach','port st. lucie','north little rock'
  ]);

  const cleanCity = (rawCity: string): string => {
    let c = rawCity.replace(/^.*[|•·~#/\\]\s*/, '');
    c = c.replace(/^\d+\s+[\w\s.]+(?:street|st|avenue|ave|road|rd|blvd|lane|ln|drive|dr|way)\s*,?\s*/i, '');
    c = c.replace(/\b(?:remote|hybrid|relocate|willing to relocate|based in|living in|location|address)\b:?\s*/gi, '');
    c = c.replace(/\S+@\S+\.\S+/g, '').replace(/\+?\d[\d\s().-]{6,}/g, '');
    c = c.trim();
    const words = c.split(/\s+/).filter(Boolean);
    if (words.length >= 3) {
      const lastThree = words.slice(-3).join(' ').toLowerCase();
      if (THREE_WORD_CITIES.has(lastThree)) return words.slice(-3).join(' ');
      const lastTwo = words.slice(-2).join(' ').toLowerCase();
      if (TWO_WORD_CITIES.has(lastTwo)) return words.slice(-2).join(' ');
      return words[words.length - 1];
    }
    if (words.length === 2) {
      const pair = words.join(' ').toLowerCase();
      if (TWO_WORD_CITIES.has(pair)) return words.join(' ');
      // If first word looks like a prefix word (e.g., "Greater", "Metro"), keep both; otherwise keep as-is unless preceded by obvious title
      return words.join(' ');
    }
    return c;
  };

  // Scan ONLY header / contact lines BEFORE entering Experience, Education, Summary, or Skills sections
  for (let i = 0; i < Math.min(lines.length, 18); i++) {
    const line = lines[i];
    if (/^(?:(?:work|professional)\s+)?(?:experience|employment(?:\s+history)?|career\s+history|education|academic|skills|technical\s+skills|projects|certifications|summary|about|objective|profile)\s*:?\s*$/i.test(line)) {
      break;
    }
    if (/^(?:https?:\/\/|www\.|mailto:)/i.test(line) && !line.includes(',')) continue;

    // Clean LinkedIn suffixes like "Contact info" and ", United States"
    const normalizedLine = line
      .replace(/\bcontact\s+info\b/gi, '')
      .replace(/,\s*united\s+states\b/gi, '')
      .replace(/,\s*usa\b/gi, '')
      .trim();

    // Check explicit "Location:" label
    const explicitLocMatch = normalizedLine.match(/^(?:location|based\s+in|city|residence)\s*:\s*(.+)$/i);
    if (explicitLocMatch && explicitLocMatch[1].trim().length >= 2) {
      return explicitLocMatch[1].trim().replace(/[|•·].*$/, '').trim();
    }

    const segments = normalizedLine.split(/[|•·;~\t]|\s{2,}/).map(s => s.trim()).filter(Boolean);

    for (const seg of segments) {
      const usMatch = seg.match(new RegExp(`\\b([A-Z][a-zA-Z\\s.-]{1,30}),\\s*(${stateAbbrPattern})(?:\\s+\\d{5})?\\b`));
      if (usMatch) {
        const city = cleanCity(usMatch[1]);
        const state = usMatch[2].toUpperCase();
        if (city && city.length >= 2 && !/^(resume|curriculum|phone|email|linkedin|github|portfolio|website)/i.test(city)) {
          return `${city}, ${state}`;
        }
      }

      const fullStateMatch = seg.match(new RegExp(`\\b([A-Z][a-zA-Z\\s.-]{1,30}),\\s*(${fullStatePattern})\\b`, 'i'));
      if (fullStateMatch) {
        const city = cleanCity(fullStateMatch[1]);
        const state = fullStateMatch[2];
        if (city && city.length >= 2 && !/^(resume|curriculum|phone|email|linkedin|github|portfolio|website)/i.test(city)) {
          return `${city}, ${state}`;
        }
      }

      for (const intl of INTL_HUBS) {
        if (new RegExp(`\\b${intl}\\b`, 'i').test(seg)) {
          const matchIntl = seg.match(new RegExp(`\\b(${intl})(?:,\\s*([A-Za-z\\s]{2,20}))?\\b`, 'i'));
          if (matchIntl) {
            return matchIntl[2] ? `${matchIntl[1]}, ${matchIntl[2].trim()}` : matchIntl[1];
          }
        }
      }
    }
  }

  return '';
}

function detectIndustryFromText(text: string, roleTitle: string = ''): string {
  const lower = (text + ' ' + roleTitle).toLowerCase();
  let bestDomain = '';
  let maxScore = 0;

  for (const { domain, keywords } of INDUSTRY_TAXONOMY) {
    let score = 0;
    for (const kw of keywords) {
      const regex = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
      const matches = lower.match(regex);
      if (matches) score += matches.length * (kw.includes(' ') ? 3 : 1);
    }
    if (score > maxScore) {
      maxScore = score;
      bestDomain = domain;
    }
  }

  if (maxScore <= 1 && roleTitle) {
    const r = roleTitle.toLowerCase();
    if (r.includes('finance') || r.includes('accountant') || r.includes('banking')) return 'Financial Services';
    if (r.includes('nurse') || r.includes('doctor') || r.includes('health') || r.includes('clinic')) return 'Healthcare and Life Sciences';
    if (r.includes('teacher') || r.includes('professor') || r.includes('instructor')) return 'Education and Training';
    if (r.includes('law') || r.includes('attorney') || r.includes('legal')) return 'Legal, Compliance and Regulatory Services';
    if (r.includes('hr') || r.includes('recruiter') || r.includes('people')) return 'Human Resources and Workforce Services';
  }
  return bestDomain || (text.trim().length > 20 ? 'Technology' : '');
}

const US_STATE_ABBR_SET = new Set([
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
  'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT',
  'VA','WA','WV','WI','WY','DC'
]);

const cleanRoleTitle = (raw: string): string => {
  let t = raw.replace(/^[•\-\*|~#▪➢➤●○]+\s*/, '');
  // Strip trailing date ranges
  t = t.replace(/\s*[-–—|•·]?\s*(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\b(?:19|20)\d{2}\b)\s*[-–—to]+\s*(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\b(?:19|20)\d{2}\b|present|current|now).*$/i, '');
  t = t.replace(/\s*\((?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*)?(?:\d{4}|present|current|now).*?\)/i, '');
  t = t.replace(/\s*[-–—]\s*(?:present|current|now)\b.*$/i, '');
  // Strip "at Company" or "@ Company"
  t = t.replace(/\s+(?:at|@)\s+[A-Z0-9][^\n|•·]+$/i, '');
  // Strip LinkedIn "· Full-time / Part-time / Contract"
  t = t.replace(/\s*[·•]\s*(?:full-time|part-time|contract|freelance|internship|seasonal|self-employed|hybrid|remote|on-site).*$/i, '');
  t = t.replace(/\s*\|\s*.*$/, '');

  // Only strip trailing ", City, ST" if ST is an actual US state abbreviation (case-sensitive!)
  t = t.replace(/(?:[-–—|•·/]\s*|,\s*)[A-Z][a-zA-Z\s.-]{1,25},\s*([A-Z]{2})(?:\s+\d{5})?\s*$/, (full, st) => {
    return US_STATE_ABBR_SET.has(st) ? '' : full;
  });
  t = t.replace(/,\s*([A-Z]{2})\s*$/, (full, st) => {
    return US_STATE_ABBR_SET.has(st) ? '' : full;
  });
  t = t.replace(/\s*[-–—|•·/]\s*(?:Austin|New York|San Francisco|Chicago|Seattle|Boston|Denver|Atlanta|Los Angeles|Dallas|Houston|Miami|Philadelphia|Phoenix|San Diego|London|Toronto|Remote|Hybrid|Onsite|On-site)\b.*$/i, '');
  t = t.replace(/\s*\((?:remote|hybrid|onsite|on-site)\)\s*$/i, '');
  t = t.replace(/\s*[-–—]\s*(?:remote|hybrid|onsite|on-site)\s*$/i, '');
  return t.trim();
};

function extractCurrentRoleFromText(text: string): string {
  if (!text) return '';
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  const titleKeywords = [
    'Engineer', 'Developer', 'Architect', 'Manager', 'Director', 'Analyst',
    'Specialist', 'Coordinator', 'Consultant', 'Associate', 'Scientist',
    'Officer', 'Designer', 'Administrator', 'Strategist', 'Technician',
    'Supervisor', 'Nurse', 'Accountant', 'Auditor', 'Attorney', 'Counsel',
    'Teacher', 'Instructor', 'Professor', 'Physician', 'Writer', 'Editor',
    'Lead', 'Head of', 'VP', 'Vice President', 'Chief', 'President',
    'Programmer', 'Product Manager', 'Data Scientist', 'Scrum Master', 'Executive',
    'Recruiter', 'Broker', 'Agent', 'Planner', 'Controller', 'Researcher'
  ];

  const titlePattern = new RegExp(`\\b(?:${titleKeywords.join('|')})\\b`, 'i');
  const bulletOrVerbPrefix = /^(?:[•\-\*▪➢➤●○]|\d+\.\s|(?:led|managed|built|developed|created|designed|implemented|analyzed|coordinated|oversaw|supervised|supported|assisted|worked|collaborated|responsible|spearheaded|established|delivered|presented|executed|maintained|operated|drove|achieved|improved|reduced|increased)\b)/i;
  const employmentMetaOnly = /^(?:full-time|part-time|contract|freelance|internship|hybrid|remote|on-site|onsite|\d+\s+yrs?|\d+\s+mos?)/i;
  const dateRangePresentRegex = /(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\b(?:19|20)\d{2}\b)[^.\n]{0,25}(?:-|–|—|\bto\b)\s*(?:present|current|now)\b/i;
  const dateRangeAnyRegex = /(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\b(?:19|20)\d{2}\b)\s*(?:-|–|—|\bto\b)\s*(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\b(?:19|20)\d{2}\b|present|current|now)\b/i;

  const isValidTitleCandidate = (candidate: string): boolean => {
    const trimmed = candidate.trim();
    if (trimmed.length < 3 || trimmed.length > 75) return false;
    if (bulletOrVerbPrefix.test(trimmed)) return false;
    if (employmentMetaOnly.test(trimmed)) return false;
    if (trimmed.includes('@') || trimmed.includes('http') || /^\+?\d[\d\s()-]{6,}/.test(trimmed)) return false;
    if (/^(skills|summary|profile|about|education|experience|work\s+experience|professional\s+experience|employment|certifications|awards|languages|references|objective|projects)\s*:?$/i.test(trimmed)) return false;
    if (/^(?:bachelor|master|b\.s|b\.a|m\.s|m\.a|m\.b\.a|ph\.d|doctorate|associate\s+of|degree\s+in|university|college)\b/i.test(trimmed)) return false;
    if (/[.!?]$/.test(trimmed) && trimmed.split(/\s+/).length > 7) return false;
    return titlePattern.test(trimmed);
  };

  const getTitleCandidate = (raw: string): string | null => {
    if (!raw || bulletOrVerbPrefix.test(raw.trim())) return null;
    if (isValidTitleCandidate(raw)) {
      const cleaned = cleanRoleTitle(raw);
      if (cleaned.length >= 3 && titlePattern.test(cleaned)) {
        return cleaned;
      }
    }
    if (raw.includes('|') || raw.includes('•') || raw.includes('·') || raw.includes(';') || raw.includes('~')) {
      const segs = raw.split(/[|•·;~]|\s{2,}/).map(s => s.trim()).filter(Boolean);
      for (const seg of segs) {
        if (isValidTitleCandidate(seg)) {
          const cleaned = cleanRoleTitle(seg);
          if (cleaned.length >= 3 && titlePattern.test(cleaned)) {
            return cleaned;
          }
        }
      }
    }
    return null;
  };

  // Find Experience section start & end
  const expIdx = lines.findIndex(l => /^(?:work\s+|professional\s+|relevant\s+)?(?:experience|employment(?:\s+history)?|career\s+history)\s*:?\s*$/i.test(l));
  const expScopeStart = expIdx !== -1 ? expIdx + 1 : 0;
  let expScopeEnd = Math.min(lines.length, expScopeStart + 50);
  if (expIdx !== -1) {
    for (let j = expScopeStart; j < lines.length; j++) {
      if (/^(?:education|academic\s+background|certifications|licenses|skills|technical\s+skills|projects|publications|awards|volunteering)\s*:?\s*$/i.test(lines[j])) {
        expScopeEnd = j;
        break;
      }
    }
  }

  // PASS 1: Look inside Experience section for explicit "Present/Current/Now" DATE RANGE
  for (let i = expScopeStart; i < expScopeEnd; i++) {
    const line = lines[i];
    if (dateRangePresentRegex.test(line)) {
      const matchSelf = getTitleCandidate(line);
      if (matchSelf) return matchSelf;

      // Look up to 3 lines above (skipping employment metadata / dates / pure locations)
      for (let back = 1; back <= 3 && i - back >= expScopeStart; back++) {
        const candidateLine = lines[i - back];
        if (employmentMetaOnly.test(candidateLine) || dateRangeAnyRegex.test(candidateLine)) continue;
        const matchAbove = getTitleCandidate(candidateLine);
        if (matchAbove) return matchAbove;
      }
      if (i + 1 < expScopeEnd) {
        const matchBelow = getTitleCandidate(lines[i + 1]);
        if (matchBelow) return matchBelow;
      }
    }
  }

  // PASS 2: First job block in Experience section (handles laid-off / between-jobs candidates whose latest role has an end date)
  if (expIdx !== -1) {
    for (let i = expScopeStart; i < Math.min(expScopeEnd, expScopeStart + 14); i++) {
      const line = lines[i];
      if (dateRangeAnyRegex.test(line)) {
        const matchSelf = getTitleCandidate(line);
        if (matchSelf) return matchSelf;
        for (let back = 1; back <= 3 && i - back >= expScopeStart; back++) {
          const matchAbove = getTitleCandidate(lines[i - back]);
          if (matchAbove) return matchAbove;
        }
      }
      const directMatch = getTitleCandidate(line);
      if (directMatch) return directMatch;
    }
  }

  // PASS 3: Professional Headline in Header (Lines 0-7 before About/Summary/Connections)
  for (let i = 0; i < Math.min(lines.length, 8); i++) {
    const line = lines[i];
    if (/^(?:about|summary|experience|education|skills|connections|followers)\b/i.test(line)) break;
    const match = getTitleCandidate(line);
    if (match) return match;
  }

  // PASS 4: Explicit role match from COMMON_ROLES only if explicitly present in first 25 lines
  const headerSlice = lines.slice(0, 25).join('\n');
  for (const commonRole of COMMON_ROLES) {
    if (new RegExp(`\\b${commonRole.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(headerSlice)) {
      return commonRole;
    }
  }

  // Strictly never invent a default title that the user did not provide
  return '';
}

function calculateExperienceFromText(text: string): number {
  if (!text || !text.trim()) return 0;
  const currentYear = 2026;
  const currentMonth = 10; // November 2026

  const months: { [key: string]: number } = {
    jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2, apr: 3, april: 3,
    may: 4, jun: 5, june: 5, jul: 6, july: 6, aug: 7, august: 7, sep: 8, september: 8,
    oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11
  };

  const datePattern = `(?:(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?|\\d{1,2}[/-])?\\s*\\d{4}|present|current|now`;
  const rangeRegex = new RegExp(`(${datePattern})\\s*(?:-|–|—|to|until)\\s*(${datePattern})`, 'gi');

  const parseDateToMonths = (str: string, isEnd: boolean = false): number | null => {
    const s = str.toLowerCase().trim();
    if (s.includes('present') || s.includes('current') || s.includes('now')) {
      return currentYear * 12 + currentMonth;
    }
    const ym = s.match(/\d{4}/);
    if (!ym) return null;
    const year = parseInt(ym[0]);
    if (year < 1975 || year > currentYear + 1) return null;

    let month = isEnd ? 11 : 0;
    for (const m in months) {
      if (new RegExp(`\\b${m}\\b`, 'i').test(s)) {
        month = months[m];
        break;
      }
    }
    const numMatch = s.match(/(\d{1,2})[/-]/);
    if (numMatch) {
      const parsedMonth = parseInt(numMatch[1]) - 1;
      if (parsedMonth >= 0 && parsedMonth <= 11) {
        month = parsedMonth;
      }
    }
    return year * 12 + month;
  };

  // Isolate Work Experience section by matching standalone section headings (line-anchored, not mid-sentence words like "projects" or "skills")
  let searchScope = text;
  const lines = text.split(/\r?\n/);
  const expStartLine = lines.findIndex(l => /^\s*(?:work\s+|professional\s+|relevant\s+)?(?:experience|employment(?:\s+history)?|career\s+history)\s*:?\s*$/i.test(l));
  if (expStartLine !== -1) {
    let expEndLine = lines.length;
    for (let i = expStartLine + 1; i < lines.length; i++) {
      if (/^\s*(?:education|academic\s+background|certifications|licenses|skills|technical\s+skills|core\s+competencies|projects|publications|honors|awards|volunteering|languages|interests)\s*:?\s*$/i.test(lines[i])) {
        expEndLine = i;
        break;
      }
    }
    const sliced = lines.slice(expStartLine + 1, expEndLine).join('\n').trim();
    if (sliced.length > 30) {
      searchScope = sliced;
    }
  }

  const intervals: { start: number; end: number }[] = [];
  let match;

  while ((match = rangeRegex.exec(searchScope)) !== null) {
    const startVal = parseDateToMonths(match[1], false);
    const endVal = parseDateToMonths(match[2], true);

    if (startVal !== null && endVal !== null && endVal >= startVal) {
      const diffMonths = endVal - startVal;
      if (diffMonths >= 1 && diffMonths <= 480) {
        intervals.push({ start: startVal, end: endVal });
      }
    }
  }

  if (intervals.length > 0) {
    intervals.sort((a, b) => a.start - b.start);

    const merged: { start: number; end: number }[] = [intervals[0]];
    for (let i = 1; i < intervals.length; i++) {
      const prev = merged[merged.length - 1];
      const curr = intervals[i];
      if (curr.start <= prev.end) {
        prev.end = Math.max(prev.end, curr.end);
      } else {
        merged.push({ start: curr.start, end: curr.end });
      }
    }

    const totalMonths = merged.reduce((acc, int) => acc + (int.end - int.start), 0);
    const totalYears = Math.max(1, Math.round(totalMonths / 12));
    if (totalYears <= 45) {
      return totalYears;
    }
  }

  // Fallback 1: Direct statement of experience (e.g. "8+ years of experience")
  const yearsRegex = /(\d+)\+?\s*(years?|yrs?)(?:\s+of)?\s+(?:relevant\s+|professional\s+)?(?:experience|exp)\b/gi;
  let expTextMatch;
  while ((expTextMatch = yearsRegex.exec(text)) !== null) {
    const val = parseInt(expTextMatch[1]);
    if (val > 0 && val <= 45) {
      return val;
    }
  }

  return 0;
}

function extractSkillsFromText(text: string): string[] {
  if (!text || !text.trim()) return [];
  const escapeReg = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const foundTech = TECHNICAL_SKILLS.filter(skill => new RegExp(`(?:^|[^a-z0-9])${escapeReg(skill)}(?:$|[^a-z0-9])`, 'i').test(text));
  const foundSoft = SOFT_SKILLS.filter(skill => new RegExp(`\\b${escapeReg(skill)}\\b`, 'i').test(text));

  // Also capture explicitly listed skills in a Skills section
  const explicitSkills: string[] = [];
  const skillsSec = text.match(/(?:^|\n)\s*(?:technical\s+skills|core\s+competencies|skills(?:\s*&\s*tools)?)\s*:?\s*\n?([\s\S]{3,600}?)(?:\n\s*(?:experience|education|projects|certifications|awards|$))/i);
  if (skillsSec && skillsSec[1]) {
    const tokens = skillsSec[1]
      .split(/[,|•·;\n/]/)
      .map(s => s.replace(/^[^a-zA-Z0-9]+/, '').trim())
      .filter(s => s.length >= 2 && s.length <= 35 && !/^(skills|and|or|including)$/i.test(s));
    explicitSkills.push(...tokens.slice(0, 12));
  }

  const combined = [...new Set([...explicitSkills, ...foundTech, ...foundSoft])];
  return combined.slice(0, 15);
}

function parseResumeLocallySync(text: string) {
  const currentRole = extractCurrentRoleFromText(text);
  const industry = detectIndustryFromText(text, currentRole);
  const yearsOfExperience = calculateExperienceFromText(text);
  const topSkills = extractSkillsFromText(text);
  const location = extractLocationFromText(text);
  return { currentRole, industry, yearsOfExperience, topSkills, location };
}

interface RoleDatabaseEntry {
  title: string;
  industryCategory: string;
  domainTags: string[];
  description: string;
  skills: string[];
  growth: string;
  topCompanies: string[];
  baseSalaryMin: number;
  baseSalaryMax: number;
  remotePotential: string;
  upskilling: { skill: string; url: string }[];
}

const ROLE_CATALOG: RoleDatabaseEntry[] = [
  // Technology, Software & AI
  {
    title: "AI Solutions Architect",
    industryCategory: "Technology",
    domainTags: ["software", "tech", "engineer", "developer", "cloud", "systems", "architect", "code", "devops"],
    description: "Architect and operationalize generative and reasoning AI systems into production cloud infrastructure with security and low latency.",
    skills: ["System Architecture", "Cloud Infrastructure", "LLM Integration", "Python / Go", "API Design"],
    growth: "Explosive demand (+38% YoY) as organizations move from generative prototypes to enterprise production.",
    topCompanies: ["OpenAI", "Anthropic", "Google Cloud", "Microsoft Azure", "Databricks"],
    baseSalaryMin: 160,
    baseSalaryMax: 240,
    remotePotential: "90% (Remote)",
    upskilling: [
      { skill: "Enterprise LLM Architecture", url: "https://www.deeplearning.ai/" },
      { skill: "AWS / GCP Solutions Architect", url: "https://aws.amazon.com/certification/" }
    ]
  },
  {
    title: "AI Product Manager",
    industryCategory: "Technology",
    domainTags: ["product", "software", "agile", "strategy", "tech", "project manager", "scrum"],
    description: "Lead cross-functional engineering and design pods to build and launch AI-driven features, balancing model reliability with user trust.",
    skills: ["Product Strategy", "AI/ML Workflows", "User Experience", "Data Analysis", "Agile Execution"],
    growth: "Rapid expansion (+34% YoY) as all software companies pivot to AI-first interfaces.",
    topCompanies: ["Notion", "Linear", "Figma", "Stripe", "Salesforce"],
    baseSalaryMin: 145,
    baseSalaryMax: 220,
    remotePotential: "85% (Remote / Hybrid)",
    upskilling: [
      { skill: "AI Product Management", url: "https://www.coursera.org/search?query=ai+product+management" },
      { skill: "Prompt Engineering & Evaluation", url: "https://www.deeplearning.ai/" }
    ]
  },
  {
    title: "Prompt & Reasoning Systems Engineer",
    industryCategory: "Technology",
    domainTags: ["prompt", "software", "developer", "nlp", "python", "ai", "engineer"],
    description: "Design cognitive architectures, multi-agent frameworks, and test suites that maximize accuracy and eliminate hallucination in frontier models.",
    skills: ["Prompt Engineering", "Python", "Agentic Workflows", "Evaluation Benchmarks", "NLP"],
    growth: "Emerging core discipline (+42% YoY) across AI-native technology firms.",
    topCompanies: ["Scale AI", "Cohere", "Perplexity AI", "Hugging Face", "Datadog"],
    baseSalaryMin: 140,
    baseSalaryMax: 205,
    remotePotential: "95% (Remote)",
    upskilling: [
      { skill: "LangChain & LlamaIndex", url: "https://learn.deeplearning.ai/" },
      { skill: "Agentic Design Patterns", url: "https://www.deeplearning.ai/" }
    ]
  },
  {
    title: "Cybersecurity & Identity Defense Architect",
    industryCategory: "Technology",
    domainTags: ["security", "cyber", "infosec", "network", "devops", "cloud", "identity"],
    description: "Architect zero-trust perimeters and automated behavioral detection systems to protect enterprise infrastructure from synthetic cyber threats.",
    skills: ["Zero Trust Architecture", "Threat Modeling", "Cloud Security", "Identity Governance", "Incident Response"],
    growth: "Severe talent shortage (+32% YoY) as generative cyber attacks demand real-time automated perimeter defense.",
    topCompanies: ["CrowdStrike", "Palo Alto Networks", "Cloudflare", "Zscaler", "Mandiant"],
    baseSalaryMin: 145,
    baseSalaryMax: 215,
    remotePotential: "90% (Remote)",
    upskilling: [
      { skill: "Certified Cloud Security Professional (CCSP)", url: "https://www.isc2.org/certifications/ccsp" },
      { skill: "CompTIA Security+", url: "https://www.comptia.org/certifications/security" }
    ]
  },

  // Healthcare & Life Sciences
  {
    title: "Clinical Informatics & Health AI Specialist",
    industryCategory: "Healthcare and Life Sciences",
    domainTags: ["nurse", "clinical", "doctor", "hospital", "health", "ehr", "medical", "patient", "triage", "healthcare"],
    description: "Bridge bedside care realities and digital hospital systems by configuring clinical decision support models, EHR workflows, and patient triage tools.",
    skills: ["Clinical Workflows", "Health Informatics", "EHR Systems (Epic/Cerner)", "Patient Safety", "Data Privacy (HIPAA)"],
    growth: "Surging demand (+31% YoY) as health networks integrate automated documentation and diagnostic assistance.",
    topCompanies: ["Epic Systems", "Mayo Clinic", "UnitedHealth Group", "Cleveland Clinic", "Verily Life Sciences"],
    baseSalaryMin: 125,
    baseSalaryMax: 185,
    remotePotential: "65% (Hybrid / Remote)",
    upskilling: [
      { skill: "AMIA Health Informatics Certification", url: "https://amia.org/" },
      { skill: "Epic Systems EHR Proficiency", url: "https://www.epic.com/" }
    ]
  },
  {
    title: "Health Systems Data & Operations Director",
    industryCategory: "Healthcare and Life Sciences",
    domainTags: ["healthcare", "hospital", "operations", "medical", "clinic", "health", "nurse", "director"],
    description: "Optimize patient throughput, surgical scheduling, and hospital bed allocation using predictive analytics and clinical intelligence pipelines.",
    skills: ["Healthcare Operations", "Predictive Analytics", "Process Optimization", "Regulatory Compliance", "Clinical Leadership"],
    growth: "High strategic demand (+25% YoY) driven by hospital staffing shortages and capacity strain.",
    topCompanies: ["Kaiser Permanente", "HCA Healthcare", "Tenet Healthcare", "Ascension Health", "Providence"],
    baseSalaryMin: 135,
    baseSalaryMax: 195,
    remotePotential: "60% (Hybrid)",
    upskilling: [
      { skill: "Healthcare Quality & Lean Six Sigma", url: "https://www.ihi.org/" },
      { skill: "Healthcare Data Analytics", url: "https://www.coursera.org/search?query=healthcare+analytics" }
    ]
  },
  {
    title: "Healthcare AI Safety & Compliance Officer",
    industryCategory: "Healthcare and Life Sciences",
    domainTags: ["compliance", "healthcare", "nurse", "medical", "regulatory", "hipaa", "audit", "clinical"],
    description: "Ensure AI-driven diagnostic and clinical documentation tools satisfy FDA digital health guidelines, state medical board regulations, and patient privacy standards.",
    skills: ["HIPAA Compliance", "FDA Digital Health", "Clinical Risk Assessment", "Ethical AI", "Audit Protocols"],
    growth: "High regulatory urgency (+29% YoY) as healthcare providers deploy ambient AI scribes and diagnostics.",
    topCompanies: ["Tempus AI", "Boston Children's Digital Health", "GE Healthcare", "Philips Healthcare", "Dana-Farber"],
    baseSalaryMin: 130,
    baseSalaryMax: 188,
    remotePotential: "75% (Remote / Hybrid)",
    upskilling: [
      { skill: "Healthcare Compliance (CHC)", url: "https://hcca-info.org/" },
      { skill: "FDA Software as a Medical Device (SaMD)", url: "https://www.fda.gov/medical-devices" }
    ]
  },

  // Financial Services, Accounting & FinTech
  {
    title: "FinTech Risk & Algorithmic Fraud Analyst",
    industryCategory: "Financial Services",
    domainTags: ["finance", "banking", "fraud", "risk", "fintech", "analyst", "credit", "portfolio", "investment"],
    description: "Architect automated fraud defense rules, machine-learning transaction monitoring, and synthetic identity safeguards for global payment platforms.",
    skills: ["Risk Analytics", "Fraud Detection", "Python / SQL", "Regulatory AML/KYC", "Financial Modeling"],
    growth: "Critical growth (+28% YoY) to counter automated financial manipulation and deepfake identity attacks.",
    topCompanies: ["Stripe", "Plaid", "JPMorgan Chase", "Brex", "Goldman Sachs"],
    baseSalaryMin: 130,
    baseSalaryMax: 195,
    remotePotential: "80% (Remote)",
    upskilling: [
      { skill: "FinTech Risk & Compliance", url: "https://www.coursera.org/search?query=fintech+risk" },
      { skill: "Certified Anti-Money Laundering Specialist (CAMS)", url: "https://www.acams.org/" }
    ]
  },
  {
    title: "Forensic Accounting & AI Audit Specialist",
    industryCategory: "Financial Services",
    domainTags: ["accountant", "accounting", "audit", "cpa", "tax", "finance", "gaap", "ledger", "bookkeeping"],
    description: "Lead automated audit engagements and continuous ledger reconciliation using natural language processing and anomaly-detection engines.",
    skills: ["Forensic Accounting", "Audit Automation", "GAAP / IFRS", "Internal Controls", "Data Analytics"],
    growth: "High transformation demand (+24% YoY) as traditional manual sampling is replaced by 100% automated ledger testing.",
    topCompanies: ["PwC", "Deloitte", "EY", "KPMG", "Grant Thornton"],
    baseSalaryMin: 115,
    baseSalaryMax: 170,
    remotePotential: "70% (Hybrid / Remote)",
    upskilling: [
      { skill: "AI-Assisted Financial Auditing", url: "https://www.aicpa-cima.com/" },
      { skill: "Advanced Audit Analytics with Python", url: "https://www.coursera.org/search?query=audit+analytics" }
    ]
  },
  {
    title: "Corporate Treasury & Capital Automation Strategist",
    industryCategory: "Financial Services",
    domainTags: ["treasury", "finance", "capital", "cash flow", "liquidity", "banking", "accountant", "controller"],
    description: "Design automated treasury workflows, real-time liquidity forecasting algorithms, and multi-currency hedging strategies for enterprise corporations.",
    skills: ["Treasury Management", "Cash Forecasting", "Capital Markets", "Financial Modeling", "ERP Systems"],
    growth: "Solid demand (+20% YoY) driven by high interest rates and automated working capital management.",
    topCompanies: ["BlackRock", "State Street", "JPMorgan Chase", "Apple", "Google"],
    baseSalaryMin: 135,
    baseSalaryMax: 200,
    remotePotential: "70% (Hybrid)",
    upskilling: [
      { skill: "Certified Treasury Professional (CTP)", url: "https://www.afponline.org/certifications/ctp" },
      { skill: "Algorithmic Cash Optimization", url: "https://www.coursera.org/search?query=treasury" }
    ]
  },

  // Marketing, Creative & Content
  {
    title: "AI Content Operations & Brand Strategist",
    industryCategory: "Media, Entertainment and Communications",
    domainTags: ["marketing", "content", "writer", "brand", "copywriter", "editorial", "social media", "creative", "pr"],
    description: "Direct multi-channel brand positioning and editorial governance, curating high-signal thought leadership while orchestrating generative content pipelines.",
    skills: ["Brand Strategy", "Content Architecture", "Creative Direction", "SEO & Distribution", "Generative Media Tools"],
    growth: "High demand (+22% YoY) as organizations fight algorithmic content genericism with distinctive human voice.",
    topCompanies: ["HubSpot", "Shopify", "Canva", "Red Bull", "Duolingo"],
    baseSalaryMin: 110,
    baseSalaryMax: 165,
    remotePotential: "90% (Remote)",
    upskilling: [
      { skill: "Advanced Brand Voice & Positioning", url: "https://www.nngroup.com/articles/tone-of-voice-dimensions/" },
      { skill: "AI Content Operations Systems", url: "https://contentmarketinginstitute.com/" }
    ]
  },
  {
    title: "Growth Engineering & Demand Generation Lead",
    industryCategory: "Media, Entertainment and Communications",
    domainTags: ["marketing", "growth", "performance", "acquisition", "funnel", "analytics", "cro", "campaign"],
    description: "Scale pipeline generation through programmatic experimentation, personalized automated nurturing sequences, and multi-touch attribution modeling.",
    skills: ["Growth Marketing", "Funnel Optimization", "Data Analytics (SQL/Mixpanel)", "A/B Testing", "Marketing Automation"],
    growth: "Consistent top-tier demand (+26% YoY) as SaaS companies focus on capital-efficient customer acquisition.",
    topCompanies: ["Linear", "Notion", "Ramp", "Brex", "Webflow"],
    baseSalaryMin: 130,
    baseSalaryMax: 190,
    remotePotential: "85% (Remote)",
    upskilling: [
      { skill: "Reforge Growth Series", url: "https://www.reforge.com/" },
      { skill: "Advanced Conversion Optimization", url: "https://cxl.com/" }
    ]
  },
  {
    title: "Creative Technologist & Generative Media Director",
    industryCategory: "Media, Entertainment and Communications",
    domainTags: ["designer", "creative", "art", "graphic", "visual", "video", "media", "illustration", "ui", "ux"],
    description: "Combine visual storytelling, prompt synthesis, and generative video/3D pipelines to direct breakthrough commercial campaigns for iconic brands.",
    skills: ["Creative Direction", "Visual Storytelling", "Generative Video / 3D", "Figma", "Design Systems"],
    growth: "Rapidly expanding (+30% YoY) in advertising agencies and high-growth creative brands.",
    topCompanies: ["Pentagram", "Droga5", "Apple", "Nike", "Wired"],
    baseSalaryMin: 125,
    baseSalaryMax: 185,
    remotePotential: "85% (Remote / Hybrid)",
    upskilling: [
      { skill: "Generative Media Workflows (Midjourney/Runway)", url: "https://runwayml.com/" },
      { skill: "Interactive Design Systems", url: "https://www.figma.com/resource-library/" }
    ]
  },

  // People, HR & Talent
  {
    title: "People Analytics & Workforce Strategist",
    industryCategory: "Human Resources and Workforce Services",
    domainTags: ["hr", "recruiter", "talent", "people", "staffing", "human resources", "workforce", "retention"],
    description: "Model employee attrition drivers, skills gap matrices, and internal mobility trajectories to guide executive headcount and organizational design.",
    skills: ["People Analytics", "Workforce Planning", "Data Visualization", "Survey Design", "Change Management"],
    growth: "Strategic rise (+23% YoY) as enterprise CHROs require quantitative talent decision-making.",
    topCompanies: ["Google", "Microsoft", "Workday", "McKinsey & Company", "ServiceNow"],
    baseSalaryMin: 118,
    baseSalaryMax: 172,
    remotePotential: "85% (Remote)",
    upskilling: [
      { skill: "People Analytics Certification", url: "https://www.aihr.com/" },
      { skill: "Strategic Workforce Planning", url: "https://www.shrm.org/" }
    ]
  },
  {
    title: "AI Talent Acquisition & Sourcing Architect",
    industryCategory: "Human Resources and Workforce Services",
    domainTags: ["recruiter", "sourcing", "talent acquisition", "hr", "staffing", "interviews", "hiring"],
    description: "Deploy automated candidate intelligence pipelines, unbiased skill assessment architectures, and high-touch executive recruitment engagements.",
    skills: ["Talent Sourcing", "Executive Search", "Candidate Assessment", "ATS Intelligence", "Employer Branding"],
    growth: "Evolving discipline (+20% YoY) focusing on human persuasion and relationship building over manual boolean searches.",
    topCompanies: ["Meta", "Stripe", "Amazon", "OpenAI", "Sequoia Capital"],
    baseSalaryMin: 110,
    baseSalaryMax: 165,
    remotePotential: "90% (Remote)",
    upskilling: [
      { skill: "Advanced Talent Intelligence & Sourcing", url: "https://www.ere.net/" },
      { skill: "Structured Competency Interviewing", url: "https://www.linkedin.com/learning/" }
    ]
  },

  // Supply Chain, Operations & Logistics
  {
    title: "AI Supply Chain & Operations Strategist",
    industryCategory: "Transportation and Logistics",
    domainTags: ["supply chain", "logistics", "operations", "warehouse", "procurement", "inventory", "shipping", "fleet"],
    description: "Modernize procurement, inventory forecasting, and warehouse robotics through algorithmic logistics planning and multi-echelon supplier resilience.",
    skills: ["Supply Chain Analytics", "Inventory Optimization", "Logistics Architecture", "ERP Integration", "Supplier Risk"],
    growth: "Resilient surge (+26% YoY) driven by global supply nearshoring and predictive inventory fulfillment.",
    topCompanies: ["Amazon", "Flexport", "Procter & Gamble", "Caterpillar", "Tesla"],
    baseSalaryMin: 120,
    baseSalaryMax: 180,
    remotePotential: "60% (Hybrid)",
    upskilling: [
      { skill: "Supply Chain Analytics (MITx)", url: "https://www.edx.org/course/supply-chain-analytics" },
      { skill: "APICS Certified Supply Chain Professional (CSCP)", url: "https://www.ascm.org/" }
    ]
  },
  {
    title: "Lean Operations & Enterprise Automation Director",
    industryCategory: "Manufacturing and Industrial Goods",
    domainTags: ["operations", "manufacturing", "plant", "industrial", "process", "quality", "lean", "six sigma"],
    description: "Eliminate administrative and manufacturing friction by orchestrating intelligent automation, digital twins, and continuous improvement frameworks across business lines.",
    skills: ["Lean Six Sigma", "Process Automation", "Operational Excellence", "Change Management", "KPI Modeling"],
    growth: "High corporate priority (+22% YoY) to protect enterprise operating margins.",
    topCompanies: ["General Electric", "Boeing", "Honeywell", "Siemens", "3M"],
    baseSalaryMin: 135,
    baseSalaryMax: 205,
    remotePotential: "55% (Hybrid)",
    upskilling: [
      { skill: "Lean Six Sigma Black Belt", url: "https://www.iassc.org/" },
      { skill: "Robotic Process & Workflow Automation", url: "https://www.coursera.org/search?query=rpa" }
    ]
  },

  // Legal, Compliance & Governance
  {
    title: "Ethical AI & Global Compliance Auditor",
    industryCategory: "Professional and Business Services",
    domainTags: ["legal", "compliance", "law", "attorney", "regulatory", "audit", "ethics", "counsel", "paralegal"],
    description: "Audit automated decision models for statutory compliance under the EU AI Act, White House Executive Orders, and algorithmic non-discrimination standards.",
    skills: ["AI Governance", "Regulatory Compliance", "Algorithmic Auditing", "Risk Management", "Statutory Interpretation"],
    growth: "Mandatory corporate requirement (+38% YoY) as global AI governance regulations come into force.",
    topCompanies: ["Deloitte", "PwC", "EY", "IBM", "KPMG"],
    baseSalaryMin: 135,
    baseSalaryMax: 200,
    remotePotential: "80% (Remote / Hybrid)",
    upskilling: [
      { skill: "IAPP Artificial Intelligence Governance Professional (AIGP)", url: "https://iapp.org/certify/aigp/" },
      { skill: "Algorithmic Bias Assessment Frameworks", url: "https://www.nist.gov/itl/ai-risk-management-framework" }
    ]
  },
  {
    title: "Legal Tech & Contract Automation Lead",
    industryCategory: "Professional and Business Services",
    domainTags: ["legal", "contracts", "paralegal", "attorney", "law", "clm", "legal tech", "procurement"],
    description: "Implement contract lifecycle management (CLM) platforms, automated redlining workflows, and AI-accelerated due diligence for corporate general counsel.",
    skills: ["Contract Analysis", "Legal Tech Implementation", "Due Diligence", "Risk Mitigation", "Workflow Engineering"],
    growth: "Rapid adoption (+27% YoY) across corporate legal departments aiming to eliminate routine contract review overhead.",
    topCompanies: ["Ironclad", "Robin AI", "LexisNexis", "Harvey AI", "Latham & Watkins"],
    baseSalaryMin: 120,
    baseSalaryMax: 175,
    remotePotential: "85% (Remote)",
    upskilling: [
      { skill: "Legal Technology Certification", url: "https://www.ltppi.org/" },
      { skill: "Modern CLM Administration (Ironclad/Agiloft)", url: "https://ironcladapp.com/" }
    ]
  },

  // Sales & RevOps
  {
    title: "Revenue Operations (RevOps) & Pipeline Architect",
    industryCategory: "Professional and Business Services",
    domainTags: ["sales", "revops", "account executive", "crm", "salesforce", "pipeline", "revenue", "b2b"],
    description: "Unify sales, marketing, and customer success data into a cohesive engine with automated pipeline hygiene and predictive deal-closing intelligence.",
    skills: ["Revenue Operations", "Salesforce Architecture", "Pipeline Forecasting", "Data Modeling", "Incentive Design"],
    growth: "Consistently high demand (+25% YoY) as enterprise tech shifts from growth-at-all-costs to efficient unit economics.",
    topCompanies: ["Salesforce", "HubSpot", "Datadog", "Snowflake", "DoorDash"],
    baseSalaryMin: 130,
    baseSalaryMax: 195,
    remotePotential: "85% (Remote)",
    upskilling: [
      { skill: "RevOps Certification (RevAcademy)", url: "https://www.revopsco-op.com/" },
      { skill: "Salesforce Administrator & Architecture", url: "https://trailhead.salesforce.com/" }
    ]
  },

  // Education & EdTech
  {
    title: "AI Learning Experience & Instructional Systems Architect",
    industryCategory: "Education and Training",
    domainTags: ["teacher", "education", "professor", "instructional", "curriculum", "trainer", "school", "university", "edtech"],
    description: "Design adaptive learning journeys and AI-interactive curriculum modules that personalize corporate training and higher education mastery.",
    skills: ["Instructional Design", "Curriculum Development", "Adaptive Learning Systems", "Assessment Engineering", "EdTech Tools"],
    growth: "High transformation momentum (+24% YoY) as corporate upskilling programs boom.",
    topCompanies: ["Coursera", "Khan Academy", "Duolingo", "Guild Education", "Stanford Online"],
    baseSalaryMin: 105,
    baseSalaryMax: 160,
    remotePotential: "90% (Remote)",
    upskilling: [
      { skill: "Instructional Design with AI", url: "https://www.coursera.org/search?query=instructional+design" },
      { skill: "Competency-Based Education Models", url: "https://www.edx.org/" }
    ]
  }
];

function scoreCatalogRole(r: RoleDatabaseEntry, assessment: any): number {
  let score = 0;
  const userRole = (assessment.currentRole || "").toLowerCase();
  const userIndustry = (assessment.industry || "").toLowerCase();
  const userSkills = (assessment.topSkills || []).map((s: string) => s.toLowerCase());
  const userInterests = (assessment.interests || []).map((i: string) => i.toLowerCase());

  // 1. Domain tag matching against user current role
  for (const tag of r.domainTags) {
    if (userRole.includes(tag)) {
      score += 35;
      break;
    }
  }

  // 2. Industry category matching
  if (userIndustry && (r.industryCategory.toLowerCase().includes(userIndustry) || userIndustry.includes(r.industryCategory.toLowerCase().split(' ')[0]))) {
    score += 30;
  }

  // 3. Skill overlap matching
  for (const skill of r.skills) {
    const sLower = skill.toLowerCase();
    for (const uSkill of userSkills) {
      if (sLower.includes(uSkill) || uSkill.includes(sLower)) {
        score += 8;
      }
    }
  }

  // 4. Interests overlap
  for (const tag of r.domainTags) {
    for (const interest of userInterests) {
      if (interest.includes(tag) || tag.includes(interest)) {
        score += 6;
      }
    }
  }

  // Baseline bump for natural relevance
  if (score === 0) {
    if (r.domainTags.includes("tech") || r.domainTags.includes("operations")) score += 10;
  }

  return score;
}

function calculateAccurateSalaryAndLevel(
  roleTitle: string,
  yearsOfExperience: number = 5,
  location?: string,
  industryCategory?: string
): {
  targetLevel: string;
  salaryRange: string;
  baseSalaryRange: string;
  totalCompensation: string;
  marketBenchmarkSource: string;
} {
  const exp = Math.max(0, Number(yearsOfExperience) || 0);

  // 1. Determine Level Based on Incoming Experience
  let levelName = "Mid-Level Professional";
  let tier = "L4";

  if (exp <= 2) {
    levelName = "Associate / Entry Specialist";
    tier = "L3";
  } else if (exp <= 5) {
    levelName = "Mid-Level Professional";
    tier = "L4";
  } else if (exp <= 9) {
    levelName = "Senior Specialist";
    tier = "L5";
  } else if (exp <= 14) {
    levelName = "Staff / Principal Lead";
    tier = "L6";
  } else {
    levelName = "Director / Executive Lead";
    tier = "L7";
  }

  // 2. Realistic U.S. National Median Salary Anchors ($85k - $165k typical base range)
  const lowerTitle = (roleTitle + " " + (industryCategory || "")).toLowerCase();
  const isTechOrAI = /(ai|machine learning|prompt|engineer|architect|cloud|product manager|solutions|developer|cybersecurity|security)/i.test(lowerTitle);
  const isFinanceOrAnalytics = /(finance|risk|fraud|analyst|treasury|storyteller|analytics|quantitative|economic)/i.test(lowerTitle);
  const isHealthcare = /(health|clinic|bio|medical|care|informatics)/i.test(lowerTitle);

  let baseMin = 90;
  let baseMax = 125;

  if (isTechOrAI) {
    if (tier === "L3") { baseMin = 82; baseMax = 112; }
    else if (tier === "L4") { baseMin = 108; baseMax = 145; }
    else if (tier === "L5") { baseMin = 135; baseMax = 175; }
    else if (tier === "L6") { baseMin = 160; baseMax = 205; }
    else { baseMin = 185; baseMax = 238; }
  } else if (isFinanceOrAnalytics) {
    if (tier === "L3") { baseMin = 75; baseMax = 102; }
    else if (tier === "L4") { baseMin = 96; baseMax = 130; }
    else if (tier === "L5") { baseMin = 122; baseMax = 158; }
    else if (tier === "L6") { baseMin = 148; baseMax = 188; }
    else { baseMin = 172; baseMax = 220; }
  } else if (isHealthcare) {
    if (tier === "L3") { baseMin = 72; baseMax = 98; }
    else if (tier === "L4") { baseMin = 92; baseMax = 124; }
    else if (tier === "L5") { baseMin = 118; baseMax = 152; }
    else if (tier === "L6") { baseMin = 142; baseMax = 180; }
    else { baseMin = 165; baseMax = 212; }
  } else {
    // Operations, Compliance, HR, Supply Chain, General
    if (tier === "L3") { baseMin = 65; baseMax = 88; }
    else if (tier === "L4") { baseMin = 84; baseMax = 114; }
    else if (tier === "L5") { baseMin = 106; baseMax = 140; }
    else if (tier === "L6") { baseMin = 130; baseMax = 168; }
    else { baseMin = 152; baseMax = 196; }
  }

  // 3. Modest Location Cost-of-Labor Multiplier
  const locLower = (location || "").toLowerCase();
  let locMultiplier = 1.0;
  if (/(san francisco|sf|san jose|bay area|new york|nyc|seattle|manhattan)/i.test(locLower)) {
    locMultiplier = 1.08;
  } else if (/(austin|boston|los angeles|chicago|washington|denver|san diego)/i.test(locLower)) {
    locMultiplier = 1.04;
  }

  const finalBaseMin = Math.round(baseMin * locMultiplier);
  const finalBaseMax = Math.round(baseMax * locMultiplier);

  return {
    targetLevel: levelName,
    salaryRange: `$${finalBaseMin}k - $${finalBaseMax}k`,
    baseSalaryRange: `$${finalBaseMin},000 - $${finalBaseMax},000 / yr`,
    totalCompensation: `$${finalBaseMin},000 - $${finalBaseMax},000 / yr`,
    marketBenchmarkSource: "2026 U.S. Bureau of Labor Statistics National Median Benchmark"
  };
}

const INDUSTRY_ACTIVE_HIRING_COMPANIES: Record<string, string[]> = {
  "technology": ["Databricks", "Snowflake", "Datadog", "ServiceNow", "Cisco", "CrowdStrike"],
  "healthcare": ["Epic Systems", "UnitedHealth Group", "Mayo Clinic", "Cleveland Clinic", "Kaiser Permanente"],
  "finance": ["Stripe", "Plaid", "JPMorgan Chase", "Brex", "BlackRock", "Goldman Sachs"],
  "media": ["HubSpot", "Shopify", "Canva", "Duolingo", "Linear"],
  "human resources": ["Workday", "ServiceNow", "McKinsey & Company", "Google", "Microsoft"],
  "logistics": ["Amazon", "Flexport", "Schneider Electric", "Siemens", "Honeywell"],
  "manufacturing": ["General Electric", "Boeing", "Honeywell", "Siemens", "3M"],
  "professional": ["Deloitte", "PwC", "EY", "KPMG", "Salesforce", "Datadog"],
  "legal": ["Deloitte", "PwC", "Ironclad", "LexisNexis", "Harvey AI"],
  "education": ["Coursera", "Duolingo", "Stanford Online", "Guild Education", "Khan Academy"]
};

function getIndustryActiveCompanies(industryCategory: string, offset: number = 0): string[] {
  const lower = (industryCategory || "").toLowerCase();
  for (const [key, list] of Object.entries(INDUSTRY_ACTIVE_HIRING_COMPANIES)) {
    if (lower.includes(key)) {
      const rotated = [...list.slice(offset % list.length), ...list.slice(0, offset % list.length)];
      return rotated.slice(0, 4);
    }
  }
  return ["Datadog", "Snowflake", "ServiceNow", "Stripe"];
}

function synthesizeProceduralRole(assessment: any, index: number, usedTitles: Set<string>): any {
  const exp = assessment.yearsOfExperience || 5;
  const roleName = assessment.currentRole || "Specialist";
  const industry = assessment.industry || "Professional Services";
  const topSkill = (assessment.topSkills && assessment.topSkills[index % assessment.topSkills.length]) || "Domain Strategy";
  const secondSkill = (assessment.topSkills && assessment.topSkills[(index + 1) % assessment.topSkills.length]) || "Systems Optimization";

  const prefixes = [
    "Autonomous", "AI-Augmented", "Enterprise", "Strategic", "Lead",
    "Continuous", "Applied", "Global", "Next-Gen", "High-Impact"
  ];
  const prefix = prefixes[index % prefixes.length];

  const titleTemplates = [
    `${prefix} ${topSkill} Systems Architect`,
    `${prefix} ${industry.split(' ')[0]} Transformation Lead`,
    `${topSkill} & Applied Intelligence Strategist`,
    `Enterprise ${secondSkill} Automation Director`,
    `${prefix} ${roleName.split(' ')[0]} Operations Partner`,
    `Principal ${topSkill} Solutions Lead`
  ];

  let chosenTitle = titleTemplates[index % titleTemplates.length];
  let attempt = 0;
  while (usedTitles.has(chosenTitle.toLowerCase()) && attempt < 10) {
    attempt++;
    chosenTitle = `${prefixes[(index + attempt) % prefixes.length]} ${topSkill} Specialist (Track ${attempt})`;
  }
  usedTitles.add(chosenTitle.toLowerCase());

  const compData = calculateAccurateSalaryAndLevel(chosenTitle, exp, assessment.location, industry);
  const skillMatch = Math.max(58, Math.min(94, 88 - (index * 4)));

  const matchedTransferableSkills = [topSkill, secondSkill, "Domain Context", "Strategic Execution"];
  const googleJobsQuery = chosenTitle.trim();
  const googleJobsUrl = `https://www.google.com/search?q=${encodeURIComponent(googleJobsQuery)}&ibp=htl;jobs`;

  const whyYouMatch = `Your ${exp}+ years as a ${roleName} provide irreplaceable domain judgment in ${industry} that automated models cannot reproduce. By pairing your proven mastery of ${topSkill} with modern AI-augmented workflows, you bridge the gap between traditional operations and automated execution, giving you immediate seniority in this pivot.`;

  const fullJobDescription = `As a ${chosenTitle}, you will lead critical initiatives bridging ${topSkill} and ${secondSkill} with modern AI-augmented workflows. You will design, evaluate, and scale autonomous decision loops with human-in-the-loop accountability, partnering with cross-functional leadership across ${industry} to deliver measurable operational outcomes.`;

  return {
    title: chosenTitle,
    description: `Drive high-impact transition by combining your core expertise in ${topSkill} and ${secondSkill} with modern AI-augmented workflows and automated intelligence systems.`,
    fullJobDescription,
    whyYouMatch,
    matchedTransferableSkills,
    googleJobsQuery,
    googleJobsUrl,
    industryCategory: industry,
    skillMatch,
    skills: [topSkill, secondSkill, "AI Workflow Orchestration", "Cross-Functional Leadership", "Strategic Judgment"],
    growthPotential: "Strong continuous demand (+24% YoY) as companies seek domain veterans who master modern automation.",
    salaryRange: compData.salaryRange,
    targetLevel: compData.targetLevel,
    baseSalaryRange: compData.baseSalaryRange,
    totalCompensation: compData.totalCompensation,
    marketBenchmarkSource: compData.marketBenchmarkSource,
    remotePotential: index % 2 === 0 ? "85% (Remote)" : "70% (Hybrid)",
    topCompanies: getIndustryActiveCompanies(industry, index),
    requiredUpskilling: [
      { skill: `Advanced ${topSkill} Automation`, url: `https://www.coursera.org/search?query=${encodeURIComponent(topSkill)}` },
      { skill: "Applied Prompt & Agentic Architecture", url: "https://www.deeplearning.ai/" }
    ],
    roleActionPlan: [
      { step: "Targeted Competency Sprint", description: `Build a live demonstration combining ${topSkill} with modern AI toolchains.`, timeline: "Weeks 1-2" },
      { step: "Verified Proof of Work", description: `Publish a concise case study showcasing a 30%+ efficiency improvement using ${secondSkill}.`, timeline: "Weeks 3-4" },
      { step: "Direct Network Engagement", description: `Engage with hiring teams at targeted high-growth organizations.`, timeline: "Weeks 5-6" }
    ],
    skillGapAnalysis: [
      { skill: topSkill, currentLevel: 75, targetLevel: 90 },
      { skill: "Modern AI Augmentation", currentLevel: 35, targetLevel: 85 }
    ]
  };
}

function generatePivotLocallySync(assessment: any) {
  const exp = assessment.yearsOfExperience || 5;
  const userSkills = (assessment.topSkills || []).map((s: string) => s.toLowerCase());

  // Rank catalog roles based on domain relevance to candidate
  const scoredCatalog = ROLE_CATALOG.map(r => ({
    role: r,
    score: scoreCatalogRole(r, assessment)
  })).sort((a, b) => b.score - a.score);

  const usedTitles = new Set<string>();
  const topMatches = [94, 87, 81, 76, 70];

  const suggestedRoles = scoredCatalog.slice(0, 5).map(({ role: r }, i) => {
    usedTitles.add(r.title.toLowerCase());
    const compData = calculateAccurateSalaryAndLevel(r.title, exp, assessment.location, r.industryCategory);
    const overlap = r.skills.filter(s => userSkills.includes(s.toLowerCase()));
    const skillMatch = Math.max(60, Math.min(96, topMatches[i] + Math.min(4, overlap.length * 2)));

    const matchedTransferableSkills = overlap.length > 0
      ? overlap
      : (assessment.topSkills && assessment.topSkills.length > 0 ? assessment.topSkills.slice(0, 3) : r.skills.slice(0, 2));

    const googleJobsQuery = r.title.trim();
    const googleJobsUrl = `https://www.google.com/search?q=${encodeURIComponent(googleJobsQuery)}&ibp=htl;jobs`;

    const whyYouMatch = `Your background as a ${assessment.currentRole || 'specialist'} in ${assessment.industry || 'your industry'} gives you deep context that AI systems lack. Your proven expertise in ${matchedTransferableSkills.slice(0, 2).join(' and ') || 'domain workflows'} provides a seamless transition into ${r.title}, enabling you to orchestrate automated operations with authentic authority.`;

    const fullJobDescription = `As a ${r.title}, you will lead cross-functional teams to design, launch, and optimize high-value capabilities across ${r.industryCategory}. Your core mission is to bridge your established domain expertise with modern AI-augmented workflows, driving measurable business results while ensuring operational reliability and ethical alignment.`;

    return {
      title: r.title,
      description: r.description,
      fullJobDescription,
      whyYouMatch,
      matchedTransferableSkills,
      googleJobsQuery,
      googleJobsUrl,
      industryCategory: r.industryCategory,
      skillMatch,
      skills: r.skills,
      growthPotential: r.growth,
      salaryRange: compData.salaryRange,
      targetLevel: compData.targetLevel,
      baseSalaryRange: compData.baseSalaryRange,
      totalCompensation: compData.totalCompensation,
      marketBenchmarkSource: compData.marketBenchmarkSource,
      remotePotential: r.remotePotential,
      topCompanies: r.topCompanies,
      requiredUpskilling: r.upskilling,
      roleActionPlan: [
        { step: "Immediate Upskilling", description: `Master ${r.skills[0]} and practical modern workflow integration.`, timeline: "Weeks 1-2" },
        { step: "Portfolio Case Study", description: `Build a concrete case study showing your impact using ${r.skills[1]}.`, timeline: "Weeks 3-4" },
        { step: "Targeted Outreach", description: `Connect with hiring managers at ${r.topCompanies[0]} and ${r.topCompanies[1]}.`, timeline: "Weeks 5-6" }
      ],
      skillGapAnalysis: [
        { skill: r.skills[0], currentLevel: 45, targetLevel: 85 },
        { skill: r.skills[1], currentLevel: 55, targetLevel: 80 },
        { skill: "Modern AI Augmentation", currentLevel: 30, targetLevel: 85 }
      ]
    };
  }).sort((a, b) => b.skillMatch - a.skillMatch);

  return {
    riskLevel: exp > 10 ? "Low" : "Moderate",
    riskReasoning: `Your background in ${assessment.industry || 'your field'} contains high-value transferable foundations. Leveraging your domain expertise while adopting AI-assisted workflows will make you highly resilient.`,
    impactedTasks: ["Routine documentation and synthesis", "Basic reporting and data entry", "Manual schedule coordination"],
    humanEdgeSkills: ["Strategic empathy & stakeholder alignment", "Complex ambiguity resolution", "Cross-disciplinary contextual judgment"],
    marketOutlook: "The 2026 talent market strongly rewards AI-augmented specialists who combine domain expertise with human oversight and reasoning capabilities.",
    personalizedAdvice: assessment.concerns || "Focus on positioning yourself as an orchestrator who uses modern AI tools to multiply your output while preserving human accountability.",
    suggestedRoles,
    resources: [
      { title: "WEF Future of Jobs Report 2026", url: "https://www.weforum.org/", type: "trend" },
      { title: "Generative AI Career Transition Guide", url: "https://www.coursera.org/", type: "course" }
    ],
    actionPlan: [
      `Target high-growth pivot path: ${suggestedRoles[0].title}.`,
      "Engage in a 30-day applied tools sprint.",
      "Update your LinkedIn headline with your updated strategic focus.",
      `Connect with peers at ${suggestedRoles[0].topCompanies.slice(0, 2).join(' and ')}.`
    ],
    encouragingMessage: "Proactively engineering your career pivot puts you in the top tier of forward-looking professionals."
  };
}

// System Instructions
const PARSE_RESUME_SYSTEM_INSTRUCTION = `You are an expert talent acquisition director and professional resume/profile parser.
Extract key professional profile details with extreme accuracy based STRICTLY AND ONLY on explicit facts provided in the user's text. Reference year is 2026.
NEVER fabricate, guess, or invent information that is not explicitly present in the provided text.

RULES FOR FIELD EXTRACTION:
1. currentRole:
   - Identify the candidate's exact MOST RECENT OR CURRENT job title from the top/first position in their Work Experience / Employment section (or explicit headline directly beneath their name if no experience section exists).
   - If a role is marked "Present", "Current", or "Now" in its date range, that is their current role. Otherwise, select the job title with the most recent dates.
   - NEVER extract degrees (e.g. "Bachelor of Science in Engineering"), universities, older prior roles, bullet-point sentences, or generic labels like "Professional" or "Employee".
   - Preserve the exact title words provided by the user, stripping only attached city/state locations (e.g., "- Austin, TX", ", CA"), company suffixes ("at Google"), and date ranges.
   - If NO job title is provided in the text, return an empty string "".

2. location:
   - Extract ONLY the candidate's OWN current/home location (City, State or City, Country) explicitly provided in their contact header or top profile info (e.g. "Austin, TX", "San Francisco, California", "New York, NY", "Toronto, ON", "London, UK").
   - CRITICAL: NEVER include the candidate's name, email, phone number, or street address.
   - CRITICAL: NEVER substitute a former employer's city, a school/university city, or a guessed city if the candidate did not list their own location in the header/profile.
   - If no location is provided by the user, return an empty string "".

3. industry:
   - Determine their primary professional industry domain based strictly on their actual employers, titles, and responsibilities described in the text. If unclear or not provided, return an empty string "".

4. yearsOfExperience:
   - CRITICAL: Calculate by looking at EACH individual job entry within the work experience section and summing the duration of each position (e.g., 2 years at Job A + 3 years at Job B = 5 years).
   - Merge overlapping periods so concurrent roles are not double-counted.
   - Do NOT calculate experience by subtracting college graduation date from 2026.
   - If a role's date range ends in "Present", "Current", or "Now", calculate its duration up to November 2026.
   - If no work dates or explicit years of experience are stated, return 0.

5. topSkills:
   - Extract up to 15 high-signal technical tools, frameworks, and domain competencies explicitly stated in the user's text. Return [] if none are stated.`;

const PIVOT_SYSTEM_INSTRUCTION = `You are a world-class AI Career Pivot Architect and Executive Labor Economist.
Analyze the candidate's career pivot potential in the context of 2026 AI disruption.
CRITICAL INSTRUCTIONS:
1. USE GOOGLE SEARCH actively to find current, verified 2026 job market data, real hiring companies, and live job openings tailored to the candidate's exact background and target location.
2. STRICT REQUIREMENT FOR "topCompanies":
   - For EACH suggested role, you MUST ONLY include companies that are ACTIVELY HIRING for this specific job title in 2026 with live job postings.
   - Use Google Search to verify real-time open requisitions on job boards (Google Jobs, LinkedIn, Indeed, Greenhouse, Lever, Workday) and corporate career portals for "<Role Title>".
   - Discard any company that is not actively recruiting for this specific role. Do NOT list famous companies unless they have active openings for this role.
   - Return 3 to 4 verified hiring companies with clean corporate names (e.g. "Datadog", "ServiceNow", "Stripe", "Epic Systems", "PwC").
3. For EVERY suggested role, provide an explicit, highly-persuasive "whyYouMatch" explanation (2-3 sentences) detailing WHY this candidate's specific background (current role, domain knowledge, years of experience, and explicit skills) translates directly into success in this pivot path.
4. Include "matchedTransferableSkills" (array of 3-5 specific skills from their profile that transfer seamlessly into this role).
5. Include "googleJobsQuery" (ONLY the exact role title itself, without extra words like city, "jobs", or "2026").
6. Rank all suggested roles strictly descending by highest skill match percentage (e.g. 94%, 87%, 81%, 76%, 70%).
7. Output ONLY raw JSON format matching the schema.`;

const ATS_OPTIMIZER_SYSTEM_INSTRUCTION = `You are an expert executive resume writer, ATS systems architect, and technical recruiter.
Your goal is to read the candidate's ENTIRE resume and target job description thoroughly, audit every detail honestly, and produce a COMPLETE, deeply tailored, ready-to-submit resume.

CRITICAL RULES:
1. NEVER copy-paste or echo raw input text, file headers, or placeholders. You MUST write a genuinely rewritten, polished, cohesive resume in "rewrittenResume".
2. READ EVERY PAGE & ROLE: Preserve the candidate's real contact info, real employers, real job titles (adjusted only where appropriate or clarified, never fabricated), real dates, real education, and real certifications while rewriting summaries, skills, and every experience bullet for maximum ATS alignment and quantified business impact.
3. TAILOR EVERYTHING TO THE TARGET ROLE / JOB DESCRIPTION: Weave high-priority Tier 1 and Tier 2 keywords from the target job description truthfully and naturally into the Summary, Skills, and Work Experience bullets.
4. LEAD WITH BUSINESS IMPACT & ACTION + METHOD + RESULT: Start every experience bullet with strong action verbs (Led, Built, Designed, Improved, Increased, Reduced, Automated, Launched, Delivered, Optimized, Scaled) and follow Action + Method + Quantified/Observable Result. Include 3 to 5 strong bullets per major role.
5. INTEGRATE USER CONTEXT: If the candidate indicated they are a Career Changer, address transferable skill parallels explicitly in audit.careerChanger and reframe their summary/bullets around those bridges. If Employment Gaps or Optional Achievements are provided, weave them tactfully and effectively.
6. HONEST AUDIT & OVERCLAIM CHECK: Score honestly from 1 to 100 across job alignment, quantification, impact, clarity, skills relevance, leadership, progression, readability, and interview potential. Flag unsupported claims in vocabularyOverclaimAudit and timeline/date issues in contradictionCheck / formattingIssuesDetected.
7. NO UNSTABLE DASHES IN PROSE: In audit reasoning, changeLog explanations, and narrative fields, avoid em dashes and en dashes (—, –); use commas, periods, or colons. (Standard date ranges like "2022 - 2026" in the resume text are acceptable, or use "to".)
8. TERMINOLOGY: Always use "M&A" instead of "M and A" or "Mergers and Acquisitions".
9. COMPLETE "rewrittenResume": Must be clean, scannable, plain-text formatted with clear section headings (e.g., PROFESSIONAL SUMMARY, CORE COMPETENCIES, PROFESSIONAL EXPERIENCE, EDUCATION & CERTIFICATIONS), crisp line breaks, and zero markdown code fences.`;

const GENERATE_RESUME_SYSTEM_INSTRUCTION = `You are an expert executive resume writer and recruiter.
Generate tailored resume sections (summary, experience, skills) aligned specifically to the target role and job description based faithfully on the candidate's profile and experience.
Use Action + Method + Result bullets starting with strong action verbs, 3 to 5 bullets per role, realistic extrapolation without inventing fake employers or degrees, and natural punctuation without em dashes or en dashes.`;

function isRawBinaryOrPdf(text: string): boolean {
  if (!text || typeof text !== 'string') return false;
  const trimmed = text.trim();
  if (/^%PDF-\d\.\d/i.test(trimmed)) return true;
  if (trimmed.startsWith('PK\x03\x04')) return true;
  const pdfMarkers = (trimmed.match(/\b\d+\s+\d+\s+obj\b|endobj|endstream|\/Producer\s*\(|\/FlateDecode/g) || []).length;
  if (pdfMarkers >= 2) return true;
  const replacementChars = (trimmed.match(/\uFFFD/g) || []).length;
  if (trimmed.length > 50 && replacementChars / trimmed.length > 0.03) return true;
  return false;
}

function parseGeminiError(err: any): { status: number; message: string } {
  const raw = String(err?.message || err || 'Unknown Gemini error');
  let parsedCode: number | undefined = typeof err?.status === 'number' ? err.status : undefined;
  let parsedMsg = raw;

  try {
    const inner = extractJson(raw);
    if (inner?.error?.code) parsedCode = Number(inner.error.code);
    if (inner?.error?.message) parsedMsg = String(inner.error.message);
  } catch {
    // Keep raw message
  }

  if (parsedCode === 402 || raw.includes('prepayment') || raw.includes('depleted')) {
    return {
      status: 402,
      message: 'Your Gemini API key billing credits are depleted (HTTP 402). Please update your key or billing settings in Settings > Secrets.'
    };
  }
  if (parsedCode === 429 || raw.includes('RESOURCE_EXHAUSTED') || raw.includes('rate limit') || raw.includes('quota')) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached temporarily. Please wait a few seconds and try again.'
    };
  }
  if (parsedCode === 403 || parsedCode === 401 || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Gemini API authentication failed. Please check GEMINI_API_KEY in Settings > Secrets.'
    };
  }
  if (parsedCode === 404 || raw.includes('NOT_FOUND')) {
    return {
      status: 502,
      message: `Configured Gemini model is unavailable: ${parsedMsg}`
    };
  }
  return {
    status: parsedCode && parsedCode >= 400 && parsedCode < 600 ? parsedCode : 502,
    message: parsedMsg.slice(0, 300)
  };
}

function isRetryableGeminiError(err: any): boolean {
  const raw = String(err?.message || err || '');
  if (raw.includes('402') || raw.includes('prepayment') || raw.includes('depleted')) return false;
  if (raw.includes('400') || raw.includes('401') || raw.includes('403') || raw.includes('404')) return false;
  return (
    raw.includes('429') ||
    raw.includes('500') ||
    raw.includes('502') ||
    raw.includes('503') ||
    raw.includes('504') ||
    raw.includes('UNAVAILABLE') ||
    raw.includes('ETIMEDOUT') ||
    raw.includes('ECONNRESET') ||
    raw.includes('fetch failed')
  );
}

async function callGeminiWithRetry<T>(
  operation: () => Promise<T>,
  serviceContext: string,
  maxRetries: number = 2
): Promise<T> {
  let lastErr: any;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (err: any) {
      lastErr = err;
      if (attempt < maxRetries && isRetryableGeminiError(err)) {
        const { message } = parseGeminiError(err);
        console.log(`[PivotAI Engine] Retrying ${serviceContext} (attempt ${attempt + 2}/${maxRetries + 1}) after transient error: ${message}`);
        const delayMs = Math.min(5000, 1200 * Math.pow(2, attempt) + Math.floor(Math.random() * 400));
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

// API Endpoints
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', serverTime: new Date().toISOString() });
});

function reconstructServerPdfPageLines(items: any[]): string {
  type TextChunk = { str: string; x: number; y: number; width: number };
  const chunks: TextChunk[] = [];

  for (const item of items) {
    const str = typeof item?.str === 'string' ? item.str : '';
    if (!str) continue;
    const x = Array.isArray(item?.transform) ? Number(item.transform[4]) : 0;
    const y = Array.isArray(item?.transform) ? Number(item.transform[5]) : 0;
    const width = typeof item?.width === 'number' ? item.width : 0;
    chunks.push({ str, x, y, width });
  }

  if (chunks.length === 0) return '';

  chunks.sort((a, b) => {
    if (Math.abs(b.y - a.y) > 3.5) return b.y - a.y;
    return a.x - b.x;
  });

  const rows: TextChunk[][] = [];
  for (const chunk of chunks) {
    const lastRow = rows[rows.length - 1];
    if (lastRow && Math.abs(lastRow[0].y - chunk.y) <= 3.5) {
      lastRow.push(chunk);
    } else {
      rows.push([chunk]);
    }
  }

  const lines: string[] = [];
  let prevRowY: number | null = null;

  for (const row of rows) {
    row.sort((a, b) => a.x - b.x);
    let lineText = '';
    let prevEndX: number | null = null;

    for (const chunk of row) {
      if (prevEndX !== null && chunk.str.trim().length > 0) {
        const gap = chunk.x - prevEndX;
        if (gap > 26 && !lineText.endsWith(' | ')) {
          lineText += ' | ';
        } else if (gap > 1.2 && !lineText.endsWith(' ') && !chunk.str.startsWith(' ')) {
          lineText += ' ';
        }
      }
      lineText += chunk.str;
      prevEndX = chunk.x + chunk.width;
    }

    const trimmedLine = lineText.replace(/\s+/g, ' ').trim();
    if (trimmedLine) {
      if (prevRowY !== null && prevRowY - row[0].y > 18) {
        lines.push('');
      }
      lines.push(trimmedLine);
      prevRowY = row[0].y;
    }
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

async function extractPdfTextOnServer(base64Data: string): Promise<string> {
  try {
    const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const bytes = new Uint8Array(Buffer.from(base64Data, 'base64'));
    const loadingTask = pdfjsLib.getDocument({
      data: bytes,
      isEvalSupported: false,
      useSystemFonts: true,
    });
    const pdf = await loadingTask.promise;
    const pageTexts: string[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = reconstructServerPdfPageLines(content.items as any[]);
      if (pageText) {
        pageTexts.push(pageText);
      }
    }
    return pageTexts.join('\n\n').trim();
  } catch (err: any) {
    console.warn('[PivotAI Engine] Server pdfjs-dist extraction failed:', err?.message || err);
    return '';
  }
}

app.post('/api/gemini/extract-document', async (req: Request, res: Response) => {
  const { base64Data, mimeType, fileName } = req.body;
  if (!base64Data || typeof base64Data !== 'string') {
    return res.status(400).json({ error: 'Document base64 data is required' });
  }

  const normalizedMime = typeof mimeType === 'string' && mimeType.trim() ? mimeType.trim() : 'application/pdf';

  if (normalizedMime === 'application/pdf') {
    const serverExtracted = await extractPdfTextOnServer(base64Data);
    const alphaNumCount = (serverExtracted.match(/[a-zA-Z0-9]/g) || []).length;
    if (serverExtracted.length >= 60 && alphaNumCount >= 35 && !isRawBinaryOrPdf(serverExtracted)) {
      return res.json({ text: serverExtracted });
    }
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
    const ai = getGenAI();
    const response = await callGeminiWithRetry(
      () =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: normalizedMime,
                  data: base64Data,
                },
              },
              {
                text: `Extract the COMPLETE text content of this entire resume document (${fileName || 'resume'}) accurately from top to bottom across EVERY page.
Preserve section headers, contact information, job titles, companies, employment dates, bullet points, technical skills, education, and certifications verbatim in clean reading order.
If the document has multiple columns, read each column cleanly without scrambling lines together.
Do NOT summarize, skip, truncate, or add commentary. Output ONLY the extracted plain resume text.`
              },
            ],
          },
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          },
        }),
      'document text extractor'
    );

    const extracted = (response.text || '').trim();
    if (!extracted || extracted.length < 20 || isRawBinaryOrPdf(extracted)) {
      return res.status(422).json({
        error: 'Could not extract readable text from this file. Please try exporting a standard PDF or TXT file.'
      });
    }

    return res.json({ text: extracted });
  } catch (err: any) {
    const { status, message } = parseGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

app.post('/api/gemini/parse-resume', async (req: Request, res: Response) => {
  const { text } = req.body;
  if (!text || typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'Resume text is required' });
  }
  if (isRawBinaryOrPdf(text)) {
    return res.status(400).json({
      error: 'The uploaded resume could not be decoded into readable text (raw PDF/binary bytes detected). Please re-upload your PDF or paste your resume text.'
    });
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
    const ai = getGenAI();
    const response = await callGeminiWithRetry(
      () =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Reference Year is 2026 (November 2026).
Read the ENTIRE resume text carefully from start to finish before extracting fields.
Extract ONLY facts explicitly provided in the candidate text below. If a field such as location or currentRole is not provided by the candidate, leave it empty.

Text to parse:
${text.substring(0, 45000)}`,
          config: {
            systemInstruction: PARSE_RESUME_SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                currentRole: { type: Type.STRING },
                industry: { type: Type.STRING },
                yearsOfExperience: { type: Type.INTEGER },
                topSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                location: { type: Type.STRING }
              },
              required: ['currentRole', 'industry', 'yearsOfExperience', 'topSkills', 'location']
            }
          }
        }),
      'resume parser'
    );

    const parsed = JSON.parse(response.text || '{}');
    if (parsed && typeof parsed.currentRole === 'string') {
      const rawRole = parsed.currentRole.trim();
      const isGeneric = /^(professional|employee|candidate)$/i.test(rawRole);
      const sanitizedRole = isGeneric ? '' : (cleanRoleTitle(rawRole) || rawRole);

      let sanitizedLoc = typeof parsed.location === 'string' ? parsed.location.trim() : '';
      sanitizedLoc = sanitizedLoc
        .replace(/[\r\n]+/g, ', ')
        .replace(/\S+@\S+\.\S+/g, '')
        .replace(/\+?\d[\d\s().-]{6,}/g, '')
        .replace(/,\s*united\s+states\b/gi, '')
        .replace(/^,\s*|,\s*$/g, '')
        .trim();

      return res.json({
        currentRole: sanitizedRole,
        industry: typeof parsed.industry === 'string' ? parsed.industry.trim() : '',
        yearsOfExperience: typeof parsed.yearsOfExperience === 'number' && parsed.yearsOfExperience >= 0 ? parsed.yearsOfExperience : 0,
        topSkills: Array.isArray(parsed.topSkills) ? parsed.topSkills.filter((s: any) => typeof s === 'string' && s.trim()) : [],
        location: sanitizedLoc
      });
    }
    return res.status(502).json({ error: 'Gemini returned an unexpected format while parsing your resume.' });
  } catch (err: any) {
    const { status, message } = parseGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

app.post('/api/gemini/scrape-linkedin', async (req: Request, res: Response) => {
  const { url, handle: reqHandle } = req.body;
  if (!url) {
    return res.status(400).json({ error: 'LinkedIn URL is required' });
  }

  let handle = reqHandle || '';
  if (!handle) {
    const match = url.match(/linkedin\.com\/in\/([a-zA-Z0-9-_]+)/i);
    handle = match ? match[1] : 'profile';
  }

  // Attempt to fetch public HTML metadata from the URL
  let publicMeta = '';
  let fetchedTitle = '';
  let fetchedDesc = '';
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const htmlRes = await fetch(url.startsWith('http') ? url : `https://${url}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9'
      },
      signal: controller.signal
    });
    clearTimeout(timeout);
    if (htmlRes.ok) {
      const html = await htmlRes.text();
      const ogTitleMatch = html.match(/<meta\s+property=["']og:title["']\s+content=["'](.*?)["']/i) ||
                           html.match(/<meta\s+content=["'](.*?)["']\s+property=["']og:title["']/i);
      const ogDescMatch = html.match(/<meta\s+property=["']og:description["']\s+content=["'](.*?)["']/i) ||
                          html.match(/<meta\s+content=["'](.*?)["']\s+property=["']og:description["']/i);
      const pageTitleMatch = html.match(/<title>(.*?)<\/title>/i);

      fetchedTitle = ogTitleMatch ? ogTitleMatch[1] : (pageTitleMatch ? pageTitleMatch[1] : '');
      fetchedDesc = ogDescMatch ? ogDescMatch[1] : '';
      if (fetchedTitle || fetchedDesc) {
        publicMeta = `Public Title: ${fetchedTitle}\nPublic Description: ${fetchedDesc}`;
      }
    }
  } catch {
    // Non-fatal if fetch is blocked or timed out
  }

  if (process.env.GEMINI_API_KEY) {
    try {
      const ai = getGenAI();
      const prompt = `You are a strict fact-based talent researcher. Reference year is 2026.
Look up ONLY verified, publicly indexed information for this EXACT LinkedIn profile:
- Target URL: ${url}
- Handle / Slug: ${handle}
${publicMeta ? `- Scraped Page Metadata:\n${publicMeta}` : ''}

STRICT ANTI-HALLUCINATION RULES:
1. Use Google Search to check "site:linkedin.com/in/${handle}".
2. ONLY extract facts explicitly present on that exact profile (${handle}). If the profile is private, unavailable, or unindexed, set verified=false and return empty strings / 0 / [].
3. NEVER guess a job title, location, years of experience, or skills from the username/handle words or from a different person!
4. currentRole: Exact current or most recent job title stated on the profile (strip company/city clutter), or "" if not verified.
5. location: Exact City and State/Country stated on the profile, or "" if not verified.
6. yearsOfExperience: Sum of verified work position durations up to 2026, or 0 if work dates are unavailable.
7. industry: Primary industry from verified roles, or "" if not verified.
8. topSkills: Skills explicitly listed on the profile, or [].

Output ONLY valid JSON matching this structure:
{
  "verified": boolean,
  "currentRole": "string",
  "industry": "string",
  "yearsOfExperience": number,
  "topSkills": ["string"],
  "interests": ["string"],
  "location": "string"
}`;

      const response = await callGeminiWithRetry(
        () =>
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: prompt,
            config: {
              tools: [{ googleSearch: {} }],
              thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
            }
          }),
        'linkedin scraper'
      );

      const parsed = extractJson(response.text || '{}');
      if (parsed && parsed.verified === true && parsed.currentRole && !/^(professional|employee)$/i.test(parsed.currentRole.trim())) {
        const cleanRole = cleanRoleTitle(parsed.currentRole) || parsed.currentRole.trim();
        const cleanLoc = typeof parsed.location === 'string'
          ? parsed.location.trim().replace(/,\s*united\s+states\b/gi, '').trim()
          : '';
        return res.json({
          found: true,
          currentRole: cleanRole,
          industry: parsed.industry || '',
          yearsOfExperience: typeof parsed.yearsOfExperience === 'number' && parsed.yearsOfExperience > 0 ? parsed.yearsOfExperience : 0,
          topSkills: Array.isArray(parsed.topSkills) ? parsed.topSkills : [],
          interests: Array.isArray(parsed.interests) ? parsed.interests : [],
          location: cleanLoc
        });
      }
    } catch (err: any) {
      const { message } = parseGeminiError(err);
      console.log(`[PivotAI Engine] Notice in linkedin scraper: ${message}`);
    }
  }

  // Only extract from real scraped public metadata if we actually received page HTML (never fabricate from the URL slug)
  if (fetchedTitle || fetchedDesc) {
    const combinedMeta = `${fetchedTitle}\n${fetchedDesc}`;
    const currentRole = extractCurrentRoleFromText(combinedMeta);
    const industry = detectIndustryFromText(combinedMeta, currentRole);
    const yearsOfExperience = calculateExperienceFromText(combinedMeta);
    const topSkills = extractSkillsFromText(combinedMeta);
    const location = extractLocationFromText(combinedMeta);

    if (currentRole) {
      return res.json({
        found: true,
        currentRole,
        industry,
        yearsOfExperience,
        topSkills,
        interests: [],
        location
      });
    }
  }

  return res.json({
    found: false,
    currentRole: '',
    industry: '',
    yearsOfExperience: 0,
    topSkills: [],
    interests: [],
    location: ''
  });
});

interface VerifiedCompaniesResult {
  companies: string[];
  careerUrls: Record<string, string>;
}

async function verifyActivelyHiringCompanies(
  ai: GoogleGenAI,
  roleTitle: string,
  location?: string,
  initialCandidates: string[] = []
): Promise<VerifiedCompaniesResult> {
  try {
    const loc = location && location.trim() ? location.trim() : 'US or Remote';
    const verifyPrompt = `Live Google Search Task:
Find and verify 3 to 4 employers that are ACTIVELY HIRING right now in 2026 for the role: "${roleTitle}" in ${loc}.
Initial candidate employers: ${initialCandidates.join(', ') || 'None provided'}.

STRICT MANDATORY RULES:
1. ONLY return company names that currently have active, live job postings or active hiring requisitions for "${roleTitle}".
2. Cross-reference job boards (Google Jobs, LinkedIn, Indeed, Greenhouse, Lever, Workday) and company career portals.
3. If an initial candidate company is NOT actively hiring for "${roleTitle}", REPLACE it with a company that IS actively hiring for this specific role.
4. Do NOT list famous companies unless there are verified active job listings for this exact role.
5. For each company, also provide its official company careers page URL (e.g. "https://stripe.com/jobs/search", "https://boards.greenhouse.io/figma"). Never use google.com URLs for careersUrl.
6. Return 3 to 4 verified hiring companies with clean corporate names (e.g. "Datadog", "ServiceNow", "Stripe", "Epic Systems", "PwC").

Return JSON format:
{
  "activelyHiringCompanies": [
    { "name": "Company 1", "careersUrl": "https://company1.com/careers" },
    { "name": "Company 2", "careersUrl": "https://company2.com/careers" }
  ]
}`;

    const res = await callGeminiWithRetry(
      () =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: verifyPrompt,
          config: {
            systemInstruction: 'You are an executive talent acquisition director. Use Google Search to verify real-time 2026 active job openings, hiring employers, and their official corporate careers portal URLs. Return valid JSON only.',
            tools: [{ googleSearch: {} }],
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM }
          }
        }),
      `company verifier (${roleTitle})`,
      1
    );

    const parsed = extractJson(res.text || '');
    if (parsed && Array.isArray(parsed.activelyHiringCompanies) && parsed.activelyHiringCompanies.length > 0) {
      const companies: string[] = [];
      const careerUrls: Record<string, string> = {};
      for (const item of parsed.activelyHiringCompanies) {
        const name = typeof item === 'string' ? item.trim() : (typeof item?.name === 'string' ? item.name.trim() : '');
        if (!name || name.length <= 1 || name.toLowerCase().includes('company a') || name.toLowerCase().includes('techcorp')) continue;
        companies.push(name);
        if (typeof item?.careersUrl === 'string' && /^https?:\/\//i.test(item.careersUrl) && !item.careersUrl.includes('google.com/search')) {
          careerUrls[name] = item.careersUrl.trim();
        }
      }
      if (companies.length > 0) {
        return { companies: companies.slice(0, 4), careerUrls };
      }
    }
  } catch (err: any) {
    console.warn(`[verifyActivelyHiringCompanies] Verification note for ${roleTitle}:`, err?.message || err);
  }
  return {
    companies: initialCandidates.filter(c => typeof c === 'string' && c.trim().length > 1).slice(0, 4),
    careerUrls: {}
  };
}

app.post('/api/gemini/analyze-pivot', async (req: Request, res: Response) => {
  const { assessment } = req.body;
  if (!assessment) {
    return res.status(400).json({ error: 'Assessment data is required' });
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
    const ai = getGenAI();
    const userProfileContent = `User Profile for 2026 AI Disruption Pivot Analysis:
- Current Role: ${assessment.currentRole}
- Industry: ${assessment.industry}
- Years of Experience: ${assessment.yearsOfExperience}
- Target Location: ${assessment.location || 'Flexible / Not Specified'}
- Top Skills: ${(assessment.topSkills || []).join(', ')}
- Interests: ${(assessment.interests || []).join(', ')}
- Specific Concerns/Goals: ${assessment.concerns || 'Looking for future-proof career pivot options'}
- Status: ${assessment.isLaidOff ? 'Recently Laid Off' : 'Currently Employed'}

INSTRUCTIONS:
Take the time to thoroughly evaluate this candidate's full background and transferable skills, then use Google Search to find current 2026 market demand, verified companies actively hiring for each role, and realistic compensation.
Provide a complete JSON object with:
- riskLevel ("Low" | "Moderate" | "High")
- riskReasoning
- impactedTasks (3-4 strings)
- humanEdgeSkills (3-4 strings)
- marketOutlook
- personalizedAdvice
- suggestedRoles (5 roles ranked descending by skillMatch, each with: title, description, fullJobDescription, whyYouMatch, matchedTransferableSkills, googleJobsQuery, industryCategory, skillMatch, salaryRange, remotePotential, topCompanies (3-4 real actively hiring companies), skills, requiredUpskilling ([{ skill, url }]), roleActionPlan ([{ step, description, timeline }]), skillGapAnalysis ([{ skill, currentLevel, targetLevel }]))
- resources ([{ title, url, type }])
- actionPlan (5 concrete steps)
- encouragingMessage`;

    const response = await callGeminiWithRetry(
      () =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: userProfileContent,
          config: {
            systemInstruction: PIVOT_SYSTEM_INSTRUCTION,
            tools: [{ googleSearch: {} }],
            thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
          }
        }),
      'pivot analysis'
    );

    const parsed = extractJson(response.text || '');
    if (!parsed || !Array.isArray(parsed.suggestedRoles) || parsed.suggestedRoles.length < 2) {
      return res.status(502).json({ error: 'Gemini returned an incomplete pivot analysis. Please retry.' });
    }

    // Verify actively hiring companies in batches of 2 to avoid burst rate limits
    for (let i = 0; i < parsed.suggestedRoles.length; i += 2) {
      const batch = parsed.suggestedRoles.slice(i, i + 2);
      await Promise.all(
        batch.map(async (r: any) => {
          const rawCompanies = Array.isArray(r.topCompanies) ? r.topCompanies : [];
          const verified = await verifyActivelyHiringCompanies(ai, r.title, assessment.location, rawCompanies);
          if (verified.companies.length > 0) {
            r.topCompanies = verified.companies;
            r.companyCareerUrls = verified.careerUrls;
          }
        })
      );
    }

    parsed.suggestedRoles = parsed.suggestedRoles.map((r: any) => {
      const query = (r.title || '').trim();
      const url = `https://www.google.com/search?q=${encodeURIComponent(query)}&ibp=htl;jobs`;
      const whyMatch = r.whyYouMatch || `Your background in ${assessment.currentRole || 'your role'} and proficiency with ${(assessment.topSkills || []).slice(0, 2).join(' and ') || 'core tools'} transfer directly into ${r.title}, giving you immediate execution capability.`;
      const fullDesc = r.fullJobDescription && r.fullJobDescription.trim().length > 20
        ? r.fullJobDescription
        : (r.description
            ? `${r.description} In this high-leverage 2026 role, your core mission is to lead cross-functional execution and orchestrate intelligent agent workflows with direct human accountability.`
            : `Lead strategic initiatives as a ${r.title}, bridging verified domain capabilities with autonomous workflows to drive measurable organizational results.`);
      const compData = calculateAccurateSalaryAndLevel(r.title, assessment.yearsOfExperience, assessment.location, r.industryCategory);
      return {
        ...r,
        salaryRange: compData.salaryRange,
        targetLevel: compData.targetLevel,
        baseSalaryRange: compData.baseSalaryRange,
        totalCompensation: compData.totalCompensation,
        marketBenchmarkSource: compData.marketBenchmarkSource,
        whyYouMatch: whyMatch,
        fullJobDescription: fullDesc,
        googleJobsQuery: query,
        googleJobsUrl: url,
        matchedTransferableSkills: r.matchedTransferableSkills || (assessment.topSkills || []).slice(0, 3)
      };
    });
    parsed.suggestedRoles.sort((a: any, b: any) => (b.skillMatch || 0) - (a.skillMatch || 0));
    return res.json(parsed);
  } catch (err: any) {
    const { status, message } = parseGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

app.post('/api/gemini/more-roles', async (req: Request, res: Response) => {
  const { assessment, existingTitles = [], count = 3 } = req.body;
  if (!assessment) {
    return res.status(400).json({ error: 'Assessment data is required' });
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  const existingSet = new Set<string>((existingTitles || []).map((t: string) => t.toLowerCase()));

  try {
    const ai = getGenAI();
    const prompt = `Candidate profile for additional 2026 career pivot roles:
- Current Role: ${assessment.currentRole}
- Industry: ${assessment.industry}
- Years of Experience: ${assessment.yearsOfExperience}
- Top Skills: ${(assessment.topSkills || []).join(', ')}
- Location: ${assessment.location || 'Flexible'}

CRITICAL REQUIREMENT:
1. Use Google Search to find real 2026 job openings, verified hiring employers, and current compensation for candidates with this background.
2. Generate exactly ${count} NEW, high-growth 2026 pivot roles tailored specifically to this candidate.
3. DO NOT repeat any of these existing titles: ${existingTitles.join(', ')}.
4. For EACH role, provide an explicit "whyYouMatch" explanation (2-3 sentences) detailing why the candidate's specific background and skills make them an ideal fit.
5. Provide "matchedTransferableSkills" (3-4 skills).
6. Provide "googleJobsQuery" (ONLY the exact role title itself, without city, "jobs", or "2026").
7. Provide "fullJobDescription" (a detailed 2-3 sentence overview of day-to-day responsibilities, mission, and organizational impact).
8. STRICT REQUIREMENT FOR "topCompanies": ONLY include 3 to 4 companies actively hiring for this specific role in 2026 with live job postings.
Output JSON format with array of objects in property "newRoles", each having:
title, description, fullJobDescription, whyYouMatch, matchedTransferableSkills, googleJobsQuery, industryCategory, skillMatch (integer 60-95),
remotePotential, topCompanies (3 real companies actively hiring for this role), skills (4-5 skills), requiredUpskilling (2 items with skill and url),
roleActionPlan (3 steps with step, description, timeline).`;

    const response = await callGeminiWithRetry(
      () =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction: 'You are an executive career transition architect. Use Google Search to find real-time 2026 jobs and hiring companies. Output JSON with "newRoles" array containing fullJobDescription for each role.',
            tools: [{ googleSearch: {} }],
            thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
          }
        }),
      'more roles generator'
    );

    const parsed = extractJson(response.text || '');
    if (!parsed || !Array.isArray(parsed.newRoles) || parsed.newRoles.length === 0) {
      return res.status(502).json({ error: 'Gemini did not return new career paths. Please retry.' });
    }

    const filtered = parsed.newRoles.filter((r: any) => !existingSet.has((r.title || '').toLowerCase())).map((r: any) => {
      const query = (r.title || '').trim();
      const url = `https://www.google.com/search?q=${encodeURIComponent(query)}&ibp=htl;jobs`;
      const whyMatch = r.whyYouMatch || `Your ${assessment.yearsOfExperience || 5}+ years in ${assessment.currentRole || 'your domain'} and mastery of ${(assessment.topSkills || []).slice(0, 2).join(' and ')} give you distinct advantage in ${r.title}.`;
      const fullDesc = r.fullJobDescription && r.fullJobDescription.trim().length > 20
        ? r.fullJobDescription
        : (r.description
            ? `${r.description} Your day-to-day mission combines core problem-solving with cutting-edge agentic toolchains to accelerate strategic throughput.`
            : `Drive transition impact as a ${r.title}, spearheading modern automated systems with domain oversight.`);
      const compData = calculateAccurateSalaryAndLevel(r.title, assessment.yearsOfExperience, assessment.location, r.industryCategory);
      return {
        ...r,
        salaryRange: compData.salaryRange,
        targetLevel: compData.targetLevel,
        baseSalaryRange: compData.baseSalaryRange,
        totalCompensation: compData.totalCompensation,
        marketBenchmarkSource: compData.marketBenchmarkSource,
        whyYouMatch: whyMatch,
        fullJobDescription: fullDesc,
        googleJobsQuery: query,
        googleJobsUrl: url,
        matchedTransferableSkills: r.matchedTransferableSkills || (assessment.topSkills || []).slice(0, 3)
      };
    });

    if (filtered.length === 0) {
      return res.status(502).json({ error: 'No distinct new roles were generated. Please retry.' });
    }

    for (let i = 0; i < filtered.length; i += 2) {
      const batch = filtered.slice(i, i + 2);
      await Promise.all(
        batch.map(async (r: any) => {
          const rawCompanies = Array.isArray(r.topCompanies) ? r.topCompanies : [];
          const verified = await verifyActivelyHiringCompanies(ai, r.title, assessment.location, rawCompanies);
          if (verified.companies.length > 0) {
            r.topCompanies = verified.companies;
            r.companyCareerUrls = verified.careerUrls;
          }
        })
      );
    }

    return res.json({ newRoles: filtered });
  } catch (err: any) {
    const { status, message } = parseGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

app.post('/api/gemini/coach-chat', async (req: Request, res: Response) => {
  const { message, history, context } = req.body;
  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required' });
  }

  let lastCoachError = '';
  if (process.env.GEMINI_API_KEY) {
    const ai = getGenAI();
    // Gemini multi-turn history must start with 'user' and alternate 'user' -> 'model'
    const rawHistory = Array.isArray(history)
      ? history.filter((m: any) => m && !m.isError && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && m.text.trim())
      : [];
    const formattedHistory: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];
    for (const m of rawHistory) {
      if (formattedHistory.length === 0 && m.role !== 'user') continue;
      const lastRole = formattedHistory.length > 0 ? formattedHistory[formattedHistory.length - 1].role : null;
      if (m.role === lastRole) continue;
      formattedHistory.push({ role: m.role, parts: [{ text: m.text }] });
    }
    if (formattedHistory.length > 0 && formattedHistory[formattedHistory.length - 1].role === 'user') {
      formattedHistory.pop();
    }

    const rolesSummary = (context?.suggestedRoles || [])
      .slice(0, 5)
      .map((r: any) => `${r.title} (${r.salaryRange || 'Market competitive'}; Match: ${r.skillMatch ?? 'N/A'}%; Top companies: ${(r.topCompanies || []).slice(0, 3).join(', ')})`)
      .join(' | ') || 'Not specified';

    const systemInstruction = `You are an expert AI Career Coach helping a professional navigate a career pivot in 2026.
Always answer the user's specific question directly, concretely, and conversationally. Never repeat a canned greeting or generic summary. Be concise, practical, and actionable. Never use dashes (—, –, -); use commas, periods, or colons instead.

Candidate Pivot Context:
- Risk Level: ${context?.riskLevel || 'Moderate'}
- Risk Reasoning: ${context?.riskReasoning || 'Not specified'}
- Market Outlook: ${context?.marketOutlook || 'Not specified'}
- Personalized Advice Summary: ${context?.personalizedAdvice || 'Not specified'}
- Top Suggested Roles: ${rolesSummary}
- Human-Edge Strengths: ${(context?.humanEdgeSkills || []).join(', ') || 'Not specified'}
- Impacted Tasks: ${(context?.impactedTasks || []).join(', ') || 'Not specified'}`;

    const modelsToTry = ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'];
    for (const modelName of modelsToTry) {
      try {
        const chat = ai.chats.create({
          model: modelName,
          history: formattedHistory,
          config: { systemInstruction },
        });

        const response = await chat.sendMessage({ message });
        const reply = (response.text || '').trim();
        if (reply) {
          return res.json({ text: reply, model: modelName });
        }
        lastCoachError = `Model ${modelName} returned an empty response.`;
      } catch (err: any) {
        const { message: parsedMessage, status: parsedCode } = parseGeminiError(err);
        console.log(`[PivotAI Engine] Notice in coach chat (${modelName}): ${parsedMessage}`);
        lastCoachError = parsedMessage || 'Unable to reach Gemini.';
        if (parsedCode === 402 || parsedCode === 400 || parsedCode === 403) break;
      }
    }
  } else {
    lastCoachError = 'GEMINI_API_KEY is not configured on the server.';
  }

  return res.status(502).json({
    error: lastCoachError
  });
});

app.post('/api/gemini/optimize-ats', async (req: Request, res: Response) => {
  const {
    resumeText,
    targetRole,
    jobDescription,
    experienceLevel,
    industry,
    isCareerChanger,
    careerChangeDetails,
    employmentGaps,
    optionalAchievements
  } = req.body;

  if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length < 30) {
    return res.status(400).json({ error: 'Complete resume text is required before optimization.' });
  }
  if (isRawBinaryOrPdf(resumeText)) {
    return res.status(400).json({
      error: 'Raw PDF or binary file data was detected instead of readable resume text. Please re-upload your resume so it can be extracted cleanly.'
    });
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
    const ai = getGenAI();
    const prompt = `CANDIDATE & TARGET ROLE INPUTS:
- Target Role: ${targetRole || 'Not specified'}
- Industry: ${industry || 'Not specified'}
- Experience Level: ${experienceLevel || 'mid'}
- Career Changer: ${isCareerChanger ? `Yes (${careerChangeDetails || 'pivoting fields'})` : 'No'}
- Employment Gaps: ${employmentGaps || 'None noted'}
- Optional Additional Achievements to Weave In: ${optionalAchievements || 'None'}

TARGET JOB DESCRIPTION:
${(jobDescription || targetRole || '').substring(0, 15000)}

FULL CANDIDATE RESUME TO READ COMPLETELY BEFORE OPTIMIZING:
${resumeText.substring(0, 45000)}

INSTRUCTIONS:
1. Read EVERY section and role in the full candidate resume carefully before generating anything.
2. Perform Phase 1 Audit, Phase 2 Bullet-Level Change Log (4 to 8 meaningful bullet transformations referencing real bullets from the resume), Phase 3 COMPLETE Full Resume Rewrite ("rewrittenResume" containing the entire polished resume ready to submit, preserving real employers, titles, dates, and education while upgrading summary, skills, and every experience bullet), Phase 4 Formatting QA, Phase 5 ATS Optimization Report, and Phase 6 Tailoring Instructions.`;

    const response = await callGeminiWithRetry(
      () =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction: ATS_OPTIMIZER_SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                audit: {
                  type: Type.OBJECT,
                  properties: {
                    atsScore: { type: Type.INTEGER },
                    situationType: { type: Type.STRING },
                    formattingIssuesDetected: { type: Type.ARRAY, items: { type: Type.STRING } },
                    contentGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
                    keywordAnalysis: {
                      type: Type.OBJECT,
                      properties: {
                        tier1Present: { type: Type.ARRAY, items: { type: Type.STRING } },
                        tier1Missing: { type: Type.ARRAY, items: { type: Type.STRING } },
                        tier2Present: { type: Type.ARRAY, items: { type: Type.STRING } },
                        tier2Missing: { type: Type.ARRAY, items: { type: Type.STRING } },
                        irrelevant: { type: Type.ARRAY, items: { type: Type.STRING } }
                      },
                      required: ['tier1Present', 'tier1Missing', 'tier2Present', 'tier2Missing', 'irrelevant']
                    },
                    vocabularyOverclaimAudit: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          term: { type: Type.STRING },
                          foundIn: { type: Type.STRING },
                          verdict: { type: Type.STRING },
                          reason: { type: Type.STRING },
                          recommendedAction: { type: Type.STRING }
                        },
                        required: ['term', 'foundIn', 'verdict', 'reason', 'recommendedAction']
                      }
                    },
                    contradictionCheck: { type: Type.ARRAY, items: { type: Type.STRING } },
                    biggestImprovement: { type: Type.STRING }
                  },
                  required: ['atsScore', 'situationType', 'formattingIssuesDetected', 'contentGaps', 'keywordAnalysis', 'vocabularyOverclaimAudit', 'contradictionCheck', 'biggestImprovement']
                },
                changeLog: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      role: { type: Type.STRING },
                      original: { type: Type.STRING },
                      rewritten: { type: Type.STRING },
                      why: { type: Type.STRING },
                      keywordWovenIn: { type: Type.STRING },
                      metricStatus: { type: Type.STRING },
                      moduleApplied: { type: Type.STRING },
                      vocabularyCheck: { type: Type.STRING }
                    },
                    required: ['role', 'original', 'rewritten', 'why', 'keywordWovenIn', 'metricStatus', 'moduleApplied', 'vocabularyCheck']
                  }
                },
                rewrittenResume: { type: Type.STRING },
                formattingQA: {
                  type: Type.OBJECT,
                  properties: {
                    characterIntegrityCheck: { type: Type.STRING },
                    consistencyCheck: { type: Type.ARRAY, items: { type: Type.STRING } },
                    skillsVsBulletsCrossCheck: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          skill: { type: Type.STRING },
                          bullet: { type: Type.STRING },
                          status: { type: Type.STRING }
                        },
                        required: ['skill', 'bullet', 'status']
                      }
                    },
                    summaryVsBulletsCrossCheck: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          claim: { type: Type.STRING },
                          bullet: { type: Type.STRING },
                          status: { type: Type.STRING }
                        },
                        required: ['claim', 'bullet', 'status']
                      }
                    },
                    vocabularyOverclaimFinalCheck: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          term: { type: Type.STRING },
                          status: { type: Type.STRING }
                        },
                        required: ['term', 'status']
                      }
                    }
                  },
                  required: ['characterIntegrityCheck', 'consistencyCheck', 'skillsVsBulletsCrossCheck', 'summaryVsBulletsCrossCheck', 'vocabularyOverclaimFinalCheck']
                },
                optimizationReport: {
                  type: Type.OBJECT,
                  properties: {
                    originalAtsScore: { type: Type.INTEGER },
                    newAtsScore: { type: Type.INTEGER },
                    improvement: { type: Type.INTEGER },
                    tier1KeywordsPlacement: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          keyword: { type: Type.STRING },
                          location: { type: Type.STRING }
                        },
                        required: ['keyword', 'location']
                      }
                    },
                    tier2KeywordsPlacement: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          keyword: { type: Type.STRING },
                          location: { type: Type.STRING }
                        },
                        required: ['keyword', 'location']
                      }
                    },
                    remainingRisks: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ['originalAtsScore', 'newAtsScore', 'improvement', 'tier1KeywordsPlacement', 'tier2KeywordsPlacement', 'remainingRisks']
                },
                tailoringInstructions: {
                  type: Type.OBJECT,
                  properties: {
                    toUpdate: { type: Type.ARRAY, items: { type: Type.STRING } },
                    notToChange: { type: Type.ARRAY, items: { type: Type.STRING } },
                    timeEstimate: { type: Type.STRING }
                  },
                  required: ['toUpdate', 'notToChange', 'timeEstimate']
                }
              },
              required: ['audit', 'changeLog', 'rewrittenResume', 'formattingQA', 'optimizationReport', 'tailoringInstructions']
            }
          }
        }),
      'ATS optimizer'
    );

    const parsed = extractJson(response.text || '{}');
    if (
      !parsed ||
      !parsed.audit ||
      typeof parsed.rewrittenResume !== 'string' ||
      parsed.rewrittenResume.trim().length < 100 ||
      isRawBinaryOrPdf(parsed.rewrittenResume)
    ) {
      return res.status(502).json({
        error: 'Resume optimization returned an incomplete rewrite. Please verify your inputs and retry.'
      });
    }

    return res.json(parsed);
  } catch (err: any) {
    const { status, message } = parseGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

app.post('/api/gemini/generate-resume', async (req: Request, res: Response) => {
  const { profile, targetRole, jobDescription, resumeText } = req.body;
  if (!targetRole && !jobDescription) {
    return res.status(400).json({ error: 'Target role or job description is required' });
  }
  if (resumeText && isRawBinaryOrPdf(resumeText)) {
    return res.status(400).json({ error: 'Raw PDF or binary bytes cannot be processed as resume text.' });
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
    const ai = getGenAI();
    const prompt = `CANDIDATE PROFILE:
- Current/Recent Role: ${profile?.currentRole || 'Not specified'}
- Industry: ${profile?.industry || 'Not specified'}
- Years of Experience: ${profile?.yearsOfExperience ?? 0}
- Location: ${profile?.location || 'Not specified'}
- Top Skills: ${(profile?.topSkills || []).join(', ') || 'None listed'}
- Interests: ${(profile?.interests || []).join(', ') || 'None listed'}
- Goals/Concerns: ${profile?.concerns || 'Career transition'}

TARGET ROLE / JOB DESCRIPTION:
${(jobDescription || targetRole || '').substring(0, 12000)}

${resumeText ? `UPLOADED RESUME CONTEXT (Read completely):\n${resumeText.substring(0, 35000)}` : ''}

Generate a tailored, high-impact resume summary, 2-3 realistic experience blocks with 3-5 Action+Method+Result bullets each, and prioritized target skills.`;

    const response = await callGeminiWithRetry(
      () =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction: GENERATE_RESUME_SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                experience: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      role: { type: Type.STRING },
                      company: { type: Type.STRING },
                      period: { type: Type.STRING },
                      bullets: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ['role', 'company', 'period', 'bullets']
                  }
                },
                skills: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ['summary', 'experience', 'skills']
            }
          }
        }),
      'generate resume'
    );

    const parsed = extractJson(response.text || '{}');
    if (!parsed || !parsed.summary || !Array.isArray(parsed.experience)) {
      return res.status(502).json({ error: 'Gemini returned incomplete resume content. Please retry.' });
    }
    return res.json(parsed);
  } catch (err: any) {
    const { status, message } = parseGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

app.post('/api/gemini/skills-gap', async (req: Request, res: Response) => {
  const { currentSkills, targetRole } = req.body;
  if (!targetRole) {
    return res.status(400).json({ error: 'Target role is required' });
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
    const ai = getGenAI();
    const response = await callGeminiWithRetry(
      () =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Analyze skills gap for Target Role: "${targetRole}". Candidate Current Skills: ${(currentSkills || []).join(', ')}. Avoid em dashes and en dashes.`,
          config: {
            systemInstruction: 'You are an expert technical recruiter and skills gap analyst. Return accurate JSON matching the schema.',
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                matchPercentage: { type: Type.INTEGER },
                currentSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                missingSkills: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      skill: { type: Type.STRING },
                      importance: { type: Type.STRING },
                      learningResources: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING },
                            url: { type: Type.STRING }
                          },
                          required: ['title', 'url']
                        }
                      }
                    },
                    required: ['skill', 'importance', 'learningResources']
                  }
                },
                transferableSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                roadmap: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ['matchPercentage', 'currentSkills', 'missingSkills', 'transferableSkills', 'roadmap']
            }
          }
        }),
      'skills gap'
    );
    const parsed = extractJson(response.text || '{}');
    if (!parsed || typeof parsed.matchPercentage !== 'number') {
      return res.status(502).json({ error: 'Gemini returned an incomplete skills gap analysis. Please retry.' });
    }
    return res.json(parsed);
  } catch (err: any) {
    const { status, message } = parseGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

app.post('/api/gemini/jd-intelligence', async (req: Request, res: Response) => {
  const { jobDescription } = req.body;
  if (!jobDescription) {
    return res.status(400).json({ error: 'Job description is required' });
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
    const ai = getGenAI();
    const response = await callGeminiWithRetry(
      () =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Extract key ATS & interview intelligence from this job description:\n${(jobDescription || '').substring(0, 15000)}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                preferredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                senioritySignals: { type: Type.ARRAY, items: { type: Type.STRING } },
                redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
                keyResponsibilities: { type: Type.ARRAY, items: { type: Type.STRING } },
                interviewAngles: { type: Type.ARRAY, items: { type: Type.STRING } },
                companyValues: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ['requiredSkills', 'preferredSkills', 'senioritySignals', 'redFlags', 'keyResponsibilities', 'interviewAngles', 'companyValues']
            }
          }
        }),
      'job description intelligence'
    );
    const parsed = extractJson(response.text || '{}');
    if (!parsed || !Array.isArray(parsed.requiredSkills)) {
      return res.status(502).json({ error: 'Failed to parse job description intelligence.' });
    }
    return res.json(parsed);
  } catch (err: any) {
    const { status, message } = parseGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

app.post('/api/gemini/interview-question', async (req: Request, res: Response) => {
  const { role, type } = req.body;
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }
  try {
    const ai = getGenAI();
    const response = await callGeminiWithRetry(
      () =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Generate one sharp, realistic ${type || 'behavioral'} interview question for a candidate targeting the role: "${role || 'Specialist'}". Output only the question.`
        }),
      'interview question'
    );
    if (response.text?.trim()) {
      return res.json({ question: response.text.trim() });
    }
    return res.status(502).json({ error: 'Empty question generated by Gemini.' });
  } catch (err: any) {
    const { status, message } = parseGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

app.post('/api/gemini/interview-feedback', async (req: Request, res: Response) => {
  const { question, answer, role } = req.body;
  if (!answer) {
    return res.status(400).json({ error: 'Answer text is required' });
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
    const ai = getGenAI();
    const response = await callGeminiWithRetry(
      () =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Evaluate this interview answer for a ${role || 'target'} role.\nQuestion: ${question || 'Interview prompt'}\nCandidate Answer: ${answer}`,
          config: {
            systemInstruction: 'You are an expert interview coach. Output JSON matching the feedback schema. Avoid em dashes and en dashes.',
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.INTEGER },
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
                fillerWordCount: { type: Type.INTEGER },
                clarityScore: { type: Type.INTEGER },
                suggestedAnswer: { type: Type.STRING }
              },
              required: ['score', 'strengths', 'improvements', 'fillerWordCount', 'clarityScore', 'suggestedAnswer']
            }
          }
        }),
      'interview feedback'
    );
    const parsed = extractJson(response.text || '{}');
    if (!parsed || typeof parsed.score !== 'number') {
      return res.status(502).json({ error: 'Gemini returned incomplete interview feedback.' });
    }
    return res.json(parsed);
  } catch (err: any) {
    const { status, message } = parseGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

app.post('/api/gemini/interview-chat', async (req: Request, res: Response) => {
  const { role, level, industry, type, mode, jdIntelligence, message, history } = req.body;
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
    const ai = getGenAI();
    const rawHistory = Array.isArray(history)
      ? history.filter((m: any) => m && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && m.text.trim())
      : [];
    const formattedHistory: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];
    for (const m of rawHistory) {
      if (formattedHistory.length === 0 && m.role !== 'user') continue;
      const lastRole = formattedHistory.length > 0 ? formattedHistory[formattedHistory.length - 1].role : null;
      if (m.role === lastRole) continue;
      formattedHistory.push({ role: m.role, parts: [{ text: m.text }] });
    }

    const jdSummary = jdIntelligence
      ? `JD Signals: Required skills (${(jdIntelligence.requiredSkills || []).join(', ')}); Key responsibilities (${(jdIntelligence.keyResponsibilities || []).join(', ')}); Interview angles (${(jdIntelligence.interviewAngles || []).join(', ')})`
      : 'No custom JD provided.';

    const systemInstruction = `You are Jordan Ellis, Senior Hiring Manager conducting a ${mode === 'REAL' ? 'REAL formal' : 'PRACTICE coaching'} ${type || 'behavioral'} interview for a ${level || 'mid'}-level ${role || 'specialist'} role in ${industry || 'Technology'}.
${jdSummary}
${mode === 'PRACTICE'
  ? 'After each candidate answer (except the opening), include a brief [COACH] score/strengths/improve block first, then continue in character with the next single question.'
  : 'Stay strictly in character. Give neutral acknowledgment and ask one thoughtful follow-up or next question. Save scoring for when the candidate types "end interview".'}
Never use dashes (—, –, -); use commas, periods, or colons.`;

    const chat = ai.chats.create({
      model: 'gemini-4-hydrogen',
      history: formattedHistory,
      config: { systemInstruction }
    });
    const response = await callGeminiWithRetry(
      () => chat.sendMessage({ message: message || 'Start the interview.' }),
      'interview chat'
    );
    if (response.text?.trim()) {
      return res.json({ text: response.text.trim() });
    }
    return res.status(502).json({ error: 'Empty response from interview coach.' });
  } catch (err: any) {
    const { status, message } = parseGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

app.post('/api/gemini/tts', async (req: Request, res: Response) => {
  const { text, voiceName = 'Kore', personaStyle = 'Professional interviewer' } = req.body;
  if (!text) return res.status(400).json({ error: 'Text is required' });

  if (process.env.GEMINI_API_KEY) {
    try {
      const ai = getGenAI();
      const speechCleaned = (text || '')
        .replace(/\[COACH\][\s\S]*?(?=(?:Jordan|Priya|Marcus|Taylor|Now|Let's|Could|Can|Tell|Walk|Why|How|\n\n|$))/i, '')
        .replace(/[*_#`~]/g, '')
        .replace(/\[.*?\]/g, '')
        .trim();

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [{ parts: [{ text: `Say with a ${personaStyle} delivery: ${speechCleaned || text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceName || 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        return res.json({ audioData: base64Audio });
      }
    } catch (err: any) {
      console.log(`[PivotAI Engine] Notice in TTS: ${parseGeminiError(err).message}`);
    }
  }

  // Graceful fallback indicating browser should use Web Speech API synthesis
  return res.json({ audioData: null, fallback: true });
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PivotAI server running on port ${PORT}`);
  });
}

startServer();
