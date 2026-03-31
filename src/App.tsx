import { useState, useEffect } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { Header } from './components/Header';
import { Landing } from './pages/Landing';
import { Browse } from './pages/Browse';
import { DocumentPreview } from './pages/DocumentPreview';
import { Upload } from './pages/Upload';
import { Dashboard } from './pages/Dashboard';

type Page = 'landing' | 'browse' | 'preview' | 'upload' | 'dashboard';

interface PageData {
  documentId?: string;
}

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [pageData, setPageData] = useState<PageData>({});

  const handleNavigate = (page: string, data?: unknown) => {
    setCurrentPage(page as Page);
    if (data) {
      setPageData(data as PageData);
    } else {
      setPageData({});
    }
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    const handleAuthCallback = async () => {
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      if (hashParams.get('access_token')) {
        window.history.replaceState({}, document.title, window.location.pathname);
        setCurrentPage('browse');
      }
    };

    handleAuthCallback();
  }, []);

  return (
    <AuthProvider>
      <ToastProvider>
        <div className="min-h-screen">
          <Header onNavigate={handleNavigate} currentPage={currentPage} />
          {currentPage === 'landing' && <Landing onNavigate={handleNavigate} />}
          {currentPage === 'browse' && <Browse onNavigate={handleNavigate} />}
          {currentPage === 'preview' && pageData.documentId && (
            <DocumentPreview
              onNavigate={handleNavigate}
              documentId={pageData.documentId}
            />
          )}
          {currentPage === 'upload' && <Upload onNavigate={handleNavigate} />}
          {currentPage === 'dashboard' && <Dashboard onNavigate={handleNavigate} />}
        </div>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
