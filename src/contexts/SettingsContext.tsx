import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';

interface Preferences {
  theme: 'light' | 'dark';
  fontSize: 'small' | 'medium' | 'large';
  emailNotifications: boolean;
  pushNotifications: boolean;
  weeklyReports: boolean;
  language: string;
  timezone: string;
}

interface SettingsContextType {
  preferences: Preferences;
  updateTheme: (theme: 'light' | 'dark') => Promise<void>;
  updateFontSize: (size: 'small' | 'medium' | 'large') => Promise<void>;
  updateNotificationPreference: (key: 'emailNotifications' | 'pushNotifications' | 'weeklyReports', value: boolean) => Promise<void>;
  updateLanguage: (language: string) => Promise<void>;
  updateTimezone: (timezone: string) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>({
    theme: 'light',
    fontSize: 'medium',
    emailNotifications: true,
    pushNotifications: true,
    weeklyReports: false,
    language: 'en-US',
    timezone: 'UTC-5',
  });

  const userId = 'demo-user';

  useEffect(() => {
    loadPreferences();
  }, []);

  useEffect(() => {
    if (preferences.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [preferences.theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-font-size', preferences.fontSize);
  }, [preferences.fontSize]);

  async function loadPreferences() {
    try {
      const { data, error } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setPreferences({
          theme: data.theme,
          fontSize: data.font_size,
          emailNotifications: data.email_notifications,
          pushNotifications: data.push_notifications,
          weeklyReports: data.weekly_reports,
          language: data.language,
          timezone: data.timezone,
        });
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  }

  async function updatePreference(updates: Partial<Preferences>) {
    try {
      const dbUpdates: any = {};
      if (updates.theme) dbUpdates.theme = updates.theme;
      if (updates.fontSize) dbUpdates.font_size = updates.fontSize;
      if (updates.emailNotifications !== undefined) dbUpdates.email_notifications = updates.emailNotifications;
      if (updates.pushNotifications !== undefined) dbUpdates.push_notifications = updates.pushNotifications;
      if (updates.weeklyReports !== undefined) dbUpdates.weekly_reports = updates.weeklyReports;
      if (updates.language) dbUpdates.language = updates.language;
      if (updates.timezone) dbUpdates.timezone = updates.timezone;
      dbUpdates.updated_at = new Date().toISOString();

      const { error } = await supabase
        .from('user_preferences')
        .update(dbUpdates)
        .eq('user_id', userId);

      if (error) throw error;

      setPreferences((prev) => ({ ...prev, ...updates }));
    } catch (error) {
      console.error('Error updating preferences:', error);
    }
  }

  const updateTheme = async (theme: 'light' | 'dark') => {
    await updatePreference({ theme });
  };

  const updateFontSize = async (fontSize: 'small' | 'medium' | 'large') => {
    await updatePreference({ fontSize });
  };

  const updateNotificationPreference = async (
    key: 'emailNotifications' | 'pushNotifications' | 'weeklyReports',
    value: boolean
  ) => {
    await updatePreference({ [key]: value });
  };

  const updateLanguage = async (language: string) => {
    await updatePreference({ language });
  };

  const updateTimezone = async (timezone: string) => {
    await updatePreference({ timezone });
  };

  return (
    <SettingsContext.Provider
      value={{
        preferences,
        updateTheme,
        updateFontSize,
        updateNotificationPreference,
        updateLanguage,
        updateTimezone,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
