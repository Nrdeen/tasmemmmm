import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Eye,
  FileCheck2,
  Handshake,
  MapPin,
  MessageCircle,
  PhoneCall,
  Plus,
  Scale,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { SellerProfile } from '../types/marketplace';
import type { PageView } from '../lib/router';
import { useI18n } from '../lib/i18n';
import { useCms } from '../lib/cms/context';
import { showcaseForSlot } from '../lib/cms/showcases';
import type { Bilingual, ImageRef, ShowcaseItem } from '../lib/cms/types';
import type { ResolvedImage } from '../lib/cms/runtime';
import { SafeImage } from './SafeImage';
import { Modal } from './Modal';

interface BreedersVerifiedDealsSectionsProps {
  sellers: SellerProfile[];
  onOpenSeller: (sellerId: string) => void;
  onOpenListing?: (listingId: string) => void;
  onNavigate?: (page: PageView) => void;
  onFilterCategory?: (categoryId: string) => void;
}

export function BreedersVerifiedDealsSections({
  sellers,
  onOpenSeller,
  onOpenListing,
  onNavigate,
  onFilterCategory,
}: BreedersVerifiedDealsSectionsProps) {
  const { isEn } = useI18n();
  const { docs, text, image } = useCms();
  const [selectedDeal, setSelectedDeal] = useState<ShowcaseItem | null>(null);

  const DirArrow = isEn ? ArrowRight : ArrowLeft;

  const dealShowcase = useMemo(
    () => showcaseForSlot(docs.showcases, 'breeders.illustrativeDeal'),
    [docs.showcases]
  );
  const camelShowcase = useMemo(() => showcaseForSlot(docs.showcases, 'camel.illustrativeSample'), [docs.showcases]);
  const livestockShowcase = useMemo(
    () => showcaseForSlot(docs.showcases, 'livestock.illustrativeSample'),
    [docs.showcases]
  );

  const categorySamples = useMemo(
    () => [camelShowcase, livestockShowcase].filter((s): s is ShowcaseItem => Boolean(s)),
    [camelShowcase, livestockShowcase]
  );

  const storyShowcase = useMemo(
    () => showcaseForSlot(docs.showcases, 'breeders.illustrativeStory'),
    [docs.showcases]
  );

  const sellerMap = useMemo(() => new Map(sellers.map((s) => [s.userId, s])), [sellers]);

  const verifiedBreederCount = useMemo(
    () => sellers.filter((s) => s.verificationStatus === 'Verified').length,
    [sellers]
  );

  const formatSar = (val: number) => val.toLocaleString('en-US');

  const resolveImageSrc = (item: ShowcaseItem) => image(item.image)?.src || item.image;

  const specLines = (item: ShowcaseItem) => (isEn ? item.specs.en : item.specs.ar).filter(Boolean);

  const sellerLabel = (item: ShowcaseItem) => {
    const uid = item.sellerUserId?.trim();
    if (uid && sellerMap.get(uid)?.displayName) return sellerMap.get(uid)!.displayName!;
    return isEn ? 'Illustrative seller label' : 'بائع توضيحي (نموذج)';
  };

  const gridClass =
    'mt-6 grid grid-cols-1 w-full min-w-0 max-w-2xl mx-auto gap-5 sm:gap-6';

  return (
    <div className="space-y-4 sm:space-y-12 pt-1 sm:pt-4 w-full min-w-0">
      {dealShowcase && (
      <section
        id="verified-deals"
        aria-labelledby="breeders-verified-deals-heading"
        className="pt-4 sm:pt-8 border-t border-[var(--color-border)] scroll-mt-24 w-full min-w-0"
      >
        <div className="flex flex-col gap-2 sm:gap-5 pb-3 sm:pb-6 border-b border-[var(--color-border)] w-full min-w-0">
          <div className="w-full min-w-0 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-extrabold text-[var(--color-green-ink)] dark:text-[var(--color-gold)] mb-0.5 sm:mb-1.5">
              <Sparkles size={12} className="sm:w-[15px] sm:h-[15px] text-[var(--color-gold)] shrink-0" aria-hidden="true" />
              <span>{isEn ? 'ILLUSTRATIVE LAYOUT SAMPLE' : 'نموذج توضيحي لعرض الصفقة'}</span>
            </div>
            <h2 id="breeders-verified-deals-heading" className="font-display text-[15px] sm:text-[26px] font-black text-[var(--color-ink)] leading-snug">
              {isEn ? 'How a Breeder Deal Card Appears' : 'شكل بطاقة الصفقة على صفحة المربين'}
            </h2>
            <p className="mt-0.5 sm:mt-1.5 text-[10.5px] sm:text-sm text-[var(--color-muted)] leading-snug sm:leading-relaxed">
              {isEn
                ? 'Layout preview with an indicative price — not a completed sale or revenue record.'
                : 'معاينة للتصميم بسعر استرشادي — وليست صفقة مكتملة أو إيراداً للمنصة.'}
            </p>
          </div>

        </div>

          <div className="mt-3 sm:mt-6 grid grid-cols-1 w-full min-w-0 max-w-2xl mx-auto gap-3 sm:gap-6">
            {[dealShowcase].map((deal) => (
              <article
                key={deal.id}
                className="group bg-white dark:bg-[var(--color-surface)] text-[var(--color-ink)] rounded-xl sm:rounded-2xl border border-[var(--color-border)] hover:border-[var(--color-gold)]/65 shadow-[0_6px_22px_-16px_rgba(61,46,32,0.16)] dark:shadow-[0_6px_22px_-16px_rgba(0,0,0,0.45)] hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between w-full min-w-0"
              >
                <div>
                  <div className="relative h-28 sm:h-40 overflow-hidden bg-[var(--color-cream)]">
                    <SafeImage
                      src={resolveImageSrc(deal)}
                      alt={text(deal.title)}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#1A140D]/75 via-[#1A140D]/15 to-transparent"
                    />
                    <div className="absolute inset-x-2.5 bottom-2 sm:inset-x-3.5 sm:bottom-3 flex items-end justify-between gap-2 text-white min-w-0">
                      <span className="inline-flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-[11.5px] font-bold min-w-0 truncate">
                        <MapPin size={10} className="sm:w-[12px] sm:h-[12px] text-[#E6C891] shrink-0" aria-hidden="true" />
                        <span className="truncate">{text(deal.city)}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10.5px] font-extrabold text-[#F5E6C8] bg-black/35 px-1.5 py-0.5 sm:px-2 rounded-md shrink-0">
                        {text(deal.disclosure)}
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 sm:p-5 sm:pb-4 min-w-0">
                    <h3 className="font-display text-[12.5px] sm:text-[15.5px] font-extrabold text-[var(--color-ink)] leading-snug line-clamp-2">
                      {text(deal.title)}
                    </h3>
                    <p className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs font-semibold text-[var(--color-muted)]">
                      {text(deal.breedLabel)}
                      {text(deal.headCount) ? (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="tabular-nums">{text(deal.headCount)}</span>
                        </>
                      ) : null}
                    </p>
                    <p className="mt-1 sm:mt-2 text-[10px] sm:text-xs text-[var(--color-muted)] leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-3">
                      {text(deal.summary)}
                    </p>

                    <div className="mt-2 pt-2 sm:mt-4 sm:pt-3.5 border-t border-[var(--color-border)] flex items-center justify-between gap-2 sm:gap-3 min-w-0">
                      <div className="min-w-0">
                        <span className="block text-[9.5px] sm:text-[11px] font-semibold text-[var(--color-muted)]">
                          {isEn ? 'Indicative price' : 'سعر استرشادي'}
                        </span>
                        <div className="font-display text-base sm:text-xl font-black text-[var(--color-gold-hover)] dark:text-[var(--color-gold)] tabular-nums leading-tight mt-0.5">
                          {deal.illustrativePriceSar != null ? (
                            <>
                              {formatSar(deal.illustrativePriceSar)}{' '}
                              <span className="text-[9.5px] sm:text-[11px] font-bold text-[var(--color-muted)]">
                                {isEn ? 'SAR' : 'ر.س'}
                              </span>
                            </>
                          ) : (
                            <span className="text-xs sm:text-sm font-bold text-[var(--color-muted)]">—</span>
                          )}
                        </div>
                      </div>
                      <div className="text-end min-w-0 max-w-[54%]">
                        <span className="block text-[9.5px] sm:text-[11px] font-semibold text-[var(--color-muted)]">
                          {isEn ? 'Seller profile' : 'ملف البائع'}
                        </span>
                        {deal.sellerUserId ? (
                          <button
                            type="button"
                            onClick={() => onOpenSeller(deal.sellerUserId)}
                            className="mt-0.5 text-[10.5px] sm:text-xs font-extrabold text-[var(--color-ink)] hover:text-[var(--color-green-ink)] dark:hover:text-[var(--color-gold)] hover:underline truncate max-w-full cursor-pointer text-end"
                          >
                            {sellerLabel(deal)}
                          </button>
                        ) : (
                          <p className="mt-0.5 text-[10.5px] sm:text-xs font-extrabold text-[var(--color-ink)] truncate">
                            {sellerLabel(deal)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-2.5 py-2 sm:px-5 sm:py-3.5 bg-[#FAF8F4]/70 dark:bg-[var(--color-canvas)]/55 border-t border-[var(--color-border)]/80 flex items-center justify-between gap-2 sm:gap-3">
                  <span className="text-[10px] sm:text-[11.5px] font-bold text-[var(--color-green-ink)] dark:text-[var(--color-gold)] inline-flex items-center gap-1 sm:gap-1.5 min-w-0">
                    <ShieldCheck size={12} className="sm:w-[14px] sm:h-[14px] shrink-0" aria-hidden="true" />
                    <span className="truncate">{text(deal.saleMode)}</span>
                  </span>
                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {deal.listingId && onOpenListing && (
                      <button
                        type="button"
                        onClick={() => onOpenListing(deal.listingId)}
                        className="min-h-[27px] sm:min-h-[34px] px-2 sm:px-3 rounded-lg border border-[var(--color-border)] text-[10px] sm:text-xs font-bold cursor-pointer"
                      >
                        {isEn ? 'Sample listing' : 'الإعلان التوضيحي'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedDeal(deal)}
                      className="inline-flex items-center gap-1 sm:gap-1.5 min-h-[27px] sm:min-h-[34px] px-2 sm:px-3 rounded-lg bg-white dark:bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-gold)] text-[10px] sm:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>{isEn ? 'Details' : 'التفاصيل'}</span>
                      <DirArrow size={11} className="sm:w-[13px] sm:h-[13px]" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
      </section>
      )}

      <section aria-labelledby="breeders-deal-steps-heading" className="pt-4 sm:pt-8 border-t border-[var(--color-border)] w-full min-w-0">
        <div className="w-full min-w-0 max-w-3xl">
          <span className="text-[9.5px] sm:text-[11px] font-extrabold tracking-[0.12em] sm:tracking-[0.14em] text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]">
            {isEn ? 'LISTING WORKFLOW' : 'آلية نشر الإعلان والمعاينة'}
          </span>
          <h2 id="breeders-deal-steps-heading" className="mt-0.5 sm:mt-1.5 font-display text-[15px] sm:text-[26px] font-black text-[var(--color-ink)] leading-snug">
            {isEn ? 'From Ranch Profile to Field Inspection in 3 Steps' : 'من ملف المراح إلى المعاينة الميدانية في ٣ خطوات'}
          </h2>
          <p className="mt-0.5 sm:mt-1.5 text-[10.5px] sm:text-sm text-[var(--color-muted)] leading-snug sm:leading-relaxed">
            {isEn
              ? 'A clear flow for publishing herd details, setting limit or soum pricing, and arranging Shouf & Houf inspection before agreement.'
              : 'مسار واضح لنشر تفاصيل الحلال، وتحديد السعر أو السوم، وترتيب المعاينة الميدانية قبل الاتفاق.'}
          </p>
        </div>

        <div className="mt-5 sm:mt-8 grid grid-cols-3 gap-1.5 sm:gap-6">
          {[
            {
              num: '١',
              stepCode: '01',
              icon: FileCheck2,
              title: isEn ? 'Verify Ranch & List Your Herd' : 'وثّق مراحك وسجّل حلالك',
              body: isEn
                ? 'Verify your Saudi mobile and ranch region, then publish each animal or lot with lineage, age, vaccinations, and clear photos.'
                : 'أكمل توثيق الجوال والمنطقة، ثم أضف تفاصيل كل فردية أو قطيع من النسب والعمر والتحصين والصور.',
            },
            {
              num: '٢',
              stepCode: '02',
              icon: Scale,
              title: isEn ? 'Offer by Fixed Price or Open Bid' : 'اعرض بالحد أو على السوم',
              body: isEn
                ? 'Set a clear asking price or open transparent bidding so buyers across Saudi Arabia can reach your listing.'
                : 'حدد السعر المطلوب أو افتح باب السوم الشفاف ليصل عرضك إلى المشترين في مختلف المناطق.',
            },
            {
              num: '٣',
              stepCode: '٠٣',
              icon: Handshake,
              title: isEn ? 'Direct Contact & Field Inspection' : 'تواصل مباشر وشوف وحوف',
              body: isEn
                ? 'Connect by phone, WhatsApp, or chat, inspect livestock on site, and agree terms directly between buyer and seller.'
                : 'تواصل عبر الجوال أو الواتساب أو المحادثة، وأتمّ المعاينة على الطبيعة قبل الاتفاق بين الطرفين.',
            },
          ].map((step) => {
            const StepIcon = step.icon;
            return (
              <div
                key={step.stepCode}
                className="relative bg-white dark:bg-[var(--color-surface)] rounded-xl sm:rounded-2xl border border-[var(--color-border)] p-2 pt-4 sm:p-6 sm:pt-8 shadow-[0_6px_22px_-16px_rgba(61,46,32,0.12)] flex flex-col gap-1 sm:gap-3 min-w-0"
              >
                <div
                  aria-hidden="true"
                  className="absolute -top-2.5 start-2 sm:-top-4 sm:start-6 w-5 h-5 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-[#D9B16A] to-[#9A7440] text-[#1A140D] font-display text-[10px] sm:text-sm font-black flex items-center justify-center shadow-xs ring-2 sm:ring-4 ring-[var(--color-canvas)]"
                >
                  {isEn ? step.stepCode : step.num}
                </div>
                <div className="w-6 h-6 sm:w-11 sm:h-11 rounded-md sm:rounded-xl bg-[var(--color-cream)] dark:bg-[var(--color-surface-warm)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]">
                  <StepIcon size={13} className="sm:w-[21px] sm:h-[21px]" aria-hidden="true" />
                </div>
                <h3 className="font-display text-[10px] sm:text-[17px] font-extrabold text-[var(--color-ink)] leading-tight">{step.title}</h3>
                <p className="text-[8.5px] sm:text-[13.5px] text-[var(--color-muted)] leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none">{step.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="breeders-tools-heading"
        className="[container-type:inline-size] rounded-[clamp(10px,2cqi,24px)] overflow-hidden bg-gradient-to-br from-[#4E3B29] via-[#3D2E20] to-[#2B1F15] text-white border border-[#C79A54]/30 shadow-[0_24px_48px_-24px_rgba(43,31,21,0.55)]"
      >
        <div className="p-[clamp(10px,3.2cqi,40px)] grid grid-cols-12 gap-[clamp(8px,2.6cqi,32px)] items-start">
          <div className="col-span-5 space-y-[clamp(5px,1.6cqi,20px)] min-w-0">
            <div
              data-preserve-size
              className="inline-flex items-center gap-[clamp(3px,0.7cqi,8px)] text-[clamp(6.4px,1cqi,12px)] font-extrabold text-[#E6C891]"
            >
              <Sparkles className="w-[clamp(8px,1.2cqi,15px)] h-[clamp(8px,1.2cqi,15px)] shrink-0" aria-hidden="true" />
              <span className="truncate">{isEn ? 'FOR BREEDERS & CAMEL OWNERS' : 'لملاك الإبل والمربين'}</span>
            </div>
            <h2
              id="breeders-tools-heading"
              data-preserve-size
              className="font-display text-[clamp(9.5px,2.3cqi,28px)] font-black text-white leading-snug"
            >
              {isEn ? 'Trust Tools for Listings & Inspection' : 'أدوات ثقة للإعلان والمعاينة'}
            </h2>
            <p
              data-preserve-size
              className="text-[clamp(6.4px,1.15cqi,14px)] text-[#EFE3CE]/85 leading-snug sm:leading-relaxed"
            >
              {isEn
                ? 'Document herd details, negotiate clearly, and arrange inspection — without implying completed sales until they happen on the ground.'
                : 'وثّق تفاصيل الحلال وناقش الشروط ورتّب المعاينة — دون ادعاء مبيعات مكتملة قبل حدوثها ميدانياً.'}
            </p>
            <div className="grid grid-cols-2 gap-[clamp(4px,1cqi,12px)] pt-0.5 sm:pt-1">
              <div className="rounded-[clamp(6px,1cqi,12px)] bg-white/8 border border-white/12 p-[clamp(5px,1.2cqi,14px)]">
                <span
                  data-preserve-size
                  className="block font-display text-[clamp(9px,1.6cqi,20px)] font-black text-[#E6C891] tabular-nums leading-tight"
                >
                  {verifiedBreederCount}
                </span>
                <span
                  data-preserve-size
                  className="mt-0.5 block text-[clamp(5.6px,1cqi,12px)] text-[#EFE3CE]/80 font-semibold leading-tight"
                >
                  {isEn ? 'Verified ranch profiles' : 'ملفات مراح موثقة'}
                </span>
              </div>
              <div className="rounded-[clamp(6px,1cqi,12px)] bg-white/8 border border-white/12 p-[clamp(5px,1.2cqi,14px)]">
                <span
                  data-preserve-size
                  className="block font-display text-[clamp(9px,1.6cqi,20px)] font-black text-[#E6C891] leading-tight"
                >
                  Shouf
                </span>
                <span
                  data-preserve-size
                  className="mt-0.5 block text-[clamp(5.6px,1cqi,12px)] text-[#EFE3CE]/80 font-semibold leading-tight"
                >
                  {isEn ? 'Field inspection first' : 'معاينة ميدانية أولاً'}
                </span>
              </div>
            </div>
            <div className="pt-0.5 sm:pt-2 flex flex-nowrap items-center gap-[clamp(4px,1cqi,12px)]">
              {onNavigate && (
                <button
                  type="button"
                  data-preserve-size
                  onClick={() => onNavigate('add')}
                  className="rifad-hero-focus h-[clamp(19px,3.6cqi,44px)] inline-flex items-center justify-center gap-[clamp(2px,0.7cqi,8px)] px-[clamp(6px,1.6cqi,20px)] rounded-[clamp(5px,1cqi,12px)] bg-[#C79A54] hover:bg-[#D4AA68] text-[#1A140D] text-[clamp(6.2px,1.15cqi,14px)] font-black transition-colors cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <Plus className="w-[clamp(8px,1.3cqi,16px)] h-[clamp(8px,1.3cqi,16px)] shrink-0" aria-hidden="true" />
                  <span>{isEn ? 'Post a listing' : 'أضف إعلانك'}</span>
                </button>
              )}
              {onFilterCategory ? (
                <button
                  type="button"
                  data-preserve-size
                  onClick={() => onFilterCategory('cat_camels')}
                  className="rifad-hero-focus h-[clamp(19px,3.6cqi,44px)] inline-flex items-center justify-center gap-[clamp(2px,0.7cqi,8px)] px-[clamp(6px,1.4cqi,16px)] rounded-[clamp(5px,1cqi,12px)] bg-white/10 hover:bg-white/16 border border-white/20 text-white text-[clamp(6.2px,1.15cqi,14px)] font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{isEn ? 'Browse camels' : 'تصفح الإبل'}</span>
                  <DirArrow className="w-[clamp(7px,1.2cqi,15px)] h-[clamp(7px,1.2cqi,15px)] shrink-0" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          <div className="col-span-7 grid grid-cols-2 gap-[clamp(4px,1.2cqi,14px)] min-w-0">
            {[
              {
                icon: ShieldCheck,
                title: isEn ? 'Ranch & herd profile' : 'ملف المراح والسجل',
                body: isEn
                  ? 'Show region, vaccination notes, and lineage where available on your public seller profile.'
                  : 'اعرض المنطقة وملاحظات التحصين والنسب في ملف البائع العام عند توفرها.',
              },
              {
                icon: Scale,
                title: isEn ? 'Limit or open soum' : 'بالحد أو على السوم',
                body: isEn
                  ? 'Choose fixed price or transparent bidding with a clear offer history when enabled on a listing.'
                  : 'اختر السعر المحدد أو السوم الشفاف مع سجل عروض واضح عند تفعيله في الإعلان.',
              },
              {
                icon: PhoneCall,
                title: isEn ? 'Direct contact channels' : 'قنوات تواصل مباشرة',
                body: isEn
                  ? 'Phone, WhatsApp, and in-app chat to coordinate inspection appointments.'
                  : 'جوال وواتساب ومحادثة داخل التطبيق لتنسيق مواعيد المعاينة.',
              },
              {
                icon: Eye,
                title: isEn ? 'Shouf & Houf inspection' : 'معاينة الشوف والحوف',
                body: isEn
                  ? 'Agreements happen after on-site inspection — the platform documents the listing, not the handshake.'
                  : 'الاتفاق يتم بعد المعاينة على الطبيعة — المنصة توثّق الإعلان لا الإتمام الميداني.',
              },
              {
                icon: Award,
                title: isEn ? 'Ratings when earned' : 'تقييمات عند تحققها',
                body: isEn
                  ? 'Buyer ratings appear on profiles when real interactions produce them — never fabricated counts.'
                  : 'تظهر تقييمات المشترين على الملفات عند تحققها فعلياً — دون أرقام مبتكرة.',
              },
              {
                icon: MessageCircle,
                title: isEn ? 'Clear commission pledge' : 'إقرار عمولة شفاف',
                body: isEn
                  ? 'Published commission rules apply to real listings; illustrative samples are labeled separately.'
                  : 'قواعد العمولة المنشورة تخص الإعلانات الحقيقية؛ النماذج التوضيحية مُوسَّمة بشكل منفصل.',
              },
            ].map((tool) => {
              const ToolIcon = tool.icon;
              return (
                <div
                  key={tool.title}
                  className="rounded-[clamp(6px,1.3cqi,16px)] bg-white/[0.06] hover:bg-white/[0.1] border border-white/12 p-[clamp(5px,1.3cqi,16px)] transition-colors flex flex-row items-start gap-[clamp(4px,1.1cqi,14px)] min-w-0"
                >
                  <div
                    aria-hidden="true"
                    className="w-[clamp(16px,3.2cqi,40px)] h-[clamp(16px,3.2cqi,40px)] rounded-[clamp(4px,1cqi,12px)] bg-[#C79A54]/18 border border-[#C79A54]/35 text-[#E6C891] flex items-center justify-center shrink-0"
                  >
                    <ToolIcon className="w-[clamp(8px,1.6cqi,19px)] h-[clamp(8px,1.6cqi,19px)]" />
                  </div>
                  <div className="min-w-0">
                    <h3
                      data-preserve-size
                      className="font-display text-[clamp(6.2px,1.15cqi,14px)] font-extrabold text-white leading-tight sm:leading-snug"
                    >
                      {tool.title}
                    </h3>
                    <p
                      data-preserve-size
                      className="mt-[clamp(1px,0.35cqi,4px)] text-[clamp(5.2px,0.95cqi,12px)] text-[#EFE3CE]/78 leading-tight sm:leading-relaxed"
                    >
                      {tool.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {categorySamples.length > 0 && (
        <section aria-labelledby="breeders-category-samples-heading" className="pt-4 sm:pt-8 border-t border-[var(--color-border)] w-full min-w-0">
          <div className="max-w-3xl min-w-0">
            <h2 id="breeders-category-samples-heading" className="font-display text-[15px] sm:text-[26px] font-black text-[var(--color-ink)] leading-snug">
              {isEn ? 'Category layout samples' : 'نماذج عرض الإبل والحلال'}
            </h2>
            <p className="mt-0.5 sm:mt-1.5 text-[10.5px] sm:text-sm text-[var(--color-muted)]">
              {isEn
                ? 'Illustrative cards for camels and livestock listing layouts.'
                : 'بطاقات توضيحية لتخطيط عروض الإبل والأغنام — دون بيعات مسجّلة.'}
            </p>
          </div>
          <div className="mt-3 sm:mt-6 grid grid-cols-2 gap-2 sm:gap-5 max-w-4xl mx-auto w-full min-w-0">
            {categorySamples.map((sample) => (
              <CompactShowcaseCard
                key={sample.id}
                item={sample}
                isEn={isEn}
                text={text}
                image={image}
                formatSar={formatSar}
              />
            ))}
          </div>
        </section>
      )}

      {storyShowcase && (
        <section aria-labelledby="breeders-stories-heading" className="pt-2 sm:pt-4 w-full min-w-0">
          <div className="flex items-end justify-between gap-2 sm:gap-3 pb-2.5 sm:pb-5 border-b border-[var(--color-border)]">
            <div className="min-w-0 max-w-3xl">
              <span className="text-[9.5px] sm:text-[11px] font-extrabold tracking-[0.12em] sm:tracking-[0.14em] text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]">
                {isEn ? 'ILLUSTRATIVE QUOTE' : 'اقتباس توضيحي'}
              </span>
              <h2 id="breeders-stories-heading" className="mt-0.5 sm:mt-1 font-display text-[15px] sm:text-[26px] font-black text-[var(--color-ink)] leading-snug">
                {text(storyShowcase.title)}
              </h2>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('how')}
                className="inline-flex items-center gap-1 sm:gap-1.5 text-[10.5px] sm:text-xs font-extrabold text-[var(--color-green-ink)] dark:text-[var(--color-gold)] hover:underline cursor-pointer shrink-0 whitespace-nowrap"
              >
                <span>{isEn ? 'How verification works' : 'آلية التوثيق'}</span>
                <DirArrow size={12} className="sm:w-[14px] sm:h-[14px]" aria-hidden="true" />
              </button>
            )}
          </div>
          <blockquote className="mt-3 sm:mt-6 max-w-2xl bg-white dark:bg-[var(--color-surface)] rounded-xl sm:rounded-2xl border border-[var(--color-border)] p-3 sm:p-6 shadow-[0_6px_22px_-16px_rgba(61,46,32,0.12)]">
            <p className="text-[10px] sm:text-[11px] font-bold text-[var(--color-gold-hover)] dark:text-[var(--color-gold)] mb-1 sm:mb-2">
              {text(storyShowcase.disclosure)}
            </p>
            <p className="text-xs sm:text-sm text-[var(--color-ink)] leading-relaxed">{text(storyShowcase.body)}</p>
            <footer className="mt-2.5 pt-2 sm:mt-4 sm:pt-3 border-t border-[var(--color-border)]/80">
              <cite className="not-italic block font-display text-xs sm:text-sm font-extrabold text-[var(--color-ink)]">
                {text(storyShowcase.storyAttribution)}
              </cite>
              <span className="block text-[10.5px] sm:text-[11.5px] text-[var(--color-muted)]">{text(storyShowcase.storyRole)}</span>
            </footer>
          </blockquote>
        </section>
      )}

      <Modal
        open={Boolean(selectedDeal)}
        onClose={() => setSelectedDeal(null)}
        title={selectedDeal ? text(selectedDeal.title) : ''}
        subtitle={
          selectedDeal
            ? `${text(selectedDeal.breedLabel)} · ${text(selectedDeal.city)}`
            : undefined
        }
        size="lg"
      >
        {selectedDeal && (
          <div className="space-y-5">
            <p className="text-xs font-bold text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]">
              {text(selectedDeal.disclosure)}
            </p>
            <div className="relative h-52 rounded-xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-cream)]">
              <SafeImage
                src={resolveImageSrc(selectedDeal)}
                alt={text(selectedDeal.title)}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-3">
                <span className="block text-[11px] font-semibold text-[var(--color-muted)]">
                  {isEn ? 'Indicative price' : 'سعر استرشادي'}
                </span>
                <span className="mt-0.5 block font-display text-lg font-black text-[var(--color-gold-hover)] dark:text-[var(--color-gold)] tabular-nums">
                  {selectedDeal.illustrativePriceSar != null
                    ? `${formatSar(selectedDeal.illustrativePriceSar)} ${isEn ? 'SAR' : 'ر.س'}`
                    : '—'}
                </span>
              </div>
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-3">
                <span className="block text-[11px] font-semibold text-[var(--color-muted)]">
                  {isEn ? 'Quantity' : 'العدد'}
                </span>
                <span className="mt-0.5 block font-display text-sm font-extrabold text-[var(--color-ink)]">
                  {text(selectedDeal.headCount) || '—'}
                </span>
              </div>
              <div className="col-span-2 sm:col-span-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-3">
                <span className="block text-[11px] font-semibold text-[var(--color-muted)]">
                  {isEn ? 'Offer mode' : 'طريقة العرض'}
                </span>
                <span className="mt-0.5 block font-display text-sm font-extrabold text-[var(--color-ink)]">
                  {text(selectedDeal.saleMode)}
                </span>
              </div>
            </div>
            <p className="text-xs sm:text-[13px] text-[var(--color-muted)] leading-relaxed">{text(selectedDeal.body)}</p>
            {specLines(selectedDeal).length > 0 && (
              <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                {specLines(selectedDeal).map((spec) => (
                  <SpecBullet key={spec} label={spec} />
                ))}
              </div>
            )}
            <div className="pt-3 border-t border-[var(--color-border)] flex flex-wrap items-center justify-end gap-2.5">
              {selectedDeal.sellerUserId && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDeal(null);
                    onOpenSeller(selectedDeal.sellerUserId);
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{isEn ? 'Seller profile' : 'ملف البائع'}</span>
                  <DirArrow size={14} aria-hidden="true" />
                </button>
              )}
              {selectedDeal.listingId && onOpenListing && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDeal(null);
                    onOpenListing(selectedDeal.listingId);
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-xs sm:text-sm font-bold cursor-pointer"
                >
                  {isEn ? 'Open sample listing' : 'فتح الإعلان التوضيحي'}
                </button>
              )}
              {onFilterCategory && (
                <button
                  type="button"
                  onClick={() => {
                    const cat = (selectedDeal.kind === 'camels' ? 'cat_camels' : 'cat_sheep') as string;
                    setSelectedDeal(null);
                    onFilterCategory(cat);
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs sm:text-sm font-bold cursor-pointer"
                >
                  {isEn ? 'Browse market' : 'تصفح السوق'}
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function CompactShowcaseCard({
  item,
  isEn,
  text,
  image,
  formatSar,
}: {
  item: ShowcaseItem;
  isEn: boolean;
  text: (value: Bilingual | undefined | null, fallback?: string) => string;
  image: (ref: ImageRef | undefined | null) => ResolvedImage | null;
  formatSar: (n: number) => string;
}) {
  const src = image(item.image)?.src || item.image;
  return (
    <article className="rounded-xl sm:rounded-2xl border border-[var(--color-border)] bg-white dark:bg-[var(--color-surface)] overflow-hidden flex flex-col min-w-0">
      <div className="relative h-24 sm:h-32">
        <SafeImage src={src} alt={text(item.title)} className="h-full w-full object-cover" />
        <span className="absolute bottom-1.5 start-1.5 sm:bottom-2 sm:start-2 text-[8.5px] sm:text-[10px] font-bold bg-black/50 text-white px-1.5 py-0.5 sm:px-2 rounded-md">
          {text(item.disclosure)}
        </span>
      </div>
      <div className="p-2 sm:p-4 space-y-1 sm:space-y-1.5 min-w-0">
        <h3 className="font-display text-[11px] sm:text-sm font-extrabold line-clamp-2 leading-snug">{text(item.title)}</h3>
        <p className="text-[9.5px] sm:text-xs text-[var(--color-muted)] line-clamp-2 leading-snug">{text(item.summary)}</p>
        <p className="text-[10.5px] sm:text-xs font-bold text-[var(--color-gold-hover)] dark:text-[var(--color-gold)] tabular-nums">
          {item.illustrativePriceSar != null
            ? `${formatSar(item.illustrativePriceSar)} ${isEn ? 'SAR' : 'ر.س'}`
            : '—'}
        </p>
      </div>
    </article>
  );
}

function SpecBullet({ label }: { label: string }) {
  return (
    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink)]">
      <ShieldCheck size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}