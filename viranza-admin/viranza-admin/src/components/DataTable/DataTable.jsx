import React, { useState } from 'react'

export default function DataTable({ columns, data, pageSize = 8, emptyMessage = 'No records found' }) {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(data.length / pageSize))
  const start = (page - 1) * pageSize
  const pageData = data.slice(start, start + pageSize)

  if (data.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: 'var(--muted)' }}>
        <i className="ti ti-database-off" style={{ fontSize: 36, display: 'block', marginBottom: 10, color: 'var(--border)' }} />
        <p style={{ fontSize: 13 }}>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div>
      <div style={{ overflowX: 'auto' }}>
        <table className="admin-table">
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col.key} style={{ width: col.width }}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.map((row, i) => (
              <tr key={row.id || i}>
                {columns.map(col => (
                  <td key={col.key}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 0.25rem' }}>
          <p style={{ fontSize: 11.5, color: 'var(--muted)' }}>
            Showing {start + 1}–{Math.min(start + pageSize, data.length)} of {data.length}
          </p>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-icon"
              style={{ opacity: page === 1 ? 0.4 : 1, cursor: page === 1 ? 'not-allowed' : 'pointer' }}
            >
              <i className="ti ti-chevron-left" style={{ fontSize: 14 }} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .map((p, idx, arr) => (
                <React.Fragment key={p}>
                  {idx > 0 && arr[idx - 1] !== p - 1 && (
                    <span style={{ color: 'var(--muted)', fontSize: 12, alignSelf: 'center' }}>…</span>
                  )}
                  <button
                    onClick={() => setPage(p)}
                    style={{
                      width: 32, height: 32, fontSize: 12,
                      background: page === p ? 'var(--gold)' : 'transparent',
                      color: page === p ? 'var(--black)' : 'var(--muted)',
                      border: `0.5px solid ${page === p ? 'var(--gold)' : 'var(--border-dim)'}`,
                      cursor: 'pointer',
                    }}
                  >
                    {p}
                  </button>
                </React.Fragment>
              ))}
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="btn-icon"
              style={{ opacity: page === totalPages ? 0.4 : 1, cursor: page === totalPages ? 'not-allowed' : 'pointer' }}
            >
              <i className="ti ti-chevron-right" style={{ fontSize: 14 }} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
