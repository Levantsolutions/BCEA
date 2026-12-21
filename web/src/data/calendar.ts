import type { CalendarEvent } from "@/lib/schemas";
import type { BilingualText } from "@/lib/i18n/locale";

/**
 * Academic Year Calendar (2026–2027 projected from legacy 2025–2026 cadence).
 * Dates are clearly labelled "confirm with office" in the UI until finalized.
 */
export const CALENDAR_EVENTS: CalendarEvent[] = [
  {
    event_id: "evt-2026-open",
    title: { en: "First Day of School (2026–27 Term)", ar: "أول يوم دراسي (عام ٢٠٢٦–٢٠٢٧)" },
    description: {
      en: "Welcome back orientation, classroom assignments and parent coffee morning at Invergarry Adult Education Centre.",
      ar: "يوم الترحيب وتوزيع الفصول ولقاء الصباح لأولياء الأمور في مركز إنفرغاري.",
    },
    category: "term_date",
    start_datetime: "2026-09-20T11:00:00-07:00",
    end_datetime: "2026-09-20T15:00:00-07:00",
    location: "Invergarry Adult Education Centre, 12772 88 Ave, Surrey, BC",
  },
  {
    event_id: "evt-2026-pt1",
    title: { en: "Autumn Parent–Teacher Check-In", ar: "لقاء أولياء الأمور والمعلمين (الخريف)" },
    description: {
      en: "Meet your child's Arabic and Islamic Studies educators to review placement, progress and home reading tips.",
      ar: "لقاء مع معلمي العربية والدراسات الإسلامية لمراجعة المستوى والتقدم الدراسي.",
    },
    category: "parent_meeting",
    start_datetime: "2026-10-25T13:00:00-07:00",
    end_datetime: "2026-10-25T15:00:00-07:00",
    location: "Invergarry Adult Education Centre, Surrey, BC",
  },
  {
    event_id: "evt-2026-bc-mock",
    title: { en: "BC Credit Arabic Diagnostic Mock Exam", ar: "الاختبار التجريبي الأول لساعات الثانوية المعتمدة" },
    description: {
      en: "Mid-term reading, writing and listening readiness check for students preparing for the Grade 11 Arabic equivalency exam.",
      ar: "تقييم نصفي في القراءة والكتابة والاستماع للطلاب المستعدين لامتحان معادلة الصف الحادي عشر في BC.",
    },
    category: "bc_credit_exam",
    start_datetime: "2026-11-29T11:00:00-08:00",
    end_datetime: "2026-11-29T14:00:00-08:00",
    location: "Invergarry Adult Education Centre, Surrey, BC",
  },
  {
    event_id: "evt-2026-winter",
    title: { en: "Winter Break Begins (No Classes)", ar: "بداية عطلة الشتاء (لا توجد حصص)" },
    description: {
      en: "Classes pause for the winter holiday season. Wishing all Surrey families warmth and rest.",
      ar: "تتوقف الحصص بمناسبة عطلة الشتاء. نتمنى لجميع أسر سري إجازة سعيدة.",
    },
    category: "holiday",
    start_datetime: "2026-12-27T00:00:00-08:00",
    end_datetime: "2027-01-03T23:59:00-08:00",
    location: "No on-campus classes",
  },
  {
    event_id: "evt-2027-return",
    title: { en: "Winter Term Classes Resume", ar: "استئناف الدراسة للفصل الشتوي" },
    description: {
      en: "First Sunday back after Winter Break. Regular hours: 11:00 am – 3:00 pm.",
      ar: "أول يوم أحد بعد عطلة الشتاء بالمواعيد المعتادة: ١١:٠٠ صباحاً – ٣:٠٠ عصراً.",
    },
    category: "term_date",
    start_datetime: "2027-01-10T11:00:00-08:00",
    end_datetime: "2027-01-10T15:00:00-08:00",
    location: "Invergarry Adult Education Centre, Surrey, BC",
  },
  {
    event_id: "evt-2027-quran",
    title: { en: "Annual Quran & Islamic Character Competition", ar: "مسابقة القرآن الكريم والشخصية الإسلامية السنوية" },
    description: {
      en: "KG–Grade 12 friendly competition celebrating memorization, Tajweed eloquence and character presentations.",
      ar: "مسابقة ودية من الروضة حتى الصف ١٢ احتفاءً بالحفظ والتجويد وعروض القيم الإسلامية.",
    },
    category: "community_event",
    start_datetime: "2027-02-28T11:00:00-08:00",
    end_datetime: "2027-02-28T15:00:00-08:00",
    location: "Invergarry Adult Education Centre, Surrey, BC",
  },
  {
    event_id: "evt-2027-eid-spring",
    title: { en: "Eid al-Fitr & Spring Break", ar: "عطلة عيد الفطر والربيع" },
    description: {
      en: "Estimated break coinciding with Eid al-Fitr and Surrey Schools Spring Break. Exact moon-sighting date confirmed in advance.",
      ar: "عطلة متزامنة مع عيد الفطر وإجازة الربيع في مدارس سري. يُؤكد الموعد النهائي وفق رؤية الهلال.",
    },
    category: "holiday",
    start_datetime: "2027-03-14T00:00:00-07:00",
    end_datetime: "2027-03-28T23:59:00-07:00",
    location: "No on-campus classes",
  },
  {
    event_id: "evt-2027-bc-final",
    title: { en: "BC High School Credit Final Assessment", ar: "الامتحان النهائي لساعات الثانوية المعتمدة" },
    description: {
      en: "Accredited Grade 11 equivalent written and oral examination for eligible high school credit students.",
      ar: "الاختبار الكتابي والشفهي المعتمد المعادل للصف الحادي عشر لطلاب مسار الساعات المعتمدة.",
    },
    category: "bc_credit_exam",
    start_datetime: "2027-05-16T11:00:00-07:00",
    end_datetime: "2027-05-16T14:30:00-07:00",
    location: "Invergarry Adult Education Centre, Surrey, BC",
  },
  {
    event_id: "evt-2027-grad",
    title: { en: "Last Day of School & Year-End Showcase", ar: "آخر يوم دراسي وحفل ختام العام" },
    description: {
      en: "Graduation certificates, Quran Competition prizes, student presentations and family celebration.",
      ar: "تسليم الشهادات وجوائز مسابقة القرآن وعروض الطلاب والاحتفال العائلي الختامي.",
    },
    category: "community_event",
    start_datetime: "2027-05-30T11:00:00-07:00",
    end_datetime: "2027-05-30T15:00:00-07:00",
    location: "Invergarry Adult Education Centre, Surrey, BC",
  },
];

export const CALENDAR_CATEGORY_LABELS: Record<CalendarEvent["category"] | "all", BilingualText> = {
  all: { en: "All Dates", ar: "جميع المواعيد" },
  term_date: { en: "Term Dates", ar: "مواعيد الفصول" },
  bc_credit_exam: { en: "BC Credit Exams", ar: "امتحانات الساعات المعتمدة" },
  holiday: { en: "Holidays", ar: "العطلات" },
  parent_meeting: { en: "Parent–Teacher Nights", ar: "لقاءات أولياء الأمور" },
  community_event: { en: "Community Events", ar: "فعاليات مجتمعية" },
};

function toIcsStamp(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function escapeIcs(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

export function googleCalendarUrl(event: CalendarEvent): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title.en,
    details: event.description.en,
    location: event.location,
    dates: `${toIcsStamp(event.start_datetime)}/${toIcsStamp(event.end_datetime)}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcs(events: CalendarEvent[]): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BC Egyptian Academy//Academic Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:BC Egyptian Academy",
    "X-WR-TIMEZONE:America/Vancouver",
  ];
  for (const e of events) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.event_id}@bcegyptianacademy.org`,
      `DTSTAMP:${toIcsStamp(new Date().toISOString())}`,
      `DTSTART:${toIcsStamp(e.start_datetime)}`,
      `DTEND:${toIcsStamp(e.end_datetime)}`,
      `SUMMARY:${escapeIcs(e.title.en)}`,
      `DESCRIPTION:${escapeIcs(e.description.en)}`,
      `LOCATION:${escapeIcs(e.location)}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
