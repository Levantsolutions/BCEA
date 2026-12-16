import { HeroCarousel } from "@/components/home/HeroCarousel";
import { PartnerMarquee } from "@/components/home/PartnerMarquee";
import { HomepageSearchStrip } from "@/components/search/PublicSearchBar";
import { AcademicPathwayExplorer } from "@/components/home/AcademicPathwayExplorer";
import { DailyFamilyCompanion } from "@/components/home/DailyFamilyCompanion";
import { CampusCalendarStudio } from "@/components/home/CampusCalendarStudio";
import { HomeNewsroomBento } from "@/components/home/HomeNewsroomBento";
import { CommunityPartnersHall } from "@/components/home/CommunityPartnersHall";
import { CleanArcadePreview } from "@/components/home/CleanArcadePreview";

/**
 * Flagship 2027 Frontpage (`/` -> `web/out/index.html`)
 * Strict sequential serialized flow (`01` -> `06`), zero redundant sections,
 * distinct architectural language per section, and uniform card discipline.
 */
export default function HomePage() {
  return (
    <>
      {/* Executive Entry: 12-Col Hero + Resizable Community Partners & Accreditations Marquee + Public Search */}
      <HeroCarousel />
      <PartnerMarquee />
      <HomepageSearchStrip />

      {/* 01 · Academic Pathway & Programs (Unified 6-Stage Explorer + 4 Academic Pillars) */}
      <AcademicPathwayExplorer />

      {/* 02 · Daily Family Companion (Asymmetric Tabbed Study Desk + Surrey Prayer Times) */}
      <DailyFamilyCompanion />

      {/* 03 · Campus Calendar & School Events (Interactive Monthly Calendar + Date-Tear Timeline) */}
      <CampusCalendarStudio />

      {/* 04 · Academy Newsroom & Weekly Newsletter (School Gazette + Native Partner + Digest) */}
      <HomeNewsroomBento />

      {/* 05 · Community Partners & Ethical Support (Ethical Charter, Patronage Tiers & Sadaqah) */}
      <CommunityPartnersHall />

      {/* 06 · Student Learning Activities (Modest Ad-Free Enrichment & Study Packs) */}
      <CleanArcadePreview />
    </>
  );
}
