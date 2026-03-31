import { ArrowRight, Upload, Download, Sparkles, Shield, Zap, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface LandingProps {
  onNavigate: (page: string) => void;
}

export function Landing({ onNavigate }: LandingProps) {
  const { user, signInWithGoogle } = useAuth();

  const handleGetStarted = async () => {
    if (user) {
      onNavigate('browse');
    } else {
      try {
        await signInWithGoogle();
      } catch (error) {
        console.error('Error signing in:', error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <div className="inline-block mb-4 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full text-sm font-semibold">
            Welcome to DocSwap
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 bg-clip-text text-transparent leading-tight">
            Give Knowledge,<br />Get Knowledge
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            A vibrant community where documents, presentations, and notes are exchanged freely.
            Share your work, unlock unlimited downloads.
          </p>
          <button
            onClick={handleGetStarted}
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Start Swapping
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-20">
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-purple-100 hover:shadow-xl transition-shadow">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mb-4">
              <Upload className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Upload & Earn</h3>
            <p className="text-gray-600">
              Share your documents, presentations, or notes. Each upload earns you 1 download credit.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-lg border border-teal-100 hover:shadow-xl transition-shadow">
            <div className="w-14 h-14 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-xl flex items-center justify-center mb-4">
              <Download className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Browse & Download</h3>
            <p className="text-gray-600">
              Explore thousands of documents. Use your credits to unlock and download what you need.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-lg border border-orange-100 hover:shadow-xl transition-shadow">
            <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-pink-500 rounded-xl flex items-center justify-center mb-4">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Fair Exchange</h3>
            <p className="text-gray-600">
              Everyone contributes, everyone benefits. A sustainable knowledge-sharing ecosystem.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-12 mb-20">
          <h2 className="text-3xl font-bold text-center mb-12 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Sign Up Free</h3>
              <p className="text-gray-600">
                Create your account in seconds using Google. No credit card required.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-cyan-500 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Upload Content</h3>
              <p className="text-gray-600">
                Share your documents, notes, or presentations. Earn 1 credit per upload.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-pink-500 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Download Freely</h3>
              <p className="text-gray-600">
                Use your credits to unlock and download any document you need.
              </p>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-gradient-to-br from-purple-100 to-pink-100 p-6 rounded-2xl">
            <Shield className="w-10 h-10 text-purple-600 mb-3" />
            <h4 className="font-bold text-gray-900 mb-2">Safe & Secure</h4>
            <p className="text-sm text-gray-700">
              Your files are stored securely with enterprise-grade encryption.
            </p>
          </div>

          <div className="bg-gradient-to-br from-teal-100 to-cyan-100 p-6 rounded-2xl">
            <Zap className="w-10 h-10 text-teal-600 mb-3" />
            <h4 className="font-bold text-gray-900 mb-2">Lightning Fast</h4>
            <p className="text-sm text-gray-700">
              Instant uploads and downloads. No waiting, no limits.
            </p>
          </div>

          <div className="bg-gradient-to-br from-orange-100 to-pink-100 p-6 rounded-2xl">
            <Users className="w-10 h-10 text-orange-600 mb-3" />
            <h4 className="font-bold text-gray-900 mb-2">Growing Community</h4>
            <p className="text-sm text-gray-700">
              Join thousands of students, professionals, and educators.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
