import { HashRouter, Route, Routes } from 'react-router-dom'
import Header from './components/Header/Header'
import Footer from './components/Footer/Footer'
import Catalog from './pages/Catalog/Catalog'
import Cart from './pages/Cart/Cart'
import Checkout from './pages/Checkout/Checkout'
import Success from './pages/Success/Success'
import NotFound from './pages/NotFound/NotFound'

export default function App() {
  return (
    <HashRouter>
      <Header />
      <main className="container">
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/success" element={<Success />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </HashRouter>
  )
}
