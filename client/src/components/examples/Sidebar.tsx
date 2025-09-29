import Sidebar from '../Sidebar';
import { ThemeProvider } from '../../contexts/ThemeContext';

export default function SidebarExample() {
  return (
    <ThemeProvider>
      <div className="h-screen">
        <Sidebar 
          activeView="dashboard"
          onViewChange={() => console.log('View changed')}
          isOpen={true}
        />
      </div>
    </ThemeProvider>
  );
}