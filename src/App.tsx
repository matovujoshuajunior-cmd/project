import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useSearchParams, useNavigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './lib/auth';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { BusinessDetailPage } from './pages/BusinessDetailPage';
import { ListBusinessPage } from './pages/ListBusinessPage';
import { SupportPage } from './pages/SupportPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { DashboardPage } from './pages/DashboardPage';
import { EditBusinessPage } from './pages/EditBusinessPage';
import { AdminPage } from './pages/AdminPage';
import { AdminPartnersPage } from './pages/AdminPartnersPage';
import { AdminQuizPage } from './pages/AdminQuizPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';

function RedirectHandler() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  useEffect(() => {
    const redirect = params.get('redirect');
    if (redirect) {
      nav(redirect, { replace: true });
    }
  }, [nav, params]);
  return null;
}

function RedirectServices() {
  const [params] = useSearchParams();
  const qs = params.toString();
  return <Navigate to={`/services/movers${qs ? `?${qs}` : ''}`} replace />;
}

export default function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <BrowserRouter>
          <RedirectHandler />
          <Navbar />
          <main>
            <Routes>
              <Route path="/"                          element={<HomePage />} />
              <Route path="/services"                  element={<RedirectServices />} />
              <Route path="/services/:categorySlug"    element={<CategoryPage />} />
              <Route path="/business/:businessSlug"    element={<BusinessDetailPage />} />
              <Route path="/list-business"             element={<ListBusinessPage />} />
              <Route path="/support"                   element={<SupportPage />} />
              <Route path="/login"                     element={<LoginPage />} />
              <Route path="/signup"                    element={<SignupPage />} />
              <Route path="/forgot-password"           element={<ForgotPasswordPage />} />
              <Route path="/reset-password"            element={<ResetPasswordPage />} />
              <Route path="/dashboard"                 element={<DashboardPage />} />
              <Route path="/dashboard/:businessSlug"   element={<EditBusinessPage />} />
              <Route path="/admin"                     element={<AdminPage />} />
              <Route path="/admin/partners"            element={<AdminPartnersPage />} />
              <Route path="/admin/quiz"                element={<AdminQuizPage />} />
              <Route path="*"                          element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </BrowserRouter>
      </AuthProvider>
    </HelmetProvider>
  );
}
