import React from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Navbar         from './components/Navbar/Navbar.jsx'
import CartDrawer     from './components/CartDrawer/CartDrawer.jsx'
import Toast          from './components/Toast/Toast.jsx'
import Footer         from './components/Footer/Footer.jsx'
import Home           from './pages/Home/Home.jsx'
import ProductListing from './pages/ProductListing/ProductListing.jsx'
import ProductDetail  from './pages/ProductDetail/ProductDetail.jsx'
import Cart           from './pages/Cart/Cart.jsx'
import Checkout       from './pages/Checkout/Checkout.jsx'
import Orders         from './pages/Orders/Orders.jsx'
import Wishlist       from './pages/Wishlist/Wishlist.jsx'
import Profile        from './pages/Profile/Profile.jsx'
import AuthPage       from './pages/Auth/AuthPage.jsx'
import Lookbook       from './pages/Lookbook/Lookbook.jsx'
import StyleQuiz      from './pages/StyleQuiz/StyleQuiz.jsx'

const NO_FOOTER = ['/login', '/register', '/checkout', '/style-quiz']

function ConditionalFooter() {
  const { pathname } = useLocation()
  return NO_FOOTER.includes(pathname) ? null : <Footer />
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <CartDrawer />
      <Toast />
      <main>
        <Routes>
          <Route path="/"                 element={<Home />} />
          <Route path="/products"         element={<ProductListing />} />
          <Route path="/products/:slug"   element={<ProductDetail />} />
          <Route path="/category/:gender" element={<ProductListing />} />
          <Route path="/cart"             element={<Cart />} />
          <Route path="/checkout"         element={<Checkout />} />
          <Route path="/orders"           element={<Orders />} />
          <Route path="/wishlist"         element={<Wishlist />} />
          <Route path="/profile"          element={<Profile />} />
          <Route path="/login"            element={<AuthPage />} />
          <Route path="/register"         element={<AuthPage />} />
          <Route path="/lookbook"         element={<Lookbook />} />
          <Route path="/style-quiz"       element={<StyleQuiz />} />
        </Routes>
      </main>
      <ConditionalFooter />
    </BrowserRouter>
  )
}
