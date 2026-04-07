import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AdminAuthProvider, useAdminAuth } from './admin/AdminAuthContext';
import AdminLogin from './admin/AdminLogin';
import AdminLayout from './admin/AdminLayout';
import AdminDashboard from './admin/AdminDashboard';
import AdminGalleries from './admin/AdminGalleries';
// AdminGalleryDetail geçici olarak devre dışı
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Vehicles from './pages/Vehicles';
import VehicleForm from './pages/VehicleForm';
import Customers from './pages/Customers';
import BusinessProfile from './pages/BusinessProfile';
import ListingPage from './pages/ListingPage';
import LogoPreview from './pages/LogoPreview';
import SalesHistory from './pages/SalesHistory';
import Expenses from './pages/Expenses';
import Appointments from './pages/Appointments';
import TeamUsers from './pages/TeamUsers';
import Notifications from './pages/Notifications';
import Rentals from './pages/Rentals';
import VehicleInfo from './pages/VehicleInfo';
import PublicGallery from './pages/PublicGallery';
import PDFOffer from './pages/PDFOffer';
import Compare from './pages/Compare';

const toastOptions = {
  duration: 3000,
  style: {
    borderRadius: '12px',
    background: '#1e293b',
    color: '#f1f5f9',
    fontSize: '14px',
    padding: '12px 16px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
  },
  success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
  error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
};

function AdminPrivateRoute({ children }) {
  const { admin, loading } = useAdminAuth();
  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-gray-950">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  return admin ? children : <Navigate to="/admin/login" />;
}

function AdminPublicRoute({ children }) {
  const { admin } = useAdminAuth();
  return admin ? <Navigate to="/admin" /> : children;
}

function PrivateRoute({ children }) {
  const { gallery, loading } = useAuth();
  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  return gallery ? children : <Navigate to="/login" />;
}

function PublicRoute({ children }) {
  const { gallery } = useAuth();
  return gallery ? <Navigate to="/" /> : children;
}

export default function App() {
  return (
    <ThemeProvider>
      <AdminAuthProvider>
        <AuthProvider>
          <Toaster position="top-right" toastOptions={toastOptions} />
          <Routes>
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
            <Route path="/listing/:id" element={<ListingPage />} />
            <Route path="/galeri/:slug" element={<PublicGallery />} />
            <Route path="/logo-preview" element={<LogoPreview />} />

            {/* Admin */}
            <Route path="/admin/login" element={<AdminPublicRoute><AdminLogin /></AdminPublicRoute>} />
            <Route path="/admin" element={<AdminPrivateRoute><AdminLayout /></AdminPrivateRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="galleries" element={<AdminGalleries />} />
              {/* <Route path="galleries/:id" element={<AdminGalleryDetail />} /> */}
            </Route>

            {/* App */}
            <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
              <Route index element={<Dashboard />} />
              <Route path="vehicles" element={<Vehicles />} />
              <Route path="vehicles/new" element={<VehicleForm />} />
              <Route path="vehicles/:id" element={<VehicleInfo />} />
              <Route path="vehicles/:id/edit" element={<VehicleForm />} />
              <Route path="vehicles/:vehicleId/expenses" element={<Expenses />} />
              <Route path="vehicles/:id/offer" element={<PDFOffer />} />
              <Route path="compare" element={<Compare />} />
              <Route path="customers" element={<Customers />} />
              <Route path="sales" element={<SalesHistory />} />
              <Route path="rentals" element={<Rentals />} />
              <Route path="appointments" element={<Appointments />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="team" element={<TeamUsers />} />
              <Route path="business" element={<BusinessProfile />} />
            </Route>
          </Routes>
        </AuthProvider>
      </AdminAuthProvider>
    </ThemeProvider>
  );
}
