import SettingsPanel from '../SettingsPanel';
import { ThemeProvider } from '../../contexts/ThemeContext';

export default function SettingsPanelExample() {
  return (
    <ThemeProvider>
      <div className="p-6">
        <SettingsPanel />
      </div>
    </ThemeProvider>
  );
}