import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  FileText,
  Heart,
  HelpCircle,
  Info,
  LayoutDashboard,
  Lock,
  Search,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import type { FAQ } from '../types/marketplace';
import { useI18n } from '../lib/i18n';
import type { PageView } from '../lib/router';
import { useSiteCustomization } from '../lib/site-customization-context';
import { useCms } from '../lib/cms/context';
import type { BilingualBlocks, BilingualList, PageIconKey, PolicySection } from '../lib/cms/types';
import { BrandLogo } from './BrandLogo';
import { CmsRichText } from './cms/CmsPublic';
import { DynamicHeroBanner } from './DynamicHeroBanner';
import { InnerPageBanner } from './InnerPageBanner';

const PAGE_ICONS: Record<PageIconKey, LucideIcon> = {
  shield: ShieldCheck,
  check: CheckCircle2,
  file: FileText,
  lock: Lock,
  search: Search,
  heart: Heart,
  dashboard: LayoutDashboard,
  info: Info,
};

const numberLabel = (index: number) => String(index + 1).padStart(2, '0');

/** English falls back to Arabic when the owner has not written an English version yet. */
function useLocalizedContent() {
  const { isEn } = useI18n();
  const { text } = useCms();
  const list = (value: BilingualList) =>
    (isEn && value.en.length ? value.en : value.ar).map((entry) => text({ ar: entry, en: entry }));
  const blocks = (value: BilingualBlocks) => (isEn && value.en.length ? value.en : value.ar);
  return { text, list, blocks };
}

export { HelpCenterView } from './help/HelpCenterViews';
export type { HelpCenterViewProps } from './help/HelpCenterViews';

interface PolicyViewProps {
  mode: 'about' | 'rules' | 'privacy' | 'terms';
  onNavigate: (page: PageView) => void;
}

function PolicySectionCard({ section }: { section: PolicySection }) {
  const { text, list } = useLocalizedContent();
  const Icon = PAGE_ICONS[section.icon] || FileText;
  const title = text(section.title);
  return (
    <article className="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] p-4 sm:p-7 space-y-3 sm:space-y-4">
      <div className="flex items-center gap-2.5 sm:gap-3">
        <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[var(--color-cream)] border border-[var(--color-border)] text-[var(--color-green-ink)] flex items-center justify-center shrink-0">
          <Icon size={16} className="sm:w-5 sm:h-5" aria-hidden="true" />
        </span>
        <h2 className="font-display text-[16px] sm:text-xl font-extrabold text-[var(--color-ink)]">
          {title}
        </h2>
      </div>
      <ul className="space-y-2 sm:space-y-2.5 text-[13px] sm:text-sm text-[var(--color-muted)]">
        {list(section.points).map((pt) => (
          <li key={pt} className="flex items-start gap-2 sm:gap-2.5 leading-relaxed">
            <CheckCircle2
              size={14}
              className="text-[var(--color-green-ink)] shrink-0 mt-1 sm:w-[15px] sm:h-[15px]"
              aria-hidden="true"
            />
            <span>{pt}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

export function PolicyInfoView({ mode, onNavigate }: PolicyViewProps) {
  const { dir, isEn } = useI18n();
  const { config: siteConfig } = useSiteCustomization();
  const { docs } = useCms();
  const { text, blocks } = useLocalizedContent();
  const DirArrow = isEn ? ArrowRight : ArrowLeft;

  if (mode === 'about') {
    const about = docs.pages.about;
    const DiagonalArrow = dir === 'rtl' ? ArrowUpLeft : ArrowUpRight;
    const aboutBody = blocks(about.body);

    return (
      <div dir={dir} className="bg-[var(--color-canvas)] transition-colors">
        {/* 1. Unified Inner Page Banner */}
        <InnerPageBanner
          pageKey="about"
          eyebrow={isEn ? 'Digital Livestock Marketplace' : 'سوق المواشي والحلال في المملكة'}
          title={isEn ? 'About RIFAD' : siteConfig.brand.aboutHeaderTitleAr || 'عن منصة رفاد'}
          description={
            isEn
              ? 'We bring livestock buyers and breeders together in one organized Saudi marketplace, making it easy to compare options and connect directly.'
              : siteConfig.brand.aboutHeaderSubtitleAr ||
                'بوابة رقمية سعودية تجمع المربين والمستثمرين في بيئة شفافة وموثوقة.'
          }
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* 2. Asymmetric Intro + Numbered 01 / 02 / 03 List */}
          <section aria-labelledby="about-meet-heading" className="bg-[var(--color-canvas)] py-4 sm:py-20">
            <div className="grid grid-cols-1 gap-4 sm:gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20 items-start">
              <div className="lg:pe-6">
                <span
                  className="mb-2 sm:mb-5 block h-1 w-8 sm:w-12 rounded-full bg-[var(--color-gold)]"
                  aria-hidden="true"
                />
                <h2
                  id="about-meet-heading"
                  className="max-w-md font-display text-[18px] font-black leading-[1.25] tracking-tight text-[var(--color-ink)] sm:text-[36px] text-balance"
                >
                  {text(about.meetTitle)}
                </h2>
                <p className="mt-2 sm:mt-5 max-w-xl text-[12.5px] sm:text-[16px] leading-5 sm:leading-8 text-[var(--color-muted)]">
                  {text(about.meetLead)}
                </p>
                <p className="mt-1.5 sm:mt-4 max-w-xl text-[12px] sm:text-[15px] leading-5 sm:leading-7 text-[var(--color-muted)]">
                  {text(about.meetBody)}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('listings')}
                  className="mt-3 sm:mt-8 inline-flex min-h-[32px] sm:min-h-[38px] items-center gap-1.5 sm:gap-2 border-b-2 border-[var(--color-border)] pb-0.5 sm:pb-1 text-[12px] sm:text-sm font-bold text-[var(--color-ink)] transition-colors hover:text-[var(--color-green-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-gold)] cursor-pointer"
                >
                  <span>{text(about.meetCta)}</span>
                  <DirArrow className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="border-t border-[var(--color-border)]">
                {about.steps.map((step, index) => (
                  <div
                    key={step.id}
                    className="grid grid-cols-[1.6rem_1fr] gap-2.5 sm:gap-5 border-b border-[var(--color-border)] py-3 sm:grid-cols-[3rem_1fr] sm:py-7"
                  >
                    <span
                      aria-hidden="true"
                      className="text-[11px] sm:text-[12px] font-extrabold tabular-nums text-[var(--color-gold-hover)] dark:text-[var(--color-gold)] pt-0.5"
                    >
                      {numberLabel(index)}
                    </span>
                    <div>
                      <h3 className="font-display text-[13.5px] sm:text-lg font-bold text-[var(--color-ink)] leading-snug">
                        {text(step.title)}
                      </h3>
                      <p className="mt-1 sm:mt-2 max-w-lg text-[11.5px] sm:text-[14px] leading-5 sm:leading-7 text-[var(--color-muted)]">
                        {text(step.body)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 3. Mobile / Platform Showcase Banner */}
          <section
            aria-labelledby="about-platform-showcase"
            className="mb-5 overflow-hidden rounded-xl sm:rounded-3xl border border-[var(--color-border)]/50 bg-[var(--color-cream)]/60 sm:mb-20"
          >
            <div className="rifad-dt-scale grid grid-cols-[0.9fr_1.1fr]">
              {/* Phone Frame Visual */}
              <div className="relative flex min-h-[190px] items-center justify-center overflow-hidden bg-[var(--color-cream)] p-4 sm:p-10 sm:min-h-[360px]">
                <div
                  className="absolute -start-14 -top-14 sm:-start-20 sm:-top-20 h-32 w-32 sm:h-52 sm:w-52 rounded-full bg-[var(--color-green)]/10"
                  aria-hidden="true"
                />
                <div
                  className="absolute -bottom-16 -end-12 sm:-bottom-24 sm:-end-16 h-36 w-36 sm:h-64 sm:w-64 rounded-full bg-[var(--color-surface)]/75"
                  aria-hidden="true"
                />

                <div className="relative flex w-[148px] sm:w-[216px] flex-col items-center rounded-[1.75rem] sm:rounded-[2.5rem] border-[5px] sm:border-[8px] border-[#C79A54] bg-[var(--color-surface)] px-3 pb-3.5 pt-5 sm:px-5 sm:pb-7 sm:pt-8 shadow-[0_14px_30px_rgba(61,46,32,0.18)] sm:shadow-[0_24px_60px_rgba(61,46,32,0.22)]">
                  <span
                    className="absolute top-1.5 sm:top-2 h-1 sm:h-1.5 w-10 sm:w-16 rounded-full bg-[#3D2E20]"
                    aria-hidden="true"
                  />
                  <div className="rifad-auth-brand-mark mt-0.5 sm:mt-1 flex w-full max-w-[110px] sm:max-w-[176px] items-center justify-center">
                    <BrandLogo variant="auth" decorative={false} className="h-auto w-full object-contain" />
                  </div>
                  <p className="mt-2 sm:mt-4 text-center text-[10px] sm:text-xs leading-4 sm:leading-5 text-[var(--color-muted)]">
                    {text(about.showcasePhoneCaption)}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('listings')}
                    className="mt-2.5 sm:mt-6 min-h-[28px] sm:min-h-[34px] rounded-full bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] px-3 sm:px-5 py-1 sm:py-2 text-[10.5px] sm:text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {text(about.showcasePhoneCta)}
                  </button>
                </div>
              </div>

              {/* Platform Highlights Content */}
              <div className="p-3.5 sm:p-10 lg:p-12">
                <p className="text-[10px] sm:text-[11px] font-extrabold tracking-wide text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]">
                  {text(about.showcaseEyebrow)}
                </p>
                <h2
                  id="about-platform-showcase"
                  className="mt-1 sm:mt-3 font-display text-[17px] font-black leading-snug tracking-tight text-[var(--color-ink)] sm:text-4xl text-balance"
                >
                  {text(about.showcaseTitle)}
                </h2>
                <p className="mt-1.5 sm:mt-4 max-w-xl text-[12px] sm:text-[15px] leading-5 sm:leading-7 text-[var(--color-muted)]">
                  {text(about.showcaseText)}
                </p>

                <div className="mt-3.5 sm:mt-8 space-y-2.5 sm:space-y-5">
                  {about.highlights.map((item) => {
                    const Icon = PAGE_ICONS[item.icon] || Info;
                    return (
                      <div key={item.id} className="flex gap-2.5 sm:gap-4 items-start">
                        <div className="flex h-7 w-7 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg sm:rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-green-ink)] shadow-xs mt-0.5">
                          <Icon size={14} className="sm:w-[17px] sm:h-[17px]" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-[12.5px] sm:text-sm font-bold text-[var(--color-ink)] leading-snug">
                            {text(item.title)}
                          </h3>
                          <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-sm leading-4 sm:leading-6 text-[var(--color-muted)]">
                            {text(item.body)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 sm:mt-8 flex flex-wrap gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('add')}
                    className="flex-1 sm:flex-none inline-flex h-9 sm:h-auto sm:min-h-[46px] items-center justify-center gap-1.5 sm:gap-2 rounded-lg sm:rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] px-3.5 sm:px-6 py-1.5 sm:py-2.5 text-[12px] sm:text-sm font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>{text(about.showcasePrimaryCta)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('services')}
                    className="flex-1 sm:flex-none inline-flex h-9 sm:h-auto sm:min-h-[46px] items-center justify-center gap-1.5 sm:gap-2 rounded-lg sm:rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-green-ink)] px-3.5 sm:px-5 py-1.5 sm:py-2.5 text-[12px] sm:text-sm font-bold text-[var(--color-ink)] hover:text-[var(--color-green-ink)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>{text(about.showcaseSecondaryCta)}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {aboutBody.length > 0 && (
            <section className="mb-8 sm:mb-12 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-8">
              <CmsRichText blocks={aboutBody} />
            </section>
          )}

          {/* 4. Editorial Numbered FAQ Section */}
          <section
            id="about-faq"
            aria-labelledby="about-faq-heading"
            className="py-4 sm:py-14"
          >
            <div className="grid grid-cols-1 gap-4 sm:gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16 xl:gap-24 items-start">
              <div className="lg:pt-1">
                <div className="mb-2 sm:mb-6 flex items-center gap-2 sm:gap-3">
                  <span className="h-px w-6 sm:w-8 bg-[var(--color-gold)]" aria-hidden="true" />
                  <span className="text-[10.5px] sm:text-[11px] font-extrabold tracking-wide text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]">
                    {text(about.faqEyebrow)}
                  </span>
                </div>
                <h2
                  id="about-faq-heading"
                  className="max-w-md font-display text-[18px] font-black leading-[1.25] tracking-tight text-[var(--color-ink)] sm:text-[36px] text-balance"
                >
                  {text(about.faqTitle)}
                </h2>
                <p className="mt-1.5 sm:mt-5 max-w-md text-[12px] sm:text-[15px] leading-5 sm:leading-7 text-[var(--color-muted)]">
                  {text(about.faqIntro)}
                </p>

                <div className="mt-3 sm:mt-8 pt-2.5 sm:pt-5 border-t border-[var(--color-border)]">
                  <p className="text-[11.5px] sm:text-[13px] leading-5 sm:leading-6 text-[var(--color-muted)]">
                    {text(about.faqNotFound)}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="mt-0.5 sm:mt-1 inline-flex min-h-[28px] sm:min-h-[34px] items-center gap-1.5 text-[12px] sm:text-[14px] font-bold text-[var(--color-green-ink)] underline-offset-4 hover:underline cursor-pointer"
                  >
                    <span>{text(about.faqContactCta)}</span>
                    <DiagonalArrow className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="border-t border-[var(--color-border)]">
                {about.faqs.map((faq, index) => (
                  <details
                    key={faq.id}
                    className="group border-b border-[var(--color-border)]"
                  >
                    <summary className="flex min-h-[38px] sm:min-h-[48px] cursor-pointer list-none items-start gap-2.5 py-2.5 text-start marker:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold)] sm:gap-5 sm:py-6 [&::-webkit-details-marker]:hidden">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 sm:mt-1 shrink-0 text-[10.5px] sm:text-[12px] font-bold tabular-nums tracking-wide text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]"
                      >
                        {numberLabel(index)}
                      </span>
                      <span className="flex-1 text-[12.5px] font-bold leading-5 text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-green-ink)] sm:text-[17px] sm:leading-6">
                        {text(faq.q)}
                      </span>
                      <span
                        aria-hidden="true"
                        className="flex h-5 w-5 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-green-ink)] transition-colors group-open:border-[var(--color-green)] group-open:bg-[var(--color-green)] group-open:text-white mt-0.5"
                      >
                        <span className="relative block h-2.5 w-2.5 sm:h-3 sm:w-3 transition-transform duration-200 group-open:rotate-45">
                          <span className="absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-current" />
                          <span className="absolute inset-y-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-current" />
                        </span>
                      </span>
                    </summary>
                    <p className="pb-3 ps-6 pe-1 text-[11.5px] sm:text-[14px] leading-5 sm:leading-7 text-[var(--color-muted)] sm:pb-6 sm:ps-10 sm:pe-12">
                      {text(faq.a)}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* 5. Bottom CTA Strip */}
        <section className="border-t border-[var(--color-border)] bg-[var(--color-canvas)] py-4 sm:py-16">
          <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-6 px-4 sm:px-6 lg:px-8">
            <div className="min-w-0">
              <p className="text-[10.5px] sm:text-xs font-extrabold tracking-wide text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]">
                {text(about.ctaEyebrow)}
              </p>
              <h2 className="mt-0.5 sm:mt-2 font-display text-[15.5px] sm:text-2xl font-black text-[var(--color-ink)] leading-snug">
                {text(about.ctaTitle)}
              </h2>
            </div>
            <div className="flex flex-nowrap gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('add')}
                className="flex-1 sm:flex-none inline-flex h-9 sm:h-auto sm:min-h-[44px] items-center justify-center rounded-lg sm:rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] px-3.5 sm:px-5 py-1.5 sm:py-3 text-[12px] sm:text-sm font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                {text(about.ctaPrimary)}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="flex-1 sm:flex-none inline-flex h-9 sm:h-auto sm:min-h-[44px] items-center justify-center rounded-lg sm:rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] px-3.5 sm:px-5 py-1.5 sm:py-3 text-[12px] sm:text-sm font-bold text-[var(--color-ink)] transition-colors hover:border-[var(--color-green-ink)] hover:text-[var(--color-green-ink)] cursor-pointer whitespace-nowrap"
              >
                {text(about.ctaSecondary)}
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const policyPage = docs.pages[mode];
  const policyBody = blocks(policyPage.body);
  const policySummary = text(policyPage.summary);
  const legalMeta = policyPage.legal;

  return (
    <section dir={dir} className="bg-[var(--color-canvas)] transition-colors">
      <DynamicHeroBanner
        pageKey={mode}
        breadcrumbs={[
          { label: isEn ? 'Home' : 'الرئيسية', onClick: () => onNavigate('home') },
          { label: text(policyPage.eyebrow) },
        ]}
        actions={
          <button
            type="button"
            onClick={() => onNavigate('listings')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
          >
            <span>{isEn ? 'Browse Active Listings' : 'تصفح الإعلانات الآن'}</span>
            <DirArrow size={14} aria-hidden="true" />
          </button>
        }
      />

      <div className="max-w-4xl mx-auto px-2.5 sm:px-6 lg:px-8 py-3 sm:py-9 space-y-2.5 sm:space-y-6">
        {legalMeta.showVersion && (
          <p className="text-[10px] sm:text-xs font-semibold text-[var(--color-muted)]" data-testid="legal-version">
            {isEn ? 'Version' : 'الإصدار'} {legalMeta.version}
            {legalMeta.effectiveDate
              ? ` · ${isEn ? 'Effective' : 'ساري اعتباراً من'} ${legalMeta.effectiveDate}`
              : ''}
          </p>
        )}

        {policySummary && (
          <p className="text-[11px] sm:text-[15px] leading-relaxed sm:leading-7 text-[var(--color-ink)]">{policySummary}</p>
        )}

        {policyPage.sections.map((section) => (
          <PolicySectionCard key={section.id} section={section} />
        ))}

        {policyBody.length > 0 && (
          <article className="rounded-xl sm:rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] p-3 sm:p-7">
            <CmsRichText blocks={policyBody} />
          </article>
        )}

        {legalMeta.showVersion && legalMeta.archive.length > 0 && (
          <details className="rounded-xl sm:rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 sm:p-5">
            <summary className="cursor-pointer text-[11.5px] sm:text-sm font-bold text-[var(--color-ink)]">
              {isEn ? 'Previous versions' : 'الإصدارات السابقة'} ({legalMeta.archive.length})
            </summary>
            <div className="mt-3 sm:mt-4 space-y-3 sm:space-y-4">
              {legalMeta.archive.map((entry) => (
                <div key={`${entry.version}-${entry.archivedAt}`} className="border-t border-[var(--color-border)] pt-3 sm:pt-4 space-y-2.5 sm:space-y-3">
                  <p className="text-[10px] sm:text-xs font-semibold text-[var(--color-muted)]">
                    {isEn ? 'Version' : 'الإصدار'} {entry.version}
                    {entry.effectiveDate ? ` · ${entry.effectiveDate}` : ''}
                  </p>
                  {entry.sections.map((section) => (
                    <PolicySectionCard key={section.id} section={section} />
                  ))}
                  {blocks(entry.body).length > 0 && <CmsRichText blocks={blocks(entry.body)} />}
                </div>
              ))}
            </div>
          </details>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 rounded-xl sm:rounded-2xl bg-[var(--color-cream)]/70 border border-[var(--color-border)] p-2.5 sm:p-5">
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {(
              [
                { page: 'about' as const, label: isEn ? 'About Us' : 'من نحن' },
                { page: 'rules' as const, label: isEn ? 'Listing Rules' : 'شروط النشر' },
                { page: 'privacy' as const, label: isEn ? 'Privacy Policy' : 'سياسة الخصوصية' },
                { page: 'terms' as const, label: isEn ? 'Terms & Agreement' : 'الشروط والأحكام' },
                { page: 'help' as const, label: isEn ? 'Help Center' : 'مركز المساعدة' },
              ]
            ).map((navItem) => (
              <button
                key={navItem.page}
                type="button"
                onClick={() => onNavigate(navItem.page)}
                className={`min-h-[28px] sm:min-h-[36px] px-2.5 sm:px-3 py-1 rounded-md sm:rounded-lg text-[10.5px] sm:text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                  mode === navItem.page
                    ? 'bg-[var(--color-green)] text-white'
                    : 'bg-[var(--color-surface)] text-[var(--color-green-ink)] border border-[var(--color-border)] hover:border-[var(--color-border)]'
                }`}
              >
                {navItem.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="text-[12.5px] sm:text-xs font-bold text-[var(--color-green-ink)] hover:underline cursor-pointer whitespace-nowrap min-h-[32px]"
          >
            {isEn ? 'Questions? Contact Support' : 'لديك استفسار؟ تواصل معنا'}
          </button>
        </div>
      </div>
    </section>
  );
}
