import { lazy, Suspense } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Stethoscope, User, Shield, ChevronRight } from 'lucide-react';
import ErrorBoundary from '@/components/ErrorBoundary';
import ProtectedRoute from '@/components/ProtectedRoute';

// Layouts (eager — needed immediately)
import PublicHeader from '@/components/layout/PublicHeader';
import PublicFooter from '@/components/layout/PublicFooter';
import PatientLayout from '@/components/layout/PatientLayout';
import DoctorLayout from '@/components/layout/DoctorLayout';
import AdminLayout from '@/components/layout/AdminLayout';

// ─── Lazy-loaded pages ───────────────────────────────────────
// Public
const LandingPage = lazy(() => import('@/pages/public/LandingPage'));
const DirectoryPage = lazy(() => import('@/pages/public/DirectoryPage'));
const DoctorProfilePage = lazy(() => import('@/pages/public/DoctorProfilePage'));
const ArticlePage = lazy(() => import('@/pages/public/ArticlePage'));
const TermsPage = lazy(() => import('@/pages/public/TermsPage'));
const PrivacyPage = lazy(() => import('@/pages/public/PrivacyPage'));
const ContactPage = lazy(() => import('@/pages/public/ContactPage'));
const SpecialtiesPage = lazy(() => import('@/pages/public/SpecialtiesPage'));
const ArticlesPage = lazy(() => import('@/pages/public/ArticlesPage'));

// Auth
const FAQPage = lazy(() => import('@/pages/public/FAQPage'));
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));

// Patient
const PatientDashboard = lazy(() => import('@/pages/patient/PatientDashboard'));
const PatientAppointments = lazy(() => import('@/pages/patient/PatientAppointments'));
const PatientPreRegistration = lazy(() => import('@/pages/patient/PatientPreRegistration'));
const PatientDocuments = lazy(() => import('@/pages/patient/PatientDocuments'));
const PatientFamily = lazy(() => import('@/pages/patient/PatientFamily'));

// Doctor
const DoctorDashboard = lazy(() => import('@/pages/doctor/DoctorDashboard'));
const DoctorAgenda = lazy(() => import('@/pages/doctor/DoctorAgenda'));
const DoctorPatients = lazy(() => import('@/pages/doctor/DoctorPatients'));
const DoctorConsultation = lazy(() => import('@/pages/doctor/DoctorConsultation'));
const DoctorFinances = lazy(() => import('@/pages/doctor/DoctorFinances'));
const DoctorProfile = lazy(() => import('@/pages/doctor/DoctorProfile'));
const DoctorContent = lazy(() => import('@/pages/doctor/DoctorContent'));
const DoctorSettings = lazy(() => import('@/pages/doctor/DoctorSettings'));

// Admin
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'));
const AdminDoctors = lazy(() => import('@/pages/admin/AdminDoctors'));
const AdminSpecialties = lazy(() => import('@/pages/admin/AdminSpecialties'));
const AdminContent = lazy(() => import('@/pages/admin/AdminContent'));
const AdminReviews = lazy(() => import('@/pages/admin/AdminReviews'));
const AdminPlans = lazy(() => import('@/pages/admin/AdminPlans'));
const AdminAudit = lazy(() => import('@/pages/admin/AdminAudit'));

// ─── Loading fallback ────────────────────────────────────────
function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-primary)] border-t-transparent" />
        <p className="text-sm text-[var(--color-text-muted)]">Cargando...</p>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--color-background)]">
      <div className="text-center">
        <h1 className="font-heading text-8xl font-bold text-[var(--color-primary)]">404</h1>
        <p className="mt-4 text-xl text-[var(--color-text-secondary)]">Página no encontrada</p>
        <Link to="/" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 py-3 text-white hover:bg-[var(--color-primary-dark)] transition-colors">
          Volver al inicio <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

function RoleSwitcher() {
  const location = useLocation();
  const currentRole = location.pathname.startsWith('/app/doctor') ? 'doctor'
    : location.pathname.startsWith('/app/admin') ? 'admin'
    : location.pathname.startsWith('/app/paciente') ? 'patient'
    : 'public';

  const roles = [
    { key: 'public', label: 'Público', icon: Stethoscope, path: '/' },
    { key: 'patient', label: 'Paciente', icon: User, path: '/app/paciente' },
    { key: 'doctor', label: 'Médico', icon: Stethoscope, path: '/app/doctor' },
    { key: 'admin', label: 'Admin', icon: Shield, path: '/app/admin' },
  ];

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 rounded-2xl bg-white p-3 shadow-lg border border-[var(--color-border)]">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)] px-1">Modo Dev</p>
      {roles.map(r => (
        <Link
          key={r.key}
          to={r.path}
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
            currentRole === r.key
              ? 'bg-[var(--color-primary)] text-white'
              : 'bg-gray-100 text-[var(--color-text-secondary)] hover:bg-gray-200'
          }`}
        >
          <r.icon className="h-3.5 w-3.5" />
          {r.label}
        </Link>
      ))}
    </div>
  );
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <PublicHeader />
      <main>{children}</main>
      <PublicFooter />
    </div>
  );
}

export default function App() {
  return (
    <>
      {import.meta.env.DEV && <RoleSwitcher />}
      <ErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<PublicLayout><LandingPage /></PublicLayout>} />
            <Route path="/medicos" element={<PublicLayout><DirectoryPage /></PublicLayout>} />
            <Route path="/medicos/:slug" element={<PublicLayout><DoctorProfilePage /></PublicLayout>} />
            <Route path="/especialidades" element={<PublicLayout><SpecialtiesPage /></PublicLayout>} />
            <Route path="/especialidades/:slug" element={<PublicLayout><DirectoryPage /></PublicLayout>} />
            <Route path="/articulos" element={<PublicLayout><ArticlesPage /></PublicLayout>} />
            <Route path="/articulos/:slug" element={<PublicLayout><ArticlePage /></PublicLayout>} />
            <Route path="/faq" element={<PublicLayout><FAQPage /></PublicLayout>} />
            <Route path="/terminos" element={<PublicLayout><TermsPage /></PublicLayout>} />
            <Route path="/privacidad" element={<PublicLayout><PrivacyPage /></PublicLayout>} />
            <Route path="/contacto" element={<PublicLayout><ContactPage /></PublicLayout>} />

            {/* Auth routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/registro" element={<RegisterPage />} />

            {/* Patient routes */}
            <Route path="/app/paciente" element={<ProtectedRoute allowedRoles={['patient', 'doctor', 'admin']}><PatientLayout /></ProtectedRoute>}>
              <Route index element={<PatientDashboard />} />
              <Route path="citas" element={<PatientAppointments />} />
              <Route path="pre-registro" element={<PatientPreRegistration />} />
              <Route path="pre-registro/:appointmentId" element={<PatientPreRegistration />} />
              <Route path="documentos" element={<PatientDocuments />} />
              <Route path="familiares" element={<PatientFamily />} />
            </Route>

            {/* Doctor routes */}
            <Route path="/app/doctor" element={<ProtectedRoute allowedRoles={['doctor', 'admin']}><DoctorLayout /></ProtectedRoute>}>
              <Route index element={<DoctorDashboard />} />
              <Route path="agenda" element={<DoctorAgenda />} />
              <Route path="pacientes" element={<DoctorPatients />} />
              <Route path="consulta" element={<DoctorConsultation />} />
              <Route path="consulta/:appointmentId" element={<DoctorConsultation />} />
              <Route path="finanzas" element={<DoctorFinances />} />
              <Route path="perfil" element={<DoctorProfile />} />
              <Route path="contenido" element={<DoctorContent />} />
              <Route path="configuracion" element={<DoctorSettings />} />
            </Route>

            {/* Admin routes */}
            <Route path="/app/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminLayout /></ProtectedRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="medicos" element={<AdminDoctors />} />
              <Route path="especialidades" element={<AdminSpecialties />} />
              <Route path="contenido" element={<AdminContent />} />
              <Route path="resenas" element={<AdminReviews />} />
              <Route path="planes" element={<AdminPlans />} />
              <Route path="auditoria" element={<AdminAudit />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </>
  );
}
