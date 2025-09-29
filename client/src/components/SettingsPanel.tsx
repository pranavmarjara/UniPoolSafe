import { useState } from 'react';
import { Moon, Sun, Palette, Save } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useTheme } from '../contexts/ThemeContext';

export default function SettingsPanel() {
  const { 
    theme, 
    setTheme, 
    universityName, 
    setUniversityName, 
    primaryColor, 
    setPrimaryColor 
  } = useTheme();
  
  const [tempUniversityName, setTempUniversityName] = useState(universityName);
  const [tempColor, setTempColor] = useState(primaryColor);

  const handleSave = () => {
    setUniversityName(tempUniversityName);
    setPrimaryColor(tempColor);
    console.log('Settings saved:', { universityName: tempUniversityName, primaryColor: tempColor });
  };

  const handleReset = () => {
    setTempUniversityName(universityName);
    setTempColor(primaryColor);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Branding & Appearance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="university-name">University Name</Label>
            <Input
              id="university-name"
              value={tempUniversityName}
              onChange={(e) => setTempUniversityName(e.target.value)}
              placeholder="Enter your university name"
              data-testid="input-university-name"
            />
            <p className="text-sm text-muted-foreground">
              This will appear throughout the app as your institution's name
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="primary-color">Primary Color</Label>
            <div className="flex items-center gap-4">
              <input
                id="primary-color"
                type="color"
                value={tempColor}
                onChange={(e) => setTempColor(e.target.value)}
                className="w-12 h-12 rounded-md border border-input cursor-pointer"
                data-testid="input-primary-color"
              />
              <Input
                value={tempColor}
                onChange={(e) => setTempColor(e.target.value)}
                placeholder="#1e40af"
                className="font-mono"
                data-testid="input-color-hex"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              Choose your university's primary brand color (RGB hex format)
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Dark Mode</Label>
              <p className="text-sm text-muted-foreground">
                Toggle between light and dark themes
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Sun className="h-4 w-4" />
              <Switch
                checked={theme === 'dark'}
                onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                data-testid="switch-dark-mode"
              />
              <Moon className="h-4 w-4" />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t">
            <Button variant="outline" onClick={handleReset} data-testid="button-reset">
              Reset
            </Button>
            <Button onClick={handleSave} data-testid="button-save">
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 border rounded-md space-y-2" style={{ borderColor: tempColor }}>
            <div className="flex items-center gap-2">
              <div 
                className="w-6 h-6 rounded" 
                style={{ backgroundColor: tempColor }}
              />
              <span className="font-semibold">UniRide - {tempUniversityName}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              This is how your branding will appear throughout the app
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}