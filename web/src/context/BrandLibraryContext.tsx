"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  BrandLibraryConfig,
  BrandMediaAsset,
  FooterCreditConfig,
  IntegrationsConfig,
  MarqueeDisplayConfig,
  SeoMetaConfig,
  SiteFooterConfig,
  SiteHeaderConfig,
} from "@/types/bcea";
import { DEFAULT_BRAND_LIBRARY } from "@/data/seedEnterprise";
import { recordAuditEvent } from "@/lib/globalAuditLog";
import { containsLegacyCopy, sanitizeEmDashesDeep } from "@/lib/sanitizeCopy";

const STORAGE_KEY = "bcea_brand_library_v5";
const LEGACY_STORAGE_KEY = "bcea_brand_library_v4";

type BrandLibraryContextValue = {
  brand: BrandLibraryConfig;
  applyBrand: (next: BrandLibraryConfig, auditNote?: string) => void;
  resetBrand: () => void;
  updateMarqueeConfig: (patch: Partial<MarqueeDisplayConfig>) => void;
  updateHeaderFooter: (
    headerConfig: SiteHeaderConfig,
    footerConfig: SiteFooterConfig,
    footerCredit: FooterCreditConfig,
    auditNote?: string,
  ) => void;
  updateFooterCredit: (next: FooterCreditConfig) => void;
  updateSeoMeta: (next: SeoMetaConfig) => void;
  updateIntegrations: (next: IntegrationsConfig, auditSummary?: string) => void;
  addMediaAsset: (asset: Omit<BrandMediaAsset, "id" | "added_at">) => BrandMediaAsset;
  updateMediaAsset: (id: string, patch: Partial<Omit<BrandMediaAsset, "id" | "added_at">>) => void;
  deleteMediaAsset: (id: string) => void;
  updateSiteToken: (key: keyof BrandLibraryConfig["siteTokens"], value: string) => void;
};

const BrandLibraryContext = createContext<BrandLibraryContextValue | null>(null);

function syncCssVariables(config: BrandLibraryConfig) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.setProperty("--brand-primary", config.colors.primary);
  root.style.setProperty("--brand-secondary", config.colors.secondary);
  root.style.setProperty("--brand-leaf", config.colors.leaf);
  root.style.setProperty("--brand-accent", config.colors.accent);
  root.style.setProperty("--brand-emerald", config.colors.emerald);
  root.style.setProperty("--brand-canvas", config.colors.canvas);
  root.style.setProperty("--brand-surface", config.colors.surface);
  root.style.setProperty("--brand-sandstone", config.colors.sandstone);
  root.style.setProperty("--brand-ink", config.colors.ink);

  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (icon && config.logos.favicon) {
    icon.href = config.logos.favicon;
  }
}

export function BrandLibraryProvider({ children }: { children: ReactNode }) {
  const [brand, setBrand] = useState<BrandLibraryConfig>(DEFAULT_BRAND_LIBRARY);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacyRaw !== null) {
          localStorage.removeItem(LEGACY_STORAGE_KEY);
        }
        const raw = localStorage.getItem(STORAGE_KEY);
        const sourceRaw = raw ?? legacyRaw;
        if (sourceRaw) {
          const parsed = JSON.parse(sourceRaw) as Partial<BrandLibraryConfig>;
          const isLegacyMigration = !raw && Boolean(legacyRaw);
          const merged: BrandLibraryConfig = {
            logos: { ...DEFAULT_BRAND_LIBRARY.logos, ...parsed.logos },
            colors: { ...DEFAULT_BRAND_LIBRARY.colors, ...parsed.colors },
            marquee: { ...DEFAULT_BRAND_LIBRARY.marquee, ...parsed.marquee },
            headerConfig: isLegacyMigration
              ? DEFAULT_BRAND_LIBRARY.headerConfig
              : {
                  ...DEFAULT_BRAND_LIBRARY.headerConfig,
                  ...parsed.headerConfig,
                  navItems:
                    parsed.headerConfig?.navItems && parsed.headerConfig.navItems.length > 0
                      ? parsed.headerConfig.navItems
                      : DEFAULT_BRAND_LIBRARY.headerConfig.navItems,
                },
            footerConfig: isLegacyMigration
              ? DEFAULT_BRAND_LIBRARY.footerConfig
              : {
                  ...DEFAULT_BRAND_LIBRARY.footerConfig,
                  ...parsed.footerConfig,
                  columns:
                    parsed.footerConfig?.columns && parsed.footerConfig.columns.length > 0
                      ? parsed.footerConfig.columns
                      : DEFAULT_BRAND_LIBRARY.footerConfig.columns,
                },
            footerCredit: { ...DEFAULT_BRAND_LIBRARY.footerCredit, ...parsed.footerCredit },
            seoMeta: isLegacyMigration
              ? DEFAULT_BRAND_LIBRARY.seoMeta
              : {
                  ...DEFAULT_BRAND_LIBRARY.seoMeta,
                  ...parsed.seoMeta,
                  pageOverrides: {
                    ...DEFAULT_BRAND_LIBRARY.seoMeta.pageOverrides,
                    ...parsed.seoMeta?.pageOverrides,
                  },
                  schemaOrg: {
                    ...DEFAULT_BRAND_LIBRARY.seoMeta.schemaOrg,
                    ...parsed.seoMeta?.schemaOrg,
                  },
                },
            integrations: {
              ...DEFAULT_BRAND_LIBRARY.integrations,
              ...parsed.integrations,
              showPublicAiAssistant: isLegacyMigration
                ? false
                : typeof parsed.integrations?.showPublicAiAssistant === "boolean"
                  ? parsed.integrations.showPublicAiAssistant
                  : DEFAULT_BRAND_LIBRARY.integrations.showPublicAiAssistant,
              useLiveLlmForAssistant:
                typeof parsed.integrations?.useLiveLlmForAssistant === "boolean"
                  ? parsed.integrations.useLiveLlmForAssistant
                  : DEFAULT_BRAND_LIBRARY.integrations.useLiveLlmForAssistant,
              assistantSystemInstructions:
                parsed.integrations?.assistantSystemInstructions ||
                DEFAULT_BRAND_LIBRARY.integrations.assistantSystemInstructions,
              ai: {
                anthropic: { ...DEFAULT_BRAND_LIBRARY.integrations.ai.anthropic, ...parsed.integrations?.ai?.anthropic },
                openai: { ...DEFAULT_BRAND_LIBRARY.integrations.ai.openai, ...parsed.integrations?.ai?.openai },
                gemini: { ...DEFAULT_BRAND_LIBRARY.integrations.ai.gemini, ...parsed.integrations?.ai?.gemini },
                custom: { ...DEFAULT_BRAND_LIBRARY.integrations.ai.custom, ...parsed.integrations?.ai?.custom },
              },
              email: {
                resend: { ...DEFAULT_BRAND_LIBRARY.integrations.email.resend, ...parsed.integrations?.email?.resend },
                emailjs: {
                  ...DEFAULT_BRAND_LIBRARY.integrations.email.emailjs,
                  ...parsed.integrations?.email?.emailjs,
                  templates: {
                    ...DEFAULT_BRAND_LIBRARY.integrations.email.emailjs.templates,
                    ...parsed.integrations?.email?.emailjs?.templates,
                  },
                },
              },
              externalApis: {
                ...DEFAULT_BRAND_LIBRARY.integrations.externalApis,
                ...parsed.integrations?.externalApis,
              },
              workflows:
                !isLegacyMigration && parsed.integrations?.workflows && parsed.integrations.workflows.length > 0
                  ? parsed.integrations.workflows.filter((w) => w.id !== "wf-aladhan-prayer")
                  : DEFAULT_BRAND_LIBRARY.integrations.workflows,
              visualWorkflows:
                parsed.integrations?.visualWorkflows && parsed.integrations.visualWorkflows.length > 0
                  ? parsed.integrations.visualWorkflows
                  : DEFAULT_BRAND_LIBRARY.integrations.visualWorkflows,
            },
            typography: { ...DEFAULT_BRAND_LIBRARY.typography, ...parsed.typography },
            siteTokens: { ...DEFAULT_BRAND_LIBRARY.siteTokens, ...parsed.siteTokens },
            media_assets:
              parsed.media_assets && parsed.media_assets.length > 0
                ? parsed.media_assets
                : DEFAULT_BRAND_LIBRARY.media_assets,
          };
          const cleaned = sanitizeEmDashesDeep(merged);
          setBrand(cleaned);
          syncCssVariables(cleaned);
          if (isLegacyMigration || containsLegacyCopy(sourceRaw)) {
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
            } catch {
              /* ignore */
            }
          }
        } else {
          syncCssVariables(DEFAULT_BRAND_LIBRARY);
        }
      } catch {
        syncCssVariables(DEFAULT_BRAND_LIBRARY);
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const persist = useCallback((next: BrandLibraryConfig) => {
    setBrand(next);
    syncCssVariables(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, []);

  const applyBrand = useCallback(
    (next: BrandLibraryConfig, auditNote?: string) => {
      persist(next);
      recordAuditEvent({
        module: "brand",
        action: "colors_updated",
        summary: auditNote || "Updated Brand Library colors, logos, or institutional tokens",
        after: { primary: next.colors.primary, secondary: next.colors.secondary, accent: next.colors.accent },
      });
    },
    [persist],
  );

  const resetBrand = useCallback(() => {
    setBrand(DEFAULT_BRAND_LIBRARY);
    syncCssVariables(DEFAULT_BRAND_LIBRARY);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      /* ignore */
    }
    recordAuditEvent({
      module: "brand",
      action: "colors_updated",
      summary: "Restored Official BCEA 2027 Brand Kit defaults",
    });
  }, []);

  const updateMarqueeConfig = useCallback((patch: Partial<MarqueeDisplayConfig>) => {
    setBrand((prev) => {
      const next: BrandLibraryConfig = {
        ...prev,
        marquee: { ...prev.marquee, ...patch },
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      recordAuditEvent({
        module: "brand",
        action: "marquee_resized",
        summary: `Updated Partner Marquee (${next.marquee.heightPreset}, ${next.marquee.logoHeightPx}px logo, ${next.marquee.speedSeconds}s)`,
        before: { ...prev.marquee },
        after: { ...next.marquee },
      });
      return next;
    });
  }, []);

  const updateHeaderFooter = useCallback(
    (
      headerConfig: SiteHeaderConfig,
      footerConfig: SiteFooterConfig,
      footerCredit: FooterCreditConfig,
      auditNote?: string,
    ) => {
      setBrand((prev) => {
        const next: BrandLibraryConfig = {
          ...prev,
          headerConfig,
          footerConfig,
          footerCredit,
          siteTokens: {
            ...prev.siteTokens,
            CONTACT_EMAIL: footerConfig.contactEmail || prev.siteTokens.CONTACT_EMAIL,
            ACADEMY_PHONE: footerConfig.contactPhone || prev.siteTokens.ACADEMY_PHONE,
            NEXT_TERM_STATUS: headerConfig.termStatusEn || prev.siteTokens.NEXT_TERM_STATUS,
          },
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          /* ignore */
        }
        recordAuditEvent({
          module: "cms",
          action: "footer_credit_updated",
          summary:
            auditNote ||
            `Published Header & Footer updates (Contact: ${footerConfig.contactEmail}, Developer Credit: ${footerCredit.enabled ? footerCredit.agencyName : "hidden"})`,
          after: {
            campusBadge: headerConfig.campusBadgeEn,
            contactEmail: footerConfig.contactEmail,
            contactPhone: footerConfig.contactPhone,
            developerCredit: footerCredit.enabled ? footerCredit.agencyName : "hidden",
          },
        });
        return next;
      });
    },
    [],
  );

  const updateFooterCredit = useCallback((footerCredit: FooterCreditConfig) => {
    setBrand((prev) => {
      const next: BrandLibraryConfig = { ...prev, footerCredit };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      recordAuditEvent({
        module: "brand",
        action: "footer_credit_updated",
        summary: `Updated footer developer credit (${footerCredit.enabled ? footerCredit.agencyName : "hidden"})`,
        before: { ...prev.footerCredit },
        after: { ...footerCredit },
      });
      return next;
    });
  }, []);

  const updateSeoMeta = useCallback((seoMeta: SeoMetaConfig) => {
    setBrand((prev) => {
      const next: BrandLibraryConfig = { ...prev, seoMeta };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      recordAuditEvent({
        module: "seo",
        action: "seo_meta_updated",
        summary: `Updated SEO & Meta configuration (${seoMeta.canonicalBaseUrl})`,
        after: { canonicalBaseUrl: seoMeta.canonicalBaseUrl, ogImageUrl: seoMeta.ogImageUrl },
      });
      return next;
    });
  }, []);

  const updateIntegrations = useCallback(
    (integrations: IntegrationsConfig, auditSummary?: string) => {
      setBrand((prev) => {
        const next: BrandLibraryConfig = { ...prev, integrations };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          /* ignore */
        }
        recordAuditEvent({
          module: "integrations",
          action: "ai_connector_updated",
          summary:
            auditSummary ||
            `Updated Integrations & Workflows (AI: ${integrations.activeAiProvider}, Email: ${integrations.activeEmailProvider})`,
          after: {
            activeAiProvider: integrations.activeAiProvider,
            activeEmailProvider: integrations.activeEmailProvider,
          },
        });
        return next;
      });
    },
    [],
  );

  const addMediaAsset = useCallback(
    (asset: Omit<BrandMediaAsset, "id" | "added_at">) => {
      const created: BrandMediaAsset = {
        ...asset,
        id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        added_at: new Date().toISOString(),
      };
      setBrand((prev) => {
        const next = { ...prev, media_assets: [created, ...prev.media_assets] };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          /* ignore */
        }
        return next;
      });
      recordAuditEvent({
        module: "brand",
        action: "media_added_or_removed",
        summary: `Added media asset "${created.label}" (${created.folder})`,
      });
      return created;
    },
    [],
  );

  const updateMediaAsset = useCallback(
    (id: string, patch: Partial<Omit<BrandMediaAsset, "id" | "added_at">>) => {
      setBrand((prev) => {
        const next = {
          ...prev,
          media_assets: prev.media_assets.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          /* ignore */
        }
        return next;
      });
      recordAuditEvent({
        module: "brand",
        action: "media_added_or_removed",
        summary: `Updated media asset ${id}`,
      });
    },
    [],
  );

  const deleteMediaAsset = useCallback((id: string) => {
    setBrand((prev) => {
      const target = prev.media_assets.find((m) => m.id === id);
      const next = {
        ...prev,
        media_assets: prev.media_assets.filter((m) => m.id !== id),
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      recordAuditEvent({
        module: "brand",
        action: "media_added_or_removed",
        summary: `Removed media asset "${target?.label ?? id}"`,
      });
      return next;
    });
  }, []);

  const updateSiteToken = useCallback(
    (key: keyof BrandLibraryConfig["siteTokens"], value: string) => {
      setBrand((prev) => {
        const next = { ...prev, siteTokens: { ...prev.siteTokens, [key]: value } };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          /* ignore */
        }
        return next;
      });
    },
    [],
  );

  const value = useMemo(
    () => ({
      brand,
      applyBrand,
      resetBrand,
      updateMarqueeConfig,
      updateHeaderFooter,
      updateFooterCredit,
      updateSeoMeta,
      updateIntegrations,
      addMediaAsset,
      updateMediaAsset,
      deleteMediaAsset,
      updateSiteToken,
    }),
    [
      brand,
      applyBrand,
      resetBrand,
      updateMarqueeConfig,
      updateHeaderFooter,
      updateFooterCredit,
      updateSeoMeta,
      updateIntegrations,
      addMediaAsset,
      updateMediaAsset,
      deleteMediaAsset,
      updateSiteToken,
    ],
  );

  return <BrandLibraryContext.Provider value={value}>{children}</BrandLibraryContext.Provider>;
}

export function useBrandLibrary() {
  const ctx = useContext(BrandLibraryContext);
  if (!ctx) throw new Error("useBrandLibrary must be used inside <BrandLibraryProvider>");
  return ctx;
}
