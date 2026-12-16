import { siteConfig } from "@/config/siteConfig";

const abs = (p: string) => (p.startsWith("http") ? p : `${siteConfig.url}${p}`);

export function organizationJsonLd() {
  const c = siteConfig.campus;
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "@id": `${siteConfig.url}/#organization`,
    name: siteConfig.name.en,
    alternateName: [siteConfig.name.ar, "BC Egyptian Academy", "Egyptian Academy Surrey"],
    url: siteConfig.url,
    logo: abs("/assets/bcea/logos/bcea-crest.png"),
    image: abs("/assets/bcea/events/community-food-drive.jpg"),
    foundingDate: String(siteConfig.foundedYear),
    email: siteConfig.tokens.CONTACT_EMAIL.value ?? undefined,
    telephone: siteConfig.tokens.ACADEMY_PHONE.value ?? undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: c.streetAddress,
      addressLocality: c.locality,
      addressRegion: c.region,
      postalCode: c.postalCode,
      addressCountry: c.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: c.geo.lat, longitude: c.geo.lng },
    areaServed: ["Surrey", "Delta", "Langley", "Burnaby", "New Westminster", "Coquitlam", "Richmond", "Vancouver", "Greater Vancouver", "British Columbia"].map(
      (name) => ({ "@type": "Place", name }),
    ),
    knowsLanguage: ["en", "ar"],
    sameAs: [siteConfig.social.facebook, siteConfig.social.instagram, siteConfig.social.youtube].filter(Boolean),
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "11:00", closes: "15:00" }],
  };
}

export function courseJsonLd(course: { name: string; description: string; path: string; educationalLevel?: string; credential?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.name,
    description: course.description,
    url: abs(course.path),
    inLanguage: ["ar", "en"],
    educationalLevel: course.educationalLevel,
    educationalCredentialAwarded: course.credential,
    provider: { "@id": `${siteConfig.url}/#organization` },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "onsite",
      location: { "@type": "Place", name: siteConfig.campus.name.en, address: siteConfig.campus.full },
      courseSchedule: { "@type": "Schedule", byDay: "https://schema.org/Sunday", startTime: "11:00", endTime: "15:00", repeatFrequency: "P1W" },
    },
  };
}

export function newsArticleJsonLd(a: { title: string; description: string; slug: string; image: string; published: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: a.title,
    description: a.description,
    image: [abs(a.image)],
    datePublished: a.published,
    dateModified: a.published,
    mainEntityOfPage: abs(`/news/${a.slug}`),
    author: { "@type": "Organization", name: siteConfig.name.en, url: siteConfig.url },
    publisher: { "@id": `${siteConfig.url}/#organization` },
  };
}

export function eventJsonLd(e: { name: string; description: string; start: string; end: string; location?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.name,
    description: e.description,
    startDate: e.start,
    endDate: e.end,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: e.location ?? siteConfig.campus.name.en, address: siteConfig.campus.full },
    organizer: { "@id": `${siteConfig.url}/#organization` },
  };
}

export function jobPostingJsonLd(j: { title: string; description: string; datePosted: string; employmentType: string; validThrough?: string }) {
  const c = siteConfig.campus;
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: j.title,
    description: j.description,
    datePosted: j.datePosted,
    validThrough: j.validThrough,
    employmentType: j.employmentType,
    hiringOrganization: { "@type": "Organization", name: siteConfig.name.en, sameAs: siteConfig.url },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", streetAddress: c.streetAddress, addressLocality: c.locality, addressRegion: c.region, postalCode: c.postalCode, addressCountry: c.country },
    },
    directApply: true,
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}
