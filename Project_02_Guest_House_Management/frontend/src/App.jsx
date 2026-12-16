import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import { Spinner } from './components/Feedback';
import { useAuth } from './context/AuthContext';
import LandingPage from './features/landing/LandingPage';
import LoginPage from './features/auth/LoginPage';
import RegisterPage from './features/auth/RegisterPage';
import AdminDashboard from './features/dashboard/AdminDashboard';
import UserDashboard from './features/dashboard/UserDashboard';
import UsersPage from './features/users/UsersPage';
import CleaningPage from './features/cleaning/CleaningPage';
import WashingPage from './features/washing/WashingPage';
import BedsPage from './features/beds/BedsPage';
import IssuesPage from './features/issues/IssuesPage';
import LocationPage from './features/location/LocationPage';

export default function App() {
  const { user, ready } = useAuth();
  if (!ready) return <Spinner />;
  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login/resident" element={<LoginPage key="USER" portal="USER" />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login/admin" element={<LoginPage key="ADMIN" portal="ADMIN" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }
  const admin = user.role === 'ADMIN';
  const home = admin ? '/admin' : '/app';
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path={home}>
          <Route index element={admin ? <AdminDashboard /> : <UserDashboard />} />
          {admin && <Route path="users" element={<UsersPage />} />}
          <Route path="cleaning" element={<CleaningPage />} />
          <Route path="washing" element={<WashingPage />} />
          <Route path="beds" element={<BedsPage />} />
          <Route path="issues" element={<IssuesPage />} />
          <Route path="location" element={<LocationPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  );
}
