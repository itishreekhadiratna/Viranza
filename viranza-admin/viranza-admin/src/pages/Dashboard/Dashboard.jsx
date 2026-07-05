import React from 'react'
import { useSelector } from 'react-redux'
import StatCard from '../../components/StatCard/StatCard.jsx'
import { RevenueChart, OrdersChart, CategoryPieChart, StatusBreakdown } from '../../components/Charts/Charts.jsx'
import { selectOrders } from '../../store/adminSlice.js'
import {
  DASHBOARD_STATS, MONTHLY_SALES, DAILY_SALES,
  CATEGORY_SALES, ORDER_STATUS_BREAKDOWN, TOP_PRODUCTS,
} from '../../utils/mockAdminData.js'
import { formatPrice, formatNumber, formatDate, statusBadgeClass } from '../../utils/helpers.js'

export default function Dashboard() {
  const orders = useSelector(selectOrders)
  const recentOrders = [...orders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6)

  return (
    <div>
      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem', marginBottom: '1.75rem' }}>
        <StatCard
          label="Total Revenue"
          value={formatPrice(DASHBOARD_STATS.totalRevenue).replace('₹', '')}
          prefix="₹"
          change={DASHBOARD_STATS.revenueChange}
          icon="ti-currency-rupee"
          accent="gold"
        />
        <StatCard
          label="Total Orders"
          value={formatNumber(DASHBOARD_STATS.totalOrders)}
          change={DASHBOARD_STATS.ordersChange}
          icon="ti-package"
          accent="blue"
        />
        <StatCard
          label="Total Customers"
          value={formatNumber(DASHBOARD_STATS.totalCustomers)}
          change={DASHBOARD_STATS.customersChange}
          icon="ti-users"
          accent="green"
        />
        <StatCard
          label="Total Products"
          value={formatNumber(DASHBOARD_STATS.totalProducts)}
          change={DASHBOARD_STATS.productsChange}
          icon="ti-shirt"
          accent="orange"
        />
      </div>

      {/* Revenue + Category row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
        <div className="admin-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <p className="eyebrow" style={{ marginBottom: 4 }}>Monthly Revenue</p>
              <p className="font-serif" style={{ fontSize: 20, color: 'var(--cream)' }}>Sales Performance — 2026</p>
            </div>
            <select className="admin-select" style={{ width: 'auto', fontSize: 11 }}>
              <option>Last 12 Months</option>
              <option>Last 6 Months</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <RevenueChart data={MONTHLY_SALES} />
        </div>

        <div className="admin-card" style={{ padding: '1.5rem' }}>
          <p className="eyebrow" style={{ marginBottom: 4 }}>Sales By Category</p>
          <p className="font-serif" style={{ fontSize: 20, color: 'var(--cream)', marginBottom: '1rem' }}>Category Split</p>
          <CategoryPieChart data={CATEGORY_SALES} />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', justifyContent: 'center', marginTop: '0.5rem' }}>
            {CATEGORY_SALES.map(c => (
              <span key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--muted)' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: c.color, display: 'inline-block' }} />
                {c.name} ({c.value}%)
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Daily sales + Order status row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
        <div className="admin-card" style={{ padding: '1.5rem' }}>
          <p className="eyebrow" style={{ marginBottom: 4 }}>This Week</p>
          <p className="font-serif" style={{ fontSize: 20, color: 'var(--cream)', marginBottom: '1rem' }}>Daily Sales</p>
          <OrdersChart data={DAILY_SALES} />
        </div>

        <div className="admin-card" style={{ padding: '1.5rem' }}>
          <p className="eyebrow" style={{ marginBottom: 4 }}>Fulfillment</p>
          <p className="font-serif" style={{ fontSize: 20, color: 'var(--cream)', marginBottom: '1.25rem' }}>Order Status</p>
          <StatusBreakdown data={ORDER_STATUS_BREAKDOWN} />
        </div>
      </div>

      {/* Recent orders + top products row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.25rem' }}>
        <div className="admin-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <p className="font-serif" style={{ fontSize: 20, color: 'var(--cream)' }}>Recent Orders</p>
            <a href="#/orders" style={{ fontSize: 11, color: 'var(--gold)', textDecoration: 'none' }}>View All →</a>
          </div>
          <table className="admin-table">
            <thead>
              <tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Amount</th><th>Status</th></tr>
            </thead>
            <tbody>
              {recentOrders.map(o => (
                <tr key={o.id}>
                  <td style={{ color: 'var(--gold)' }}>{o.id}</td>
                  <td>{o.customer}</td>
                  <td style={{ color: 'var(--muted)' }}>{formatDate(o.date)}</td>
                  <td>{formatPrice(o.amount)}</td>
                  <td><span className={`badge ${statusBadgeClass(o.status)}`}>{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="admin-card" style={{ padding: '1.5rem' }}>
          <p className="font-serif" style={{ fontSize: 20, color: 'var(--cream)', marginBottom: '1.25rem' }}>Top Products</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {TOP_PRODUCTS.map((p, i) => (
              <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: 2,
                  background: 'var(--dark4)', border: '0.5px solid var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, color: 'var(--gold)', fontWeight: 600, flexShrink: 0,
                }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 12.5, color: 'var(--cream)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</p>
                  <p style={{ fontSize: 10.5, color: 'var(--muted)' }}>{p.sold} sold</p>
                </div>
                <span style={{ fontSize: 12.5, color: 'var(--gold)', flexShrink: 0 }}>{formatPrice(p.revenue)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
