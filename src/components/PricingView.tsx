import { useEffect, useRef, useState } from 'react';
import { InnerPageBanner } from './InnerPageBanner';
import {
  ArrowLeft,
  BadgePercent,
  Bell,
  Camera,
  Check,
  ChevronDown,
  FileText,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import type { CommissionSettings } from '../lib/commission';
import { formatPriceSar } from '../lib/format';
import { useI18n } from '../lib/i18n';
import type { PageView } from '../lib/router';
import { useCms } from '../lib/cms/context';
import { PLAN_KEYS, type BilingualList, type PlanKey } from '../lib/cms/types';
import { Modal } from './Modal';
import { usePageCopy } from './cms/CmsPublic';

interface PricingViewProps {
  isSignedIn: boolean;
  commissionSettings?: CommissionSettings | null;
  onNavigate: (page: PageView) => void;
  onNotify: (msg: string) => void;
}

type BillingCycle = 'monthly' | 'annual';

interface SelectedPlanInfo {
  id: 'pro' | 'max' | 'boost-3' | 'boost-7';
  title: string;
  priceSar: number;
  billingNote: string;
}

export function PricingView({
  isSignedIn,
  commissionSettings,
  onNavigate,
  onNotify,
}: PricingViewProps) {
  const { dir, isEn } = useI18n();
  const { docs, text } = useCms();
  const pageCopy = usePageCopy();
  const [billing, setBilling] = useState<BillingCycle>('monthly');
  const [activePlanId, setActivePlanId] = useState<'start' | 'pro' | 'max'>('pro');
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [selectedPlan, setSelectedPlan] = useState<SelectedPlanInfo | null>(null);
  const [requestNote, setRequestNote] = useState('');

  const plansSectionRef = useRef<HTMLElement | null>(null);
  const boostSectionRef = useRef<HTMLElement | null>(null);
  const bentoSectionRef = useRef<HTMLElement | null>(null);
  const [plansVisible, setPlansVisible] = useState(true);
  const [boostVisible, setBoostVisible] = useState(true);
  const [bentoVisible, setBentoVisible] = useState(true);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      setPlansVisible(true);
      setBoostVisible(true);
      setBentoVisible(true);
      return;
    }

    const observeOnce = (
      el: HTMLElement | null,
      onEnter: () => void,
      threshold = 0.08
    ): IntersectionObserver | null => {
      if (!el) return null;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            onEnter();
            obs.disconnect();
          }
        },
        { threshold }
      );
      obs.observe(el);
      return obs;
    };

    const obs1 = observeOnce(plansSectionRef.current, () => setPlansVisible(true));
    const obs2 = observeOnce(boostSectionRef.current, () => setBoostVisible(true));
    const obs3 = observeOnce(bentoSectionRef.current, () => setBentoVisible(true));

    return () => {
      obs1?.disconnect();
      obs2?.disconnect();
      obs3?.disconnect();
    };
  }, []);

  const proPrice = billing === 'monthly' ? 99 : 79;
  const maxPrice = billing === 'monthly' ? 299 : 239;
  const boost7Price = commissionSettings?.featuredWeeklyPriceSar ?? 35;
  const boost3Price = Math.max(15, Math.round(boost7Price * 0.6));
  const periodShort = isEn
    ? billing === 'monthly'
      ? '/mo'
      : '/mo · billed annually'
    : billing === 'monthly'
      ? '/ شهرياً'
      : '/ شهرياً · يدفع سنوياً';

  const toggleExpand = (id: string) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleConfirmPlanRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenTitle = selectedPlan?.title || (isEn ? 'Selected Plan' : 'الباقة المختارة');
    setSelectedPlan(null);
    setRequestNote('');
    onNotify(
      isEn
        ? `Your request for ${chosenTitle} has been recorded. Continue from your account.`
        : `تم تسجيل طلبك لـ ${chosenTitle}. يمكنك المتابعة وتفعيل الطلب من حسابك.`
    );
    onNavigate(isSignedIn ? 'dashboard' : 'login');
  };

  // Prices and entitlements stay code/subscription-owned; the CMS only controls presentation.
  const planPrices: Record<PlanKey, number> = { start: 0, pro: proPrice, max: maxPrice };
  const localizedList = (value: BilingualList) =>
    (isEn && value.en.length ? value.en : value.ar).map((entry) => text({ ar: entry, en: entry }));
  const plans = PLAN_KEYS.map((id) => ({ id, cms: docs.offerings.plans[id] }))
    .filter(({ cms }) => cms.visible)
    .sort((a, b) => a.cms.order - b.cms.order)
    .map(({ id, cms }) => ({
      id,
      name: text(cms.name),
      description: text(cms.description),
      popular: cms.recommended,
      highlightLabel: text(cms.highlightLabel),
      priceDisplay: id === 'start' ? (isEn ? 'Free' : 'مجاناً') : `${planPrices[id]}`,
      priceNumber: planPrices[id],
      coreFeatures: localizedList(cms.coreFeatures),
      extraFeatures: localizedList(cms.extraFeatures),
      ctaLabel: isSignedIn ? text(cms.ctaLabel) : text(cms.ctaLabelGuest),
    }));

  const boostPackages = [
    {
      id: 'boost-3' as const,
      title: isEn ? 'Listing Boost · 3 Days' : 'تمييز الإعلان 3 أيام',
      priceSar: boost3Price,
      desc: isEn ? '3 days of continuous spotlight' : 'تمييز وظهور متواصل لمدة 3 أيام',
    },
    {
      id: 'boost-7' as const,
      title: isEn ? 'Listing Boost · 7 Days' : 'تمييز الإعلان 7 أيام',
      priceSar: boost7Price,
      desc: isEn ? '7 days of continuous spotlight' : 'تمييز وظهور متواصل لمدة 7 أيام',
    },
  ];

  const platformFeatures = [
    { icon: Camera, title: pageCopy.text('pricing.feature1.title'), desc: pageCopy.text('pricing.feature1.desc') },
    { icon: Bell, title: pageCopy.text('pricing.feature2.title'), desc: pageCopy.text('pricing.feature2.desc') },
    { icon: SlidersHorizontal, title: pageCopy.text('pricing.feature3.title'), desc: pageCopy.text('pricing.feature3.desc') },
    { icon: FileText, title: pageCopy.text('pricing.feature4.title'), desc: pageCopy.text('pricing.feature4.desc') },
  ];

  return (
    <div dir={dir} className="flex flex-col bg-[var(--color-canvas)] transition-colors">
      {/* 1. Unified Inner Page Banner */}
      <InnerPageBanner
        pageKey="pricing"
        eyebrow={isEn ? 'Flexible Plans for Breeders & Merchants' : 'خطط مرنة للأفراد والمربين المحترفين'}
        title={isEn ? 'Our Packages' : 'باقاتنا'}
        description={
          isEn
            ? 'Choose the package that best fits your herd or farm, and accelerate your digital livestock sales right away.'
            : 'اختر الباقة الأنسب لاحتياجاتك، وضاعف مبيعات مراحك أو مزرعتك الرقمية فوراً بأدوات احترافية.'
        }
        breadcrumbs={[
          { label: isEn ? 'Home' : 'الرئيسية', onClick: () => onNavigate('home') },
          { label: isEn ? 'Pricing & Plans' : 'الباقات والأسعار' },
        ]}
      />

      <div className="[container-type:inline-size] mx-auto w-full max-w-7xl px-[clamp(8px,3.2cqi,48px)] py-[clamp(14px,3cqi,40px)] space-y-[clamp(20px,6.5cqi,96px)]">
        {/* 2. Billing Toggle + 3 Interactive Plan Cards */}
        <section
          ref={plansSectionRef}
          aria-label={isEn ? 'Membership Plans' : 'باقات العضوية'}
          className="w-full flex flex-col items-center"
        >
          {/* Monthly / Annual Segmented Toggle */}
          <div
            role="tablist"
            aria-label={isEn ? 'Billing cycle' : 'دورة الفوترة'}
            className="relative inline-flex items-center p-[clamp(2px,0.4cqi,4px)] bg-[var(--color-cream)] border border-[var(--color-border)] rounded-[clamp(6px,1cqi,12px)] mb-[clamp(12px,3.6cqi,48px)]"
          >
            <button
              type="button"
              data-preserve-size
              role="tab"
              aria-selected={billing === 'monthly'}
              onClick={() => setBilling('monthly')}
              className={`rifad-hero-focus relative min-w-[clamp(56px,9cqi,112px)] h-[clamp(24px,3.2cqi,38px)] px-[clamp(8px,1.6cqi,20px)] text-[clamp(9px,1.15cqi,14px)] font-bold rounded-[clamp(4px,0.7cqi,8px)] transition-all duration-200 active:scale-[0.97] cursor-pointer whitespace-nowrap ${
                billing === 'monthly'
                  ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              {isEn ? 'Monthly' : 'شهري'}
            </button>
            <button
              type="button"
              data-preserve-size
              role="tab"
              aria-selected={billing === 'annual'}
              onClick={() => setBilling('annual')}
              className={`rifad-hero-focus relative min-w-[clamp(78px,12.5cqi,156px)] h-[clamp(24px,3.2cqi,38px)] px-[clamp(8px,1.6cqi,20px)] text-[clamp(9px,1.15cqi,14px)] font-bold rounded-[clamp(4px,0.7cqi,8px)] transition-all duration-200 active:scale-[0.97] flex items-center justify-center gap-[clamp(3px,0.6cqi,8px)] cursor-pointer whitespace-nowrap ${
                billing === 'annual'
                  ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              <span>{isEn ? 'Annual' : 'سنوي'}</span>
              <span
                data-preserve-size
                className="text-[clamp(7px,0.85cqi,10px)] bg-[var(--color-green)] text-white px-[clamp(4px,0.6cqi,8px)] py-[1px] rounded font-extrabold"
              >
                {isEn ? 'Save 20%' : 'أوفر'}
              </span>
            </button>
          </div>

          {/* 3-Column Pricing Cards Grid — mirrors desktop 3-col proportionally on mobile */}
          <div className="grid grid-cols-3 gap-[clamp(6px,2.4cqi,40px)] w-full items-stretch pt-0.5 sm:pt-2">
            {plans.map((plan, idx) => {
              const isExpanded = Boolean(expandedCards[plan.id]);
              const isSelected = activePlanId === plan.id;
              return (
                <article
                  key={plan.id}
                  onClick={() => setActivePlanId(plan.id)}
                  style={{ transitionDelay: plansVisible ? `${idx * 75}ms` : '0ms' }}
                  className={`[container-type:inline-size] mirbah-pkg-card rifad-card-hover group relative flex flex-col overflow-hidden rounded-[clamp(8px,4.5cqi,16px)] bg-[var(--color-surface)] p-[clamp(7px,7.5cqi,32px)] cursor-pointer min-w-0 ${
                    plansVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  } ${
                    isSelected
                      ? 'border border-[#C79A54] ring-1 ring-[#C79A54] shadow-[0_14px_30px_-16px_rgba(78,59,41,0.22)]'
                      : plan.popular
                        ? 'border border-[#7A582B]/70 dark:border-[#C79A54]/70 shadow-[0_12px_28px_-18px_rgba(78,59,41,0.2)]'
                        : 'border border-[var(--color-border)] shadow-xs'
                  }`}
                >
                  {plan.popular && (
                    <span
                      aria-hidden="true"
                      className="mirbah-featured-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[var(--color-gold)]/10 to-transparent"
                    />
                  )}

                  <div className="flex items-center justify-between gap-[clamp(3px,2cqi,8px)] mb-[clamp(4px,3.2cqi,12px)] min-h-[clamp(14px,7cqi,26px)]">
                    {plan.popular ? (
                      <span
                        data-preserve-size
                        className="inline-flex w-fit items-center rounded bg-[var(--color-green)] py-[clamp(1px,1cqi,4px)] px-[clamp(4px,2.5cqi,10px)] text-[clamp(6px,3cqi,11px)] font-extrabold text-white tracking-wide whitespace-nowrap"
                      >
                        {plan.highlightLabel || (isEn ? 'Popular' : 'الأكثر طلباً')}
                      </span>
                    ) : (
                      <span
                        data-preserve-size
                        className="text-[clamp(6px,3cqi,11px)] font-bold text-[var(--color-muted)] truncate"
                      >
                        {plan.highlightLabel || (isEn ? 'RIFAD Tier' : 'عضوية رِفاد')}
                      </span>
                    )}

                    {isSelected && (
                      <span className="inline-flex h-[clamp(13px,6.5cqi,24px)] w-[clamp(13px,6.5cqi,24px)] items-center justify-center rounded-full bg-[var(--color-gold)] text-[#1A140D] shadow-xs shrink-0">
                        <Check strokeWidth={3} className="w-[clamp(7px,3.6cqi,12px)] h-[clamp(7px,3.6cqi,12px)]" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <div className="flex-1 flex flex-col min-w-0">
                    <div className="flex flex-col items-start gap-0 min-w-0">
                      <div className="min-w-0 w-full">
                        <h2
                          data-preserve-size
                          className="font-display text-[clamp(8.5px,5.6cqi,20px)] font-extrabold text-[var(--color-ink)] leading-tight"
                        >
                          <button
                            type="button"
                            data-preserve-size
                            aria-pressed={isSelected}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActivePlanId(plan.id);
                            }}
                            className="text-start cursor-pointer focus-visible:outline-none focus-visible:underline"
                          >
                            {plan.name}
                          </button>
                        </h2>
                        {plan.description && (
                          <p
                            data-preserve-size
                            className="mt-[clamp(2px,2cqi,8px)] text-[clamp(6.5px,3.6cqi,14px)] leading-snug sm:leading-relaxed text-[var(--color-muted)] line-clamp-3"
                          >
                            {plan.description}
                          </p>
                        )}
                      </div>

                      <div
                        key={`${plan.id}-${billing}`}
                        className="mirbah-price-swap mt-[clamp(5px,4.2cqi,16px)] flex flex-col items-start shrink-0"
                      >
                        <div
                          data-preserve-size
                          className="flex items-baseline gap-[clamp(2px,1.2cqi,4px)] text-[clamp(12px,9.2cqi,36px)] font-extrabold text-[var(--color-ink)] tabular-nums leading-none"
                        >
                          {plan.priceNumber === 0 ? (
                            <span>{plan.priceDisplay}</span>
                          ) : (
                            <>
                              <span>{plan.priceDisplay}</span>
                              <span
                                data-preserve-size
                                className="text-[clamp(7px,4.4cqi,18px)] font-extrabold text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]"
                              >
                                {isEn ? 'SAR' : 'ر.س'}
                              </span>
                            </>
                          )}
                        </div>
                        {plan.priceNumber > 0 && (
                          <span
                            data-preserve-size
                            className="mt-[clamp(1px,1cqi,4px)] text-[clamp(6.5px,3.5cqi,14px)] font-medium text-[var(--color-muted)] whitespace-nowrap"
                          >
                            {periodShort}
                          </span>
                        )}
                        {plan.priceNumber > 0 && billing === 'annual' && (
                          <p
                            data-preserve-size
                            className="mt-[clamp(1px,0.8cqi,2px)] text-[clamp(6px,3cqi,12px)] font-semibold text-[var(--color-green-ink)]"
                          >
                            {isEn ? '20% off' : 'خصم 20%'}
                          </p>
                        )}
                      </div>
                    </div>

                    <ul role="list" className="mt-[clamp(6px,5cqi,24px)] space-y-[clamp(3px,2.8cqi,12px)] flex-1 min-w-0">
                      {plan.coreFeatures.map((feat) => (
                        <li
                          key={feat}
                          data-preserve-size
                          className="flex items-start gap-[clamp(3px,2cqi,8px)] text-[clamp(6.5px,3.6cqi,14px)]"
                        >
                          <Check
                            strokeWidth={2.5}
                            className="text-[var(--color-green-ink)] shrink-0 mt-[1px] w-[clamp(8px,4.2cqi,16px)] h-[clamp(8px,4.2cqi,16px)]"
                            aria-hidden="true"
                          />
                          <span className="text-[var(--color-ink)]/85 font-medium leading-snug">
                            {feat}
                          </span>
                        </li>
                      ))}

                      {isExpanded &&
                        plan.extraFeatures.map((feat) => (
                          <li
                            key={feat}
                            data-preserve-size
                            className="mirbah-reveal-item flex items-start gap-[clamp(3px,2cqi,8px)] text-[clamp(6.5px,3.6cqi,14px)]"
                          >
                            <Check
                              strokeWidth={2.5}
                              className="text-[var(--color-gold-hover)] dark:text-[var(--color-gold)] shrink-0 mt-[1px] w-[clamp(8px,4.2cqi,16px)] h-[clamp(8px,4.2cqi,16px)]"
                              aria-hidden="true"
                            />
                            <span className="text-[var(--color-muted)] font-medium leading-snug">
                              {feat}
                            </span>
                          </li>
                        ))}
                    </ul>

                    <button
                      type="button"
                      data-preserve-size
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleExpand(plan.id);
                      }}
                      aria-expanded={isExpanded}
                      className="rifad-hero-focus mt-[clamp(6px,4.5cqi,20px)] flex items-center justify-center w-full h-[clamp(20px,10cqi,38px)] px-[clamp(4px,2.5cqi,12px)] bg-[var(--color-cream)] hover:bg-[var(--color-cream-hover)] rounded-[clamp(4px,2cqi,8px)] gap-[clamp(2px,1.4cqi,6px)] text-[clamp(6px,3cqi,12px)] font-bold text-[var(--color-ink)] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span className="truncate">
                        {isExpanded
                          ? isEn
                            ? 'Hide extras'
                            : 'إخفاء المزايا'
                          : isEn
                            ? `More (${plan.extraFeatures.length})`
                            : `كل المزايا (${plan.extraFeatures.length})`}
                      </span>
                      <ChevronDown
                        className={`shrink-0 w-[clamp(8px,3.6cqi,13px)] h-[clamp(8px,3.6cqi,13px)] transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <button
                    type="button"
                    data-preserve-size
                    onClick={(e) => {
                      e.stopPropagation();
                      setActivePlanId(plan.id);
                      if (plan.id === 'start') {
                        onNavigate(isSignedIn ? 'add' : 'login');
                        return;
                      }
                      setSelectedPlan({
                        id: plan.id,
                        title: plan.name,
                        priceSar: plan.priceNumber,
                        billingNote:
                          billing === 'monthly'
                            ? isEn
                              ? 'Monthly plan'
                              : 'اشتراك شهري'
                            : isEn
                              ? 'Annual plan'
                              : 'اشتراك سنوي',
                      });
                    }}
                    className={`rifad-hero-focus mt-[clamp(5px,4.5cqi,24px)] w-full h-[clamp(22px,11.5cqi,46px)] px-[clamp(6px,4cqi,24px)] rounded-[clamp(5px,3cqi,12px)] text-center font-bold text-[clamp(6.8px,3.9cqi,15px)] transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer whitespace-nowrap truncate ${
                      plan.popular || isSelected
                        ? 'bg-[var(--color-green)] text-white hover:bg-[var(--color-green-hover)] shadow-sm'
                        : 'bg-[var(--color-cream)] text-[var(--color-green-ink)] hover:bg-[var(--color-green)] hover:text-white'
                    }`}
                  >
                    {plan.ctaLabel}
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* 3. Boost Packages Section */}
        <section
          ref={boostSectionRef}
          id="boost-paketleri"
          aria-labelledby="boost-heading"
          className="scroll-mt-24"
        >
          <div className="mx-auto mb-3.5 sm:mb-8 max-w-2xl text-center">
            <p className="mb-1 sm:mb-2 text-[9.5px] sm:text-xs font-extrabold tracking-[0.14em] text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]">
              {pageCopy.text('pricing.boost.eyebrow')}
            </p>
            <h2
              id="boost-heading"
              className="font-display text-[17.5px] font-extrabold tracking-tight text-[var(--color-ink)] sm:text-4xl text-balance"
            >
              {pageCopy.text('pricing.boost.title')}
            </h2>
            <p className="mt-1 sm:mt-4 text-[11.5px] sm:text-[15px] leading-snug sm:leading-relaxed text-[var(--color-muted)]">
              {pageCopy.text('pricing.boost.description')}
            </p>
          </div>

          <div className="mx-auto grid max-w-3xl grid-cols-2 gap-2 sm:gap-5">
            {boostPackages.map((boost, idx) => (
              <div
                key={boost.id}
                onClick={() =>
                  setSelectedPlan({
                    id: boost.id,
                    title: boost.title,
                    priceSar: boost.priceSar,
                    billingNote: isEn ? 'One-time boost credit' : 'رصيد تمييز لمرة واحدة',
                  })
                }
                style={{ transitionDelay: boostVisible ? `${idx * 100}ms` : '0ms' }}
                className={`group relative overflow-hidden rounded-xl sm:rounded-2xl border border-[var(--color-border)]/75 bg-[var(--color-surface)] p-2.5 sm:p-6 shadow-sm cursor-pointer motion-safe:transition-all motion-safe:duration-300 hover:-translate-y-1.5 hover:border-[var(--color-gold)] hover:shadow-[0_18px_36px_-16px_rgba(61,46,32,0.25)] active:scale-[0.985] ${
                  boostVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                {boost.id === 'boost-7' && (
                  <span
                    aria-hidden="true"
                    className="mirbah-featured-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[var(--color-gold)]/12 to-transparent"
                  />
                )}
                <div className="relative flex flex-col h-full">
                  <div className="flex items-start justify-between gap-1.5 sm:gap-2">
                    <h3 className="font-display text-[12px] sm:text-lg font-extrabold leading-snug text-[var(--color-ink)] group-hover:text-[var(--color-green-ink)] transition-colors">
                      {boost.title}
                    </h3>
                    <span className="flex h-6 w-6 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-md sm:rounded-lg bg-[var(--color-cream)] transition-transform duration-200 group-hover:scale-110 group-hover:rotate-6">
                      <Zap size={13} className="text-[var(--color-gold-hover)] dark:text-[var(--color-gold)] sm:w-[17px] sm:h-[17px]" aria-hidden="true" />
                    </span>
                  </div>

                  <div className="mt-1.5 sm:mt-4 text-[17px] sm:text-3xl font-extrabold tracking-tight text-[var(--color-green-ink)] tabular-nums">
                    {formatPriceSar(boost.priceSar)}
                  </div>

                  <div className="mt-1 sm:mt-3 flex items-start gap-1 sm:gap-2 text-[10px] sm:text-[14px] font-medium text-[var(--color-muted)] leading-snug">
                    <Check size={12} className="text-[var(--color-green-ink)] shrink-0 mt-0.5 sm:w-[15px] sm:h-[15px]" aria-hidden="true" />
                    <span>{boost.desc}</span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPlan({
                        id: boost.id,
                        title: boost.title,
                        priceSar: boost.priceSar,
                        billingNote: isEn ? 'One-time boost credit' : 'رصيد تمييز لمرة واحدة',
                      });
                    }}
                    className="mt-auto pt-2.5 sm:pt-0 inline-flex w-full"
                  >
                    <span className="mt-0 sm:mt-5 inline-flex w-full min-h-[30px] sm:min-h-[44px] items-center justify-center rounded-lg sm:rounded-xl bg-[var(--color-green)] px-2 sm:px-4 text-[11px] sm:text-sm font-bold text-white transition-all duration-200 group-hover:bg-[var(--color-green-hover)] hover:shadow-md active:scale-[0.98] whitespace-nowrap">
                      {pageCopy.text('pricing.boost.cta')}
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3.5 sm:mt-6 flex flex-col items-center gap-1.5 sm:gap-2 text-center">
            <p className="text-[11px] sm:text-[13px] text-[var(--color-muted)]">
              {pageCopy.text('pricing.boost.footnote')}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('commission')}
              className="group inline-flex items-center gap-1 sm:gap-1.5 text-[10.5px] sm:text-[12px] font-bold text-[var(--color-green-ink)] hover:underline cursor-pointer"
            >
              <BadgePercent size={13} aria-hidden="true" className="shrink-0 sm:w-[14px] sm:h-[14px]" />
              <span>
                {isEn
                  ? `Platform sale fee: ${commissionSettings?.commissionRatePercent ?? 1}% after completed sale only — Platform Fee Calculator & Payment`
                  : `عمولة المنصة بعد البيع الفعلي فقط: ${commissionSettings?.commissionRatePercent ?? 1}% — حساب وسداد رسوم المنصة`}
              </span>
              <ArrowLeft
                size={12}
                className="shrink-0 ltr:rotate-180 transition-transform duration-200 group-hover:translate-x-[-3px] ltr:group-hover:translate-x-[3px] sm:w-[13px] sm:h-[13px]"
                aria-hidden="true"
              />
            </button>
          </div>
        </section>

        {/* 4. Bento Feature Showcase */}
        <section
          ref={bentoSectionRef}
          aria-labelledby="privileges-bento-heading"
          className="[container-type:inline-size] grid grid-cols-3 gap-x-[clamp(10px,2.6cqi,32px)] gap-y-[clamp(10px,3cqi,48px)] bg-[var(--color-cream)]/65 p-[clamp(10px,3.8cqi,48px)] rounded-[clamp(10px,2cqi,24px)] border border-[var(--color-border)]"
        >
          <div className="min-w-0">
            <p
              data-preserve-size
              className="text-[clamp(7px,1.15cqi,14px)] font-extrabold tracking-wide text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]"
            >
              {pageCopy.text('pricing.features.eyebrow')}
            </p>
            <h2
              id="privileges-bento-heading"
              data-preserve-size
              className="mt-[clamp(3px,0.7cqi,8px)] font-display text-[clamp(10px,2.9cqi,36px)] font-extrabold tracking-tight text-[var(--color-ink)] leading-tight text-balance"
            >
              {pageCopy.override('pricing.features.title') ||
                (isEn ? (
                  <>
                    All Your Needs <br />
                    In One Place
                  </>
                ) : (
                  <>
                    كل احتياجاتك <br />
                    في مكان واحد
                  </>
                ))}
            </h2>
            <p
              data-preserve-size
              className="mt-[clamp(3px,1.4cqi,20px)] text-[clamp(6.8px,1.2cqi,15px)] leading-snug sm:leading-relaxed text-[var(--color-muted)]"
            >
              {pageCopy.text('pricing.features.description')}
            </p>
          </div>

          <ul className="col-span-2 grid grid-cols-2 gap-x-[clamp(8px,2.5cqi,32px)] gap-y-[clamp(8px,2.5cqi,32px)] leading-7 list-none p-0 m-0 min-w-0">
            {platformFeatures.map((item, idx) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.title}
                  style={{ transitionDelay: bentoVisible ? `${idx * 80}ms` : '0ms' }}
                  className={`group relative flex flex-row items-start gap-[clamp(5px,1.1cqi,14px)] rounded-[clamp(6px,1.2cqi,16px)] p-[clamp(2px,0.5cqi,8px)] transition-all duration-300 hover:bg-[var(--color-surface)]/80 hover:-translate-y-0.5 min-w-0 ${
                    bentoVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-[clamp(18px,3.2cqi,40px)] w-[clamp(18px,3.2cqi,40px)] shrink-0 items-center justify-center rounded-[clamp(5px,1cqi,12px)] bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-green-ink)] transition-all duration-200 group-hover:scale-105 group-hover:border-[var(--color-gold)]"
                  >
                    <Icon className="w-[clamp(9px,1.5cqi,18px)] h-[clamp(9px,1.5cqi,18px)]" />
                  </span>
                  <div className="min-w-0">
                    <p
                      data-preserve-size
                      className="font-display font-bold text-[var(--color-ink)] text-[clamp(7.5px,1.2cqi,15px)] leading-snug group-hover:text-[var(--color-green-ink)] transition-colors"
                    >
                      {item.title}
                    </p>
                    <p
                      data-preserve-size
                      className="mt-[clamp(1px,0.4cqi,6px)] text-[clamp(6.3px,1.1cqi,14px)] text-[var(--color-muted)] leading-snug sm:leading-relaxed"
                    >
                      {item.desc}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* Plan / Boost Inquiry Modal */}
      <Modal
        open={Boolean(selectedPlan)}
        onClose={() => setSelectedPlan(null)}
        title={selectedPlan ? (isEn ? `Request ${selectedPlan.title}` : `طلب تفعيل ${selectedPlan.title}`) : ''}
        subtitle={
          selectedPlan
            ? `${formatPriceSar(selectedPlan.priceSar)} · ${selectedPlan.billingNote}`
            : undefined
        }
      >
        {selectedPlan && (
          <form onSubmit={handleConfirmPlanRequest} className="space-y-4">
            <p className="text-sm text-[var(--color-muted)] leading-relaxed">
              {isEn
                ? 'Paid packages and boosts are activated after confirming your account from your dashboard to ensure marketplace trust.'
                : 'تُفعّل الباقات ورصيد التمييز عبر حسابك بعد تأكيد بيانات المراح لضمان موثوقية الإعلانات في السوق.'}
            </p>
            <div>
              <label
                htmlFor="plan-request-note"
                className="block text-xs font-bold text-[var(--color-ink)] mb-1.5"
              >
                {isEn ? 'Additional Notes (Optional)' : 'ملاحظات إضافية (اختياري)'}
              </label>
              <textarea
                id="plan-request-note"
                rows={3}
                value={requestNote}
                onChange={(e) => setRequestNote(e.target.value)}
                placeholder={
                  isEn
                    ? 'E.g. farm name, expected monthly listings...'
                    : 'مثال: اسم المراح، عدد الرؤوس أو الإعلانات المتوقعة...'
                }
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-green-ink)]"
              />
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="min-h-[42px] px-4 rounded-xl border border-[var(--color-border)] text-sm font-semibold text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
              >
                {isEn ? 'Cancel' : 'إلغاء'}
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] text-white text-sm font-bold cursor-pointer"
              >
                {isSignedIn
                  ? isEn
                    ? 'Continue to Dashboard'
                    : 'متابعة إلى لوحة حسابي'
                  : isEn
                    ? 'Sign In to Continue'
                    : 'تسجيل الدخول للمتابعة'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
