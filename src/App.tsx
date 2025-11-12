import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { Sales } from './components/Sales';
import { Finance } from './components/Finance';
import { HR } from './components/HR';
import { Profile } from './components/Profile';
import { Settings } from './components/Settings';
import { Notifications } from './components/Notifications';
import { Login } from './components/Login';
import { Toast, ToastProps } from './components/Toast';
import { SettingsProvider } from './contexts/SettingsContext';

function App() {
  const [currentView, setCurrentView] = useState('login');
  const [toast, setToast] = useState<Omit<ToastProps, 'onClose'> | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const rememberMe = localStorage.getItem('rememberMe') === 'true';
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberMe && rememberedEmail) {
      setCurrentView('dashboard');
    }
  }, []);

  const handleNavigate = (view: string) => {
    setCurrentView(view);
    if (view === 'login') {
      return;
    }
  };

  const handleLogin = () => {
    setCurrentView('dashboard');
    showToast('Welcome back! Successfully signed in.', 'success');
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
  };

  const closeToast = () => {
    setToast(null);
  };

  if (currentView === 'login') {
    return (
      <>
        <Login onLogin={handleLogin} />
        {toast && <Toast {...toast} onClose={closeToast} />}
      </>
    );
  }

  return (
    <SettingsProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex transition-colors duration-200 overflow-x-hidden">
        <Sidebar
          currentView={currentView}
          onNavigate={handleNavigate}
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        <div className="flex-1 flex flex-col lg:ml-0 min-w-0">
          <Header
            onNavigate={handleNavigate}
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          />

          <main className="flex-1 p-3 sm:p-4 md:p-6 overflow-auto">
            {currentView === 'dashboard' && <Dashboard />}
            {currentView === 'sales' && <Sales />}
            {currentView === 'finance' && <Finance />}
            {currentView === 'hr' && <HR />}
            {currentView === 'profile' && <Profile onNavigate={handleNavigate} />}
            {currentView === 'settings' && <Settings onShowToast={showToast} onNavigate={handleNavigate} />}
            {currentView === 'notifications' && <Notifications onNavigate={handleNavigate} />}
          </main>
        </div>

        {toast && <Toast {...toast} onClose={closeToast} />}
      </div>
    </SettingsProvider>
  );
}

export default App;
