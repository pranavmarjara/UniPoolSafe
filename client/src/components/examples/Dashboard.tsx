import Dashboard from '../Dashboard';
import { ThemeProvider } from '../../contexts/ThemeContext';

export default function DashboardExample() {
  return (
    <ThemeProvider>
      <div className="p-6">
        <Dashboard />
      </div>
    </ThemeProvider>
  );
}