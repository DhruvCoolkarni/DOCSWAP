import { Link } from './Link';
import { Upload, User, LogOut, Home, FileText } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

export function Header({ onNavigate, currentPage }: HeaderProps) {
  const { user, profile, signOut } = useAuth();

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <button
              onClick={() => onNavigate('landing')}
              className="flex items-center gap-2 text-2xl font-bold bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 bg-clip-text text-transparent"
            >
              <FileText className="w-7 h-7 text-purple-600" />
              DocSwap
            </button>

            {user && (
              <nav className="hidden md:flex items-center gap-6">
                <Link
                  onClick={() => onNavigate('browse')}
                  active={currentPage === 'browse'}
                >
                  Browse
                </Link>
                <Link
                  onClick={() => onNavigate('upload')}
                  active={currentPage === 'upload'}
                >
                  Upload
                </Link>
                <Link
                  onClick={() => onNavigate('dashboard')}
                  active={currentPage === 'dashboard'}
                >
                  Dashboard
                </Link>
              </nav>
            )}
          </div>

          <div className="flex items-center gap-4">
            {user && profile && (
              <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-purple-50 to-orange-50 rounded-lg border border-purple-200">
                <div className="flex items-center gap-2">
                  <Upload className="w-4 h-4 text-purple-600" />
                  <span className="text-sm font-semibold text-purple-900">
                    {profile.download_credits} Credits
                  </span>
                </div>
              </div>
            )}

            {user ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  title="Dashboard"
                >
                  <User className="w-5 h-5 text-gray-700" />
                </button>
                <button
                  onClick={() => signOut()}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-5 h-5 text-gray-700" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => onNavigate('landing')}
                className="px-5 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all font-medium"
              >
                Get Started
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
