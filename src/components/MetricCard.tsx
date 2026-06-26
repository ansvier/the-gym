import type { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string;
  caption?: string;
  icon: LucideIcon;
  tone?: 'blue' | 'green' | 'red' | 'yellow';
}

export function MetricCard({ title, value, caption, icon: Icon, tone = 'blue' }: MetricCardProps) {
  return (
    <article className={`metric-card metric-card--${tone}`}>
      <div className="metric-card__icon" aria-hidden="true">
        <Icon size={19} strokeWidth={2.5} />
      </div>
      <div>
        <p className="metric-card__title">{title}</p>
        <strong>{value}</strong>
        {caption ? <span>{caption}</span> : null}
      </div>
    </article>
  );
}

