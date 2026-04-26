import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const SettingsContext = createContext(null);

const DEFAULT_SETTINGS = {
  // Company
  companyName: 'NexERP Solutions',
  taxId: 'EG-123456789',
  address: '15 Nile Tower, Cairo Business District, Cairo, Egypt',
  // Preferences
  currency: 'EGP',
  theme: 'dark',
  taxRate: 14, // percent
  // User profile
  userName: 'Admin Karim',
  userEmail: 'admin@nexerp.io',
  userRole: 'Super Admin',
};

const loadSettings = () => {
  try {
    const s = localStorage.getItem('erp_settings');
    return s ? { ...DEFAULT_SETTINGS, ...JSON.parse(s) } : DEFAULT_SETTINGS;
  } catch { return DEFAULT_SETTINGS; }
};

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(loadSettings);

  useEffect(() => {
    try {
      localStorage.setItem('erp_settings', JSON.stringify(settings));
    } catch {}
  }, [settings]);

  // Apply theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  const updateSettings = useCallback((partial) => {
    setSettings(prev => ({ ...prev, ...partial }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
};
