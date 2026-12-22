import { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BadgePercent,
  BookOpen,
  Calculator,
  CalendarClock,
  CheckCircle2,
  Headphones,
  Layers,
  MapPin,
  MessageSquare,
  PlusCircle,
  Scale,
  Send,
  ShieldCheck,
  Truck,
  Wheat,
} from 'lucide-react';
import { api } from '../lib/api';
import {
  isValidSaudiMobile,
  normalizeSaudiPhoneDigits,
  SAUDI_REGIONS_13,
  SERVICE_PARTNER_TYPES,
} from '../lib/marketplace-tools';
import type { PageView } from '../lib/router';
import { useI18n } from '../lib/i18n';
import { useCms, useCmsNavigate } from '../lib/cms/context';
import { pickList } from '../lib/cms/runtime';
import type { ServiceIconKey } from '../lib/cms/types';
import { DynamicHeroBanner } from './DynamicHeroBanner';
import { usePageCopy } from './cms/CmsPublic';

interface ServicesViewProps {
  onNavigate: (page: PageView) => void;
  onContactSupport: () => void;
  onNotify: (msg: string) => void;
}

type AudienceFilter = 'all' | 'buy' | 'sell' | 'breed';

interface ServiceItem {
  id: string;
  kicker?: string;
  title: string;
  subtitle: string;
  points: string[];
  audiences: Array<'buy' | 'sell' | 'breed'>;
  ctaLabel: string;
  target: string;
  icon: typeof PlusCircle;
}

const SERVICE_ICONS: Record<ServiceIconKey, typeof PlusCircle> = {
  scale: Scale,
  calendar: CalendarClock,
  calculator: Calculator,
  wheat: Wheat,
  truck: Truck,
  book: BookOpen,
  badge: BadgeCheck,
  plus: PlusCircle,
};

const JOURNEY_STEPS = [
  {
    num: '01',
    title: 'ابحث وقارن',
    body: 'حدّد السلالة والمنطقة والغرض وقارن بين الإعلانات والمواصفات ومؤشر الأسعار.',
  },
  {
    num: '02',
    title: 'عاين وتأكد',
    body: 'راجع الصور والفيديو، اطّلع على حالة التحصين، وتواصل مباشرة مع المربي للاستفسار.',
  },
  {
    num: '03',
    title: 'اتفق وأتمّ',
    body: 'قدّم عرض السعر أو اطلب خدمة النقل والفحص البيطري المرافقة لإتمام صفقتك باطمئنان.',
  },
];

export function ServicesView({ onNavigate, onContactSupport, onNotify }: ServicesViewProps) {
  const [audience, setAudience] = useState<AudienceFilter>('all');
  const { lang } = useI18n();
  const { docs, text } = useCms();
  const cmsNavigate = useCmsNavigate();
  const pageCopy = usePageCopy();
  const journeySteps = JOURNEY_STEPS.map((step, index) => ({
    ...step,
    title: pageCopy.text(`services.journey.step${index + 1}.title`),
    body: pageCopy.text(`services.journey.step${index + 1}.body`),
  }));
  const SERVICES_CATALOG: ServiceItem[] = docs.offerings.services
    .filter((service) => service.visible)
    .map((service) => ({
      id: service.id,
      kicker: text(service.kicker) || undefined,
      title: text(service.title),
      subtitle: text(service.description),
      points: pickList(service.points, lang).map((point) => text({ ar: point, en: point })),
      audiences: service.audiences,
      ctaLabel: text(service.ctaLabel),
      target: service.target,
      icon: SERVICE_ICONS[service.icon] || PlusCircle,
    }));

  const [serviceType, setServiceType] = useState<string>(SERVICE_PARTNER_TYPES[0]);
  const [region, setRegion] = useState<string>(SAUDI_REGIONS_13[0]);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<{
    referenceId: string;
    serviceType: string;
    region: string;
  } | null>(null);

  const visibleServices =
    audience === 'all'
      ? SERVICES_CATALOG
      : SERVICES_CATALOG.filter((s) => s.audiences.includes(audience));

  const filterTabs: Array<{ id: AudienceFilter; label: string; count: number }> = [
    { id: 'all', label: 'الكل', count: SERVICES_CATALOG.length },
    {
      id: 'buy',
      label: 'للمشتري',
      count: SERVICES_CATALOG.filter((s) => s.audiences.includes('buy')).length,
    },
    {
      id: 'sell',
      label: 'للبائع',
      count: SERVICES_CATALOG.filter((s) => s.audiences.includes('sell')).length,
    },
    {
      id: 'breed',
      label: 'للمربي',
      count: SERVICES_CATALOG.filter((s) => s.audiences.includes('breed')).length,
    },
  ];

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanPhone = normalizeSaudiPhoneDigits(phone);
    if (!isValidSaudiMobile(cleanPhone)) {
      setFormError('أدخل رقم جوال سعودي صحيح يبدأ بـ 05 ويتكون من 10 أرقام');
      return;
    }
    if (details.trim().length < 6) {
      setFormError('يرجى كتابة تفاصيل الطلب (6 أحرف على الأقل)');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitServiceRequest({
        serviceType,
        region,
        phone: cleanPhone,
        name: name.trim() || undefined,
        details: details.trim(),
      });
      setSubmittedRef({
        referenceId: res.referenceId,
        serviceType: res.serviceType,
        region: res.region,
      });
      setPhone('');
      setName('');
      setDetails('');
      onNotify(`تم تسجيل طلب الخدمة برقم مرجعي ${res.referenceId}`);
    } catch (err: any) {
      setFormError(err?.message || 'تعذر إرسال الطلب، حاول مرة أخرى');
    } finally {
      setSubmitting(false);
    }
  };

  const selectServiceAndScroll = (targetType: string) => {
    setServiceType(targetType);
    const el = document.getElementById('service-request');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-[var(--color-canvas)] transition-colors">
      <DynamicHeroBanner
        pageKey="services"
        variant="emerald-royal"
          breadcrumbs={[
            { label: 'الرئيسية', onClick: () => onNavigate('home') },
            { label: 'الخدمات والأدوات' },
          ]}
          contextLabel="تغطية 13 منطقة إدارية"
          stats={[
            {
              label: 'أدوات وخدمات',
              value: SERVICES_CATALOG.length.toLocaleString('en-US'),
              accent: true,
            },
            {
              label: 'مناطق التغطية',
              value: SAUDI_REGIONS_13.length.toLocaleString('en-US'),
            },
            {
              label: 'مسارات الطلب',
              value: SERVICE_PARTNER_TYPES.length.toLocaleString('en-US'),
            },
          ]}
          actions={
            <>
              <a
                href="#service-request"
                className="min-h-[34px] sm:min-h-[40px] px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] text-white text-[11px] sm:text-sm font-extrabold inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap transition-colors shadow-xs"
              >
                <span>اطلب خدمة نقل أو فحص</span>
                <ArrowLeft size={13} className="sm:w-[15px] sm:h-[15px] shrink-0" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => onNavigate('weights')}
                className="min-h-[34px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-[var(--color-surface)] hover:bg-[var(--color-surface-warm)] border border-[var(--color-border)]/45 text-[var(--color-ink)] hover:text-[var(--color-green-ink)] text-[11px] sm:text-sm font-bold inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap transition-colors shadow-xs cursor-pointer"
              >
                <Scale size={13} className="text-[var(--color-gold-hover)] dark:text-[var(--color-gold)] sm:w-[15px] sm:h-[15px] shrink-0" aria-hidden="true" />
                <span>حاسبة الوزن الذكية</span>
              </button>
            </>
          }
          visual={
            <div className="flex flex-col justify-between h-full gap-3">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/15">
                <span className="text-xs font-extrabold text-white">
                  مجهّز مسار الخدمة الميدانية
                </span>
                <select
                  aria-label="اختيار منطقة الخدمة"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="px-2 py-1 rounded-lg bg-white/[0.08] border border-white/20 text-[11px] font-bold text-[#F3E8D3] focus:outline-none focus:border-[#C79A54] cursor-pointer"
                >
                  {SAUDI_REGIONS_13.map((r) => (
                    <option key={r} value={r} className="bg-[#3D2E20] text-white">
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                {SERVICE_PARTNER_TYPES.slice(0, 3).map((srvType, idx) => {
                  const selected = serviceType === srvType;
                  const NodeIcon = idx === 0 ? Truck : idx === 1 ? ShieldCheck : Layers;
                  return (
                    <button
                      key={srvType}
                      type="button"
                      onClick={() => selectServiceAndScroll(srvType)}
                      className={`w-full p-2.5 rounded-xl border text-start flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#F3E8D3] text-[#1A140D] border-[#C79A54]'
                          : 'bg-white/[0.06] border-white/15 text-white hover:border-[#E4D1AB]/65'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            selected
                              ? 'bg-[#3D2E20] text-[#E4D1AB]'
                              : 'bg-white/[0.08] border border-white/15 text-[#E4D1AB]'
                          }`}
                        >
                          <NodeIcon size={16} aria-hidden="true" />
                        </span>
                        <span className="text-xs font-bold truncate">{srvType}</span>
                      </span>
                      <ArrowLeft
                        size={14}
                        className={selected ? 'text-[#3D2E20] shrink-0' : 'text-[#E4D1AB] shrink-0'}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          }
          interactiveDock={
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[var(--color-muted)] font-semibold">
                المسار المحدد حالياً:{' '}
                <strong className="text-[var(--color-green-ink)] dark:text-[#C79A54]">
                  {serviceType}
                </strong>{' '}
                · {region}
              </span>
              <a
                href="#service-request"
                className="text-xs font-bold text-[var(--color-green-ink)] hover:underline inline-flex items-center gap-1"
              >
                <span>إرسال طلب الخدمة</span>
                <ArrowLeft size={13} aria-hidden="true" />
              </a>
            </div>
          }
        />

      {/* Catalog Section with Audience Filter Tabs */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3.5 sm:py-9 space-y-3 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
          <div>
            <h2 className="font-display text-[16.5px] sm:text-2xl font-extrabold text-[var(--color-ink)] leading-snug">
              {pageCopy.text('services.catalog.title')}
            </h2>
            <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-sm text-[var(--color-muted)]">
              {pageCopy.text('services.catalog.subtitle')}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="تصفية الخدمات حسب الفئة"
            className="inline-flex items-center gap-0.5 sm:gap-1 p-0.5 sm:p-1 rounded-lg sm:rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] overflow-x-auto no-scrollbar max-w-full"
          >
            {filterTabs.map((tab) => {
              const active = audience === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setAudience(tab.id)}
                  className={`flex-1 sm:flex-none min-h-[28px] sm:min-h-[40px] px-2 sm:px-3.5 py-1 sm:py-1.5 rounded-md sm:rounded-lg text-[10.5px] sm:text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                    active
                      ? 'bg-[var(--color-green)] text-white'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="[container-type:inline-size] grid grid-cols-3 gap-[clamp(5px,1.6cqi,20px)]">
          {visibleServices.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.id}
                className="[container-type:inline-size] rifad-card-hover bg-[var(--color-surface)] rounded-[clamp(7px,4cqi,16px)] border border-[var(--color-border)] p-[clamp(6px,6.2cqi,24px)] flex flex-col justify-between gap-[clamp(6px,5cqi,20px)] shadow-[0_2px_12px_-8px_rgba(61,46,32,0.12)] min-w-0"
              >
                <div className="space-y-[clamp(4px,3.2cqi,12px)] min-w-0">
                  <div className="flex flex-col items-start gap-[clamp(3px,2.5cqi,10px)]">
                    <div className="w-[clamp(18px,11.5cqi,44px)] h-[clamp(18px,11.5cqi,44px)] rounded-[clamp(5px,3cqi,12px)] bg-[var(--color-cream)] border border-[var(--color-border)] text-[var(--color-green-ink)] flex items-center justify-center shrink-0">
                      <Icon className="w-[clamp(10px,5.5cqi,21px)] h-[clamp(10px,5.5cqi,21px)]" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 w-full">
                      {item.kicker && (
                        <p
                          data-preserve-size
                          className="text-[clamp(5.8px,2.9cqi,11px)] font-bold text-[var(--color-gold-hover)] dark:text-[var(--color-gold)] mb-[clamp(1px,1cqi,4px)] leading-tight truncate"
                        >
                          {item.kicker}
                        </p>
                      )}
                      <h3
                        data-preserve-size
                        className="font-display text-[clamp(7.5px,4.8cqi,18px)] font-extrabold text-[var(--color-ink)] leading-snug"
                      >
                        {item.title}
                      </h3>
                      <p
                        data-preserve-size
                        className="mt-[clamp(1px,1.5cqi,6px)] text-[clamp(6px,3.6cqi,14px)] text-[var(--color-muted)] leading-snug sm:leading-relaxed line-clamp-3"
                      >
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ul className="space-y-[clamp(2px,1.6cqi,6px)] pt-[clamp(1px,1cqi,4px)] text-[clamp(6px,3.2cqi,12px)] font-medium text-[var(--color-ink)]">
                    {item.points.map((pt) => (
                      <li key={pt} data-preserve-size className="flex items-start gap-[clamp(2px,2cqi,8px)]">
                        <CheckCircle2
                          className="text-[var(--color-green-ink)] shrink-0 mt-[1px] w-[clamp(7px,3.8cqi,15px)] h-[clamp(7px,3.8cqi,15px)]"
                          aria-hidden="true"
                        />
                        <span className="leading-snug">{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  data-preserve-size
                  onClick={() => cmsNavigate(item.target)}
                  className="rifad-hero-focus h-[clamp(20px,10.5cqi,42px)] w-full px-[clamp(5px,4cqi,16px)] rounded-[clamp(5px,3cqi,12px)] border border-[var(--color-green-ink)]/30 bg-[var(--color-cream)]/60 hover:bg-[var(--color-green)] hover:text-white hover:border-[var(--color-green)] text-[var(--color-green-ink)] text-[clamp(6.2px,3.6cqi,14px)] font-bold inline-flex items-center justify-between gap-[clamp(2px,1.5cqi,8px)] transition-colors cursor-pointer"
                >
                  <span className="truncate">{item.ctaLabel}</span>
                  <ArrowLeft className="shrink-0 w-[clamp(7px,3.8cqi,15px)] h-[clamp(7px,3.8cqi,15px)]" aria-hidden="true" />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3-Step Journey + 4 Service Highlights */}
      <section className="bg-[var(--color-canvas)] border-y border-[var(--color-border)] py-5 sm:py-12">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-4 sm:space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1.5 sm:gap-3">
            <div>
              <h2 className="font-display text-[17px] sm:text-2xl font-extrabold text-[var(--color-ink)] leading-snug">
                {pageCopy.text('services.journey.title')}
              </h2>
              <p className="mt-0.5 sm:mt-1 text-[11.5px] sm:text-sm text-[var(--color-muted)]">
                {pageCopy.text('services.journey.subtitle')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('how')}
              className="text-[11.5px] sm:text-sm font-bold text-[var(--color-green-ink)] hover:underline inline-flex items-center gap-1 sm:gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <span>{pageCopy.text('services.journey.link')}</span>
              <ArrowLeft size={13} className="sm:w-[14px] sm:h-[14px]" aria-hidden="true" />
            </button>
          </div>

          <div className="[container-type:inline-size] grid grid-cols-3 gap-[clamp(5px,1.6cqi,20px)]">
            {journeySteps.map((step) => (
              <div
                key={step.num}
                className="[container-type:inline-size] rifad-card-hover bg-[var(--color-surface)] rounded-[clamp(7px,3.2cqi,12px)] border border-[var(--color-border)] p-[clamp(6px,6cqi,24px)] flex flex-col gap-[clamp(3px,2.5cqi,10px)] min-w-0"
              >
                <span
                  data-preserve-size
                  className="font-display text-[clamp(9px,6cqi,24px)] font-extrabold text-[var(--color-gold)] tabular-nums shrink-0 leading-none block"
                >
                  {step.num}
                </span>
                <div className="min-w-0">
                  <h3
                    data-preserve-size
                    className="font-display text-[clamp(7.5px,4.6cqi,18px)] font-bold text-[var(--color-ink)] leading-snug"
                  >
                    {step.title}
                  </h3>
                  <p
                    data-preserve-size
                    className="mt-[clamp(1px,1cqi,4px)] text-[clamp(6px,3.5cqi,14px)] text-[var(--color-muted)] leading-snug sm:leading-relaxed"
                  >
                    {step.body}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="[container-type:inline-size] grid grid-cols-4 gap-[clamp(4px,1.3cqi,16px)]">
            {[
              { icon: ShieldCheck, title: pageCopy.text('services.highlight1.title'), desc: pageCopy.text('services.highlight1.desc') },
              { icon: MessageSquare, title: pageCopy.text('services.highlight2.title'), desc: pageCopy.text('services.highlight2.desc') },
              { icon: MapPin, title: pageCopy.text('services.highlight3.title'), desc: pageCopy.text('services.highlight3.desc') },
              { icon: Headphones, title: pageCopy.text('services.highlight4.title'), desc: pageCopy.text('services.highlight4.desc') },
            ].map((pill) => {
              const PillIcon = pill.icon;
              return (
                <div
                  key={pill.title}
                  className="[container-type:inline-size] bg-[var(--color-surface)] rounded-[clamp(6px,4cqi,12px)] border border-[var(--color-border)] p-[clamp(5px,5.5cqi,16px)] flex flex-row items-start gap-[clamp(3px,4cqi,12px)] min-w-0"
                >
                  <PillIcon
                    className="mt-0.5 text-[var(--color-green-ink)] shrink-0 w-[clamp(9px,6cqi,18px)] h-[clamp(9px,6cqi,18px)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <h3
                      data-preserve-size
                      className="font-display text-[clamp(6.8px,4.8cqi,14px)] font-bold text-[var(--color-ink)] leading-snug"
                    >
                      {pill.title}
                    </h3>
                    <p
                      data-preserve-size
                      className="mt-[clamp(1px,0.8cqi,2px)] text-[clamp(5.8px,4cqi,12px)] text-[var(--color-muted)] leading-snug sm:leading-relaxed"
                    >
                      {pill.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Partner Service Request Form */}
      <section
        id="service-request"
        aria-labelledby="service-request-heading"
        className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-14"
      >
        <div className="bg-[var(--color-surface)] rounded-xl sm:rounded-2xl border border-[var(--color-border)] p-3 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 pb-2.5 sm:pb-5 border-b border-[var(--color-border)]">
            <div>
              <h2
                id="service-request-heading"
                className="font-display text-[15.5px] sm:text-2xl font-extrabold text-[var(--color-ink)] leading-snug"
              >
                {pageCopy.text('services.request.title')}
              </h2>
              <p className="mt-0.5 sm:mt-1 text-[11.5px] sm:text-sm text-[var(--color-muted)] leading-snug">
                {pageCopy.text('services.request.subtitle')}
              </p>
            </div>
            <Layers size={22} className="hidden sm:block text-[var(--color-gold)] shrink-0 w-6 h-6" aria-hidden="true" />
          </div>

          {submittedRef ? (
            <div className="mt-3.5 sm:mt-6 rounded-xl bg-[var(--color-cream)] border border-[var(--color-green-ink)]/25 p-4 sm:p-6 text-center space-y-2 sm:space-y-3">
              <CheckCircle2
                size={28}
                className="mx-auto text-[var(--color-green-ink)] sm:w-[34px] sm:h-[34px]"
                aria-hidden="true"
              />
              <h3 className="font-display text-[15px] sm:text-lg font-extrabold text-[var(--color-ink)]">
                {pageCopy.text('services.request.success')}
              </h3>
              <p className="text-[12px] sm:text-sm text-[var(--color-muted)]">
                الخدمة: <strong className="text-[var(--color-ink)]">{submittedRef.serviceType}</strong> ·
                المنطقة: <strong className="text-[var(--color-ink)]">{submittedRef.region}</strong>
              </p>
              <p className="text-[11px] sm:text-xs font-bold text-[var(--color-green-ink)] tabular-nums">
                الرقم المرجعي للطلب: {submittedRef.referenceId}
              </p>
              <button
                type="button"
                onClick={() => setSubmittedRef(null)}
                className="mt-1 sm:mt-2 min-h-[34px] sm:min-h-[42px] px-4 sm:px-5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl border border-[var(--color-green-ink)] text-[var(--color-green-ink)] hover:bg-[var(--color-green)] hover:text-white text-[11.5px] sm:text-xs font-bold transition-colors cursor-pointer"
              >
                إرسال طلب خدمة آخر
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitRequest} noValidate className="mt-3 sm:mt-6 space-y-2.5 sm:space-y-4">
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                <div>
                  <label
                    htmlFor="srv-type"
                    className="block text-[11px] sm:text-xs font-bold text-[var(--color-ink)] mb-1 sm:mb-1.5"
                  >
                    نوع الخدمة المطلوبة *
                  </label>
                  <select
                    id="srv-type"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full h-9 sm:h-auto sm:min-h-[44px] rounded-lg sm:rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 sm:px-3.5 text-[12px] sm:text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-green-ink)]"
                  >
                    {SERVICE_PARTNER_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="srv-region"
                    className="block text-[11px] sm:text-xs font-bold text-[var(--color-ink)] mb-1 sm:mb-1.5"
                  >
                    المنطقة *
                  </label>
                  <select
                    id="srv-region"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full h-9 sm:h-auto sm:min-h-[44px] rounded-lg sm:rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 sm:px-3.5 text-[12px] sm:text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-green-ink)]"
                  >
                    {SAUDI_REGIONS_13.map((reg) => (
                      <option key={reg} value={reg}>
                        {reg}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="srv-phone"
                    className="block text-[11px] sm:text-xs font-bold text-[var(--color-ink)] mb-1 sm:mb-1.5"
                  >
                    رقم الجوال للتواصل *
                  </label>
                  <input
                    id="srv-phone"
                    type="tel"
                    inputMode="numeric"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="05XXXXXXXX"
                    className="w-full h-9 sm:h-auto sm:min-h-[44px] rounded-lg sm:rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 sm:px-3.5 text-[12px] sm:text-sm text-[var(--color-ink)] text-right placeholder:text-[var(--color-muted)]/60 focus:outline-none focus:border-[var(--color-green-ink)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="srv-name"
                    className="block text-[11px] sm:text-xs font-bold text-[var(--color-ink)] mb-1 sm:mb-1.5"
                  >
                    الاسم أو اسم المراح (اختياري)
                  </label>
                  <input
                    id="srv-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثال: مراح النخبة — الرياض"
                    className="w-full h-9 sm:h-auto sm:min-h-[44px] rounded-lg sm:rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 sm:px-3.5 text-[12px] sm:text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:outline-none focus:border-[var(--color-green-ink)]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="srv-details"
                  className="block text-[11px] sm:text-xs font-bold text-[var(--color-ink)] mb-1 sm:mb-1.5"
                >
                  تفاصيل الطلب (عدد الرؤوس، مسار النقل أو موعد المناسبة) *
                </label>
                <textarea
                  id="srv-details"
                  rows={3}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="اذكر خط السير أو نوع العلف أو عدد الذبائح المطلوبة..."
                  className="w-full min-h-[76px] sm:min-h-[104px] rounded-lg sm:rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 sm:px-3.5 py-2 sm:py-2.5 text-[12px] sm:text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:outline-none focus:border-[var(--color-green-ink)]"
                />
              </div>

              {formError && (
                <p role="alert" className="text-[11px] sm:text-xs font-semibold text-red-700 dark:text-red-400">
                  {formError}
                </p>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 pt-0.5 sm:pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto h-9 sm:h-auto sm:min-h-[44px] px-4 sm:px-6 py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] disabled:opacity-60 text-white text-[12.5px] sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors cursor-pointer"
                >
                  <Send size={14} className="sm:w-[15px] sm:h-[15px]" aria-hidden="true" />
                  <span>{submitting ? 'جاري الإرسال...' : 'إرسال طلب الخدمة'}</span>
                </button>

                <button
                  type="button"
                  onClick={onContactSupport}
                  className="text-center sm:text-start text-[11.5px] sm:text-xs font-bold text-[var(--color-green-ink)] hover:underline cursor-pointer min-h-[30px] sm:min-h-[36px]"
                >
                  أو تواصل مباشرة مع فريق الدعم
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
