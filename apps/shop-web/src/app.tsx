import { Route, Routes } from 'react-router';
import { DashboardRoute } from './routes/dashboard';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<DashboardRoute />} />
    </Routes>
  );
}
