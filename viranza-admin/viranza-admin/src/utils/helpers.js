export const formatPrice = amount =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

export const formatNumber = n => new Intl.NumberFormat('en-IN').format(n)

export const formatDate = isoDate =>
  new Date(isoDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export const statusBadgeClass = status => {
  const map = {
    active: 'badge-green', Delivered: 'badge-green',
    out_of_stock: 'badge-red', Cancelled: 'badge-red', Returned: 'badge-muted',
    draft: 'badge-muted', Pending: 'badge-gold', Processing: 'badge-gold',
    Shipped: 'badge-blue', inactive: 'badge-muted',
  }
  return map[status] || 'badge-muted'
}

export const statusLabel = status => status.replace(/_/g, ' ')

export const debounce = (fn, delay) => {
  let t
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay) }
}
