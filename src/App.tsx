import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { BusinessDetailPage } from './pages/BusinessDetailPage';
import { ListBusinessPage } from './pages/ListBusinessPage';
import { SupportPage } from './pages/SupportPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <Navbar />
        <main>
          <Routes>
            <Route path="/"                          element={<HomePage />} />
            <Route path="/services"                  element={<Navigate to="/services/movers" replace />} />
            <Route path="/services/:categorySlug"    element={<CategoryPage />} />
            <Route path="/business/:businessSlug"    element={<BusinessDetailPage />} />
            <Route path="/list-business"             element={<ListBusinessPage />} />
            <Route path="/support"                   element={<SupportPage />} />
            <Route path="*"                          element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </BrowserRouter>
    </HelmetProvider>
  );
}
