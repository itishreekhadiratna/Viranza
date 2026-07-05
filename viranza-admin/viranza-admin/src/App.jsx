import React from 'react'
import { HashRouter, Routes, Route } from 'react-router-dom'
import Sidebar    from './components/Sidebar/Sidebar.jsx'
import TopBar      from './components/TopBar/TopBar.jsx'
import Dashboard    from './pages/Dashboard/Dashboard.jsx'
import Products      from './pages/Products/Products.jsx'
import Orders          from './pages/Orders/Orders.jsx'
import Customers          from './pages/Customers/Customers.jsx'
import Analytics            from './pages/Analytics/Analytics.jsx'

export default function App() {
  return (
    <HashRouter>
      <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--dark2)' }}>
        <Sidebar />
        <div style={{ flex: 1, marginLeft: 240, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <TopBar />
          <main style={{ flex: 1, padding: '2rem', maxWidth: '100%' }}>
            <Routes>
              <Route path="/"            element={<Dashboard />} />
              <Route path="/products"    element={<Products />} />
              <Route path="/orders"      element={<Orders />} />
              <Route path="/customers"   element={<Customers />} />
              <Route path="/analytics"   element={<Analytics />} />
            </Routes>
          </main>
        </div>
      </div>
    </HashRouter>
  )
}
