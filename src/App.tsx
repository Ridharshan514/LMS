import { Navigate, Route, Routes } from 'react-router-dom';
import { ROLE_ROUTES, useAuth } from './components/AuthContext';
import PortfolioShowcase from './pages/PortfolioShowcase';

export default function App() {
  const { user } = useAuth();
  const homeRedirect = ROLE_ROUTES[user.role];

  return (
    <Routes>
      <Route path="/student/*" element={<PortfolioShowcase activeRole="student" />} />
      <Route path="/admin/*" element={<PortfolioShowcase activeRole="admin" />} />
      <Route path="/manager/*" element={<PortfolioShowcase activeRole="manager" />} />
      <Route path="/accountant/*" element={<PortfolioShowcase activeRole="accountant" />} />
      <Route path="/superadmin/*" element={<PortfolioShowcase activeRole="super_admin" />} />
      <Route path="/" element={<Navigate to={homeRedirect} replace />} />
      <Route path="*" element={<Navigate to={homeRedirect} replace />} />
    </Routes>
  );
}
