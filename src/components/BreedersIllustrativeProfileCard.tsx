import { MapPin, Sparkles } from 'lucide-react';
import type { ShowcaseItem } from '../lib/cms/types';
import { useCms } from '../lib/cms/context';
import { useI18n } from '../lib/i18n';
import { SafeImage } from './SafeImage';

interface BreedersIllustrativeProfileCardProps {
  item: ShowcaseItem;
}

export function BreedersIllustrativeProfileCard({ item }: BreedersIllustrativeProfileCardProps) {
  const { isEn } = useI18n();
  const { text, image } = useCms();
  const monogram = (text(item.title).trim().charAt(0) || 'م').toUpperCase();
  const img = image(item.image)?.src;

  return (
    <article className="[container-type:inline-size] rifad-card-hover group relative bg-white dark:bg-[var(--color-surface)] text-[var(--color-ink)] rounded-[clamp(8px,5cqi,16px)] border border-[var(--color-border)] shadow-[0_6px_22px_-16px_rgba(61,46,32,0.12)] dark:shadow-[0_6px_22px_-16px_rgba(0,0,0,0.42)] overflow-hidden flex flex-col w-full min-w-0">
      <span
        data-preserve-size
        className="absolute top-[clamp(4px,3cqi,12px)] end-[clamp(4px,3cqi,12px)] z-10 inline-flex items-center gap-[clamp(2px,1.2cqi,4px)] rounded-[clamp(4px,2.2cqi,8px)] bg-[var(--color-cream)] dark:bg-[var(--color-canvas)] border border-[var(--color-border)] px-[clamp(4px,2.2cqi,8px)] py-[clamp(1px,1cqi,4px)] text-[clamp(6px,3.2cqi,10px)] font-bold text-[var(--color-gold-hover)] dark:text-[var(--color-gold)] whitespace-nowrap"
      >
        <Sparkles className="w-[clamp(7px,3.2cqi,11px)] h-[clamp(7px,3.2cqi,11px)] shrink-0" aria-hidden="true" />
        <span>{text(item.disclosure)}</span>
      </span>

      {img ? (
        <div className="relative h-[clamp(44px,38cqi,144px)] w-full bg-[var(--color-cream)]">
          <SafeImage src={img} alt="" className="h-full w-full object-cover" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
          />
        </div>
      ) : null}

      <div className="p-[clamp(6px,6cqi,24px)] flex flex-col gap-[clamp(5px,4cqi,16px)] flex-1 min-w-0">
        <div className="flex items-start gap-[clamp(5px,3.6cqi,14px)] min-w-0">
          <div
            data-preserve-size
            aria-hidden="true"
            className="w-[clamp(20px,13cqi,48px)] h-[clamp(20px,13cqi,48px)] rounded-[clamp(5px,3cqi,12px)] font-display text-[clamp(9px,5cqi,18px)] font-extrabold flex items-center justify-center shrink-0 bg-[#F5F2EC] dark:bg-[var(--color-surface-warm)] text-[var(--color-ink)] border border-[var(--color-border)]"
          >
            {monogram}
          </div>
          <div className="min-w-0 flex-1 pe-[clamp(18px,16cqi,64px)]">
            <h3
              data-preserve-size
              className="font-display text-[clamp(7.5px,4.6cqi,17px)] font-extrabold text-[var(--color-ink)] leading-snug truncate"
            >
              {text(item.title)}
            </h3>
            <div
              data-preserve-size
              className="mt-[clamp(1px,1cqi,4px)] flex flex-wrap items-center gap-[clamp(2px,1.5cqi,6px)] text-[clamp(6.5px,3.4cqi,12px)] text-[var(--color-muted)] font-medium"
            >
              <MapPin className="w-[clamp(7px,3.4cqi,12px)] h-[clamp(7px,3.4cqi,12px)] text-[var(--color-gold-hover)] shrink-0" aria-hidden="true" />
              <span className="truncate">{text(item.city)}</span>
            </div>
          </div>
        </div>

        <div className="pt-[clamp(4px,3cqi,12px)] border-t border-[var(--color-border)]/70 space-y-[clamp(2px,1.6cqi,6px)] min-w-0">
          <p
            data-preserve-size
            className="text-[clamp(6.5px,3.4cqi,12px)] font-bold text-[var(--color-green-ink)] dark:text-[var(--color-gold)] truncate"
          >
            {isEn ? 'Specialty: ' : 'التخصص: '}
            <span className="text-[var(--color-ink)] font-semibold">{text(item.breedLabel)}</span>
          </p>
          <p
            data-preserve-size
            className="text-[clamp(6.5px,3.6cqi,13px)] text-[var(--color-muted)] leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-3"
          >
            {text(item.summary)}
          </p>
        </div>
      </div>
    </article>
  );
}