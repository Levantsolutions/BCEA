/**
 * Automatic migration helper that cleans legacy cached em-dash strings
 * and outdated copy stored in returning visitors' browser `localStorage`
 * without losing saved settings.
 */
const EM = String.fromCharCode(0x2014);
const ENTITY_PATTERN = "&" + "mdash;|&#8212;|&#x2014;";
const LEGACY_ENTITY_TEST_RE = new RegExp(ENTITY_PATTERN, "i");
const LEGACY_ENTITY_REPLACE_RE = new RegExp(ENTITY_PATTERN, "gi");

const LEGACY_STRING_UPGRADES: Array<[string, string]> = [
  [
    `High School Credit ${EM} built for Surrey families.`,
    "High School Credit for Surrey Families.",
  ],
  [
    `وساعات الثانوية المعتمدة ${EM} لأسر سري منذ ١٩٧٦.`,
    "وساعات الثانوية المعتمدة لأسر سري منذ ١٩٧٦.",
  ],
  [
    `School Credit ${EM} part of the family since 1976.`,
    "School Credit, serving families since 1976.",
  ],
  [
    `وساعات الثانوية المعتمدة ${EM} منذ ١٩٧٦.`,
    "وساعات الثانوية المعتمدة، نخدم الأسر منذ ١٩٧٦.",
  ],
  ["Ethical Surrey Patronage & Sadaqah Jariyah Endowment", "Community Sponsors & School Support"],
  ["Sadaqah Jariyah Endowment", "Support Our School"],
  ["Student Tuition Bursary Fund (Takaful)", "Tuition Fund Program"],
  ["Grades 11–12 (BC Ministry Credit)", "Grade 11 Arabic (BC Ministry Credit)"],
  ["Grades 11-12 (BC Ministry Credit)", "Grade 11 Arabic (BC Ministry Credit)"],
  ["Grades 11–12 BC Ministry Credit", "Grade 11 Arabic BC Ministry Credit"],
  ["Grades 11-12 BC Ministry Credit", "Grade 11 Arabic BC Ministry Credit"],
  ["accredited K–12 Arabic, BC High School Credit", "structured K–12 Arabic, Grade 11 Arabic BC Ministry Credit"],
  ["accredited K–12", "structured K–12"],
  ["accredited K-12", "structured K–12"],
  ["Accredited K–12", "Structured K–12"],
  ["Accredited K-12", "Structured K–12"],
  ["Weekly Surrey Family Bulletin", "School Newsletter"],
  ["Surrey Family Bulletin", "School Newsletter"],
  ["Weekly Newsletter", "School Newsletter"],
  ["weekly newsletter", "school newsletter"],
  ["Endowment", "School Support"],
  ["endowment", "school support"],
  ["Takaful", "Tuition Fund"],
  ["takaful", "tuition fund"],
  ["الصفوف ١١–١٢ (الساعات المعتمدة)", "الصف الحادي عشر (معادلة وزارة التعليم في BC)"],
  ["النشرة الأسبوعية لأسر سري", "النشرة المدرسية"],
  ["النشرة البريدية لأسر سري", "النشرة المدرسية"],
  ["النشرة الأسبوعية", "النشرة المدرسية"],
  ["صندوق الصدقة الجارية", "دعم الأكاديمية"],
  ["التكافل", "برنامج دعم الرسوم"],
];

export function containsLegacyEmDash(raw: string | null | undefined): boolean {
  if (!raw) return false;
  return raw.includes(EM) || LEGACY_ENTITY_TEST_RE.test(raw);
}

export function containsLegacyCopy(raw: string | null | undefined): boolean {
  if (!raw) return false;
  if (containsLegacyEmDash(raw)) return true;
  return LEGACY_STRING_UPGRADES.some(([from]) => raw.includes(from));
}

export function sanitizeEmDashString(input: string): string {
  if (!input) return input;
  if (input.startsWith("data:") || input.startsWith("http://") || input.startsWith("https://")) {
    return input;
  }
  let out = input;
  if (out.includes(EM) || LEGACY_ENTITY_TEST_RE.test(out)) {
    out = out.replace(LEGACY_ENTITY_REPLACE_RE, EM);
  }
  for (const [from, to] of LEGACY_STRING_UPGRADES) {
    if (out.includes(from)) out = out.split(from).join(to);
  }
  if (out.includes(EM)) {
    // Spaced em-dash before a lowercase clause reads naturally as a comma; before titles/labels as middle dot
    out = out.replace(new RegExp(` ${EM} (?=[a-z])`, "g"), ", ");
    out = out.split(` ${EM} `).join(" · ");
    out = out.split(EM).join(", ");
  }
  return out;
}

export function sanitizeEmDashesDeep<T>(value: T): T {
  if (typeof value === "string") {
    return sanitizeEmDashString(value) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeEmDashesDeep(item)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = sanitizeEmDashesDeep(v);
    }
    return out as T;
  }
  return value;
}
