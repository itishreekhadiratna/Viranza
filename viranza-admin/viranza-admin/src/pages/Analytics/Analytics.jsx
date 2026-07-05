import React from 'react'
import { RevenueChart, CategoryPieChart } from '../../components/Charts/Charts.jsx'
import {
  MONTHLY_SALES, CATEGORY_SALES, TOP_PRODUCTS, DASHBOARD_STATS,
} from '../../utils/mockAdminData.js'
import { formatPrice, formatNumber } from '../../utils/helpers.js'

const KPIS = [
  { label: 'Avg Order Value',     value: formatPrice(Math.round(DASHBOARD_STATS.totalRevenue / DASHBOARD_STATS.totalOrders)), icon: 'ti-receipt' },
  { label: 'Conversion Rate',     value: '3.8%', icon: 'ti-target-arrow' },
  { label: 'Return Rate',         value: '2.1%', icon: 'ti-arrow-back-up' },
  { label: 'Repeat Purchase Rate', value: '34.6%', icon: 'ti-repeat' },
]

const TRAFFIC_SOURCES = [
  { source: 'Instagram',     visits: 18420, pct: 38 },
  { source: 'Direct',        visits: 12100, pct: 25 },
  { source: 'Google Search', visits: 9650,  pct: 20 },
  { source: 'Referral',      visits: 5230,  pct: 11 },
  { source: 'Email',         visits: 2890,  pct: 6 },
]

export default function Analytics() {
  return (
    <div>
      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem', marginBottom: '1.5rem' }}>
        {KPIS.map(k => (
          <div key={k.label} className="admin-card" style={{ padding: '1.25rem' }}>
            <i className={`ti ${k.icon}`} style={{ fontSize: 20, color: 'var(--gold)', marginBottom: 10, display: 'block' }} />
            <p className="font-serif" style={{ fontSize: 24, color: 'var(--cream)', marginBottom: 4 }}>{k.value}</p>
            <p style={{ fontSize: 10, letterSpacing: '0.15em', color: 'var(--muted)', textTransform: 'uppercase' }}>{k.label}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
        {/* Revenue trend */}
        <div className="admin-card" style={{ padding: '1.5rem' }}>
          <p className="eyebrow" style={{ marginBottom: 4 }}>Year Overview</p>
          <p className="font-serif" style={{ fontSize: 20, color: 'var(--cream)', marginBottom: '1.25rem' }}>Revenue Trend</p>
          <RevenueChart data={MONTHLY_SALES} />
        </div>

        {/* Category breakdown */}
        <div className="admin-card" style={{ padding: '1.5rem' }}>
          <p className="eyebrow" style={{ marginBottom: 4 }}>Distribution</p>
          <p className="font-serif" style={{ fontSize: 20, color: 'var(--cream)', marginBottom: '1rem' }}>Category Mix</p>
          <CategoryPieChart data={CATEGORY_SALES} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
        {/* Traffic sources */}
        <div className="admin-card" style={{ padding: '1.5rem' }}>
          <p className="font-serif" style={{ fontSize: 20, color: 'var(--cream)', marginBottom: '1.25rem' }}>Traffic Sources</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {TRAFFIC_SOURCES.map(t => (
              <div key={t.source}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 12.5, color: 'var(--cream)' }}>{t.source}</span>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>{formatNumber(t.visits)} visits</span>
                </div>
                <div style={{ height: 6, background: 'var(--dark4)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${t.pct}%`, background: 'var(--gold)', borderRadius: 3 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top products table */}
        <div className="admin-card" style={{ padding: '1.5rem' }}>
          <p className="font-serif" style={{ fontSize: 20, color: 'var(--cream)', marginBottom: '1.25rem' }}>Best Performing Products</p>
          <table className="admin-table">
            <thead><tr><th>Product</th><th>Units Sold</th><th>Revenue</th></tr></thead>
            <tbody>
              {TOP_PRODUCTS.map(p => (
                <tr key={p.name}>
                  <td>{p.name}</td>
                  <td>{p.sold}</td>
                  <td style={{ color: 'var(--gold)' }}>{formatPrice(p.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
