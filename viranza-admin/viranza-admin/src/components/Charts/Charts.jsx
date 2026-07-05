import React from 'react'
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { formatPrice, formatNumber } from '../../utils/helpers.js'

const tooltipStyle = {
  background: 'var(--dark4)',
  border: '0.5px solid var(--border)',
  borderRadius: 0,
  fontSize: 12,
  color: 'var(--cream)',
  padding: '0.5rem 0.75rem',
}

// ── Revenue Area Chart ──────────────────────────────────────────────────────
export function RevenueChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="goldFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"  stopColor="#D4AF37" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis dataKey="month" tick={{ fill: '#888', fontSize: 11 }} axisLine={{ stroke: 'rgba(255,255,255,0.08)' }} tickLine={false} />
        <YAxis tick={{ fill: '#888', fontSize: 11 }} axisLine={false} tickLine={false}
          tickFormatter={v => `₹${v / 1000}k`} width={50} />
        <Tooltip
          contentStyle={tooltipStyle}
          labelStyle={{ color: '#D4AF37', marginBottom: 4 }}
          formatter={v => [formatPrice(v), 'Revenue']}
        />
        <Area type="monotone" dataKey="revenue" stroke="#D4AF37" strokeWidth={2} fill="url(#goldFade)" dot={false} activeDot={{ r: 5, fill: '#D4AF37', stroke: '#0A0A0A', strokeWidth: 2 }} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

// ── Orders Bar Chart ─────────────────────────────────────────────────────────
export function OrdersChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis dataKey="day" tick={{ fill: '#888', fontSize: 11 }} axisLine={{ stroke: 'rgba(255,255,255,0.08)' }} tickLine={false} />
        <YAxis tick={{ fill: '#888', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v / 1000}k`} width={45} />
        <Tooltip contentStyle={tooltipStyle} formatter={v => [formatPrice(v), 'Revenue']} cursor={{ fill: 'rgba(212,175,55,0.05)' }} />
        <Bar dataKey="revenue" fill="#D4AF37" radius={[2, 2, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ResponsiveContainer>
  )
}

// ── Category Pie Chart ───────────────────────────────────────────────────────
export function CategoryPieChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%" cy="50%"
          innerRadius={60}
          outerRadius={95}
          paddingAngle={2}
          stroke="var(--dark3)"
          strokeWidth={2}
        >
          {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} formatter={v => [`${v}%`, 'Share']} />
      </PieChart>
    </ResponsiveContainer>
  )
}

// ── Order Status Horizontal Bars ─────────────────────────────────────────────
export function StatusBreakdown({ data }) {
  const max = Math.max(...data.map(d => d.count))
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
      {data.map(d => (
        <div key={d.status}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
            <span style={{ fontSize: 12, color: 'var(--cream)' }}>{d.status}</span>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>{formatNumber(d.count)}</span>
          </div>
          <div style={{ height: 6, background: 'var(--dark4)', borderRadius: 3, overflow: 'hidden' }}>
            <div
              style={{
                height: '100%', width: `${(d.count / max) * 100}%`,
                background: d.color, borderRadius: 3,
                transition: 'width 0.6s ease',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
