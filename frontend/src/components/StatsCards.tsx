import { AlertTriangle, CheckCircle2, DollarSign, Package, XCircle } from 'lucide-react';
import type { ProductSummary } from '../types/product';
import { formatCurrency } from '../utils/formatters';

interface StatsCardsProps {
  summary: ProductSummary | null;
  loading: boolean;
}

export function StatsCards({ summary, loading }: StatsCardsProps) {
  const cards = [
    {
      label: 'Total Products',
      value: summary ? String(summary.totalProducts) : '—',
      icon: Package,
      tone: 'indigo',
    },
    {
      label: 'Active Catalog',
      value: summary ? String(summary.activeProducts) : '—',
      icon: CheckCircle2,
      tone: 'emerald',
    },
    {
      label: 'Low Stock (<= 10)',
      value: summary ? String(summary.lowStockCount) : '—',
      icon: AlertTriangle,
      tone: 'amber',
    },
    {
      label: 'Out of Stock',
      value: summary ? String(summary.outOfStockCount) : '—',
      icon: XCircle,
      tone: 'rose',
    },
    {
      label: 'Inventory Value',
      value: summary ? formatCurrency(summary.totalInventoryValue) : '—',
      icon: DollarSign,
      tone: 'slate',
    },
  ] as const;

  return (
    <section className="stats-grid" aria-label="Inventory summary">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article key={card.label} className={`stat-card ${loading && !summary ? 'skeleton' : ''}`}>
            <div className={`stat-icon stat-icon--${card.tone}`}>
              <Icon size={20} aria-hidden="true" />
            </div>
            <div className="stat-content">
              <span className="stat-label">{card.label}</span>
              <strong className="stat-value">{card.value}</strong>
            </div>
          </article>
        );
      })}
    </section>
  );
}
