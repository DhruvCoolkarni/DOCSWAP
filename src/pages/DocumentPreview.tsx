import { useState, useEffect } from 'react';
import { ArrowLeft, Download, Lock, Star, FileText, Calendar, User } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Database } from '../lib/database.types';

type Document = Database['public']['Tables']['documents']['Row'];

interface DocumentPreviewProps {
  onNavigate: (page: string) => void;
  documentId: string;
}

export function DocumentPreview({ onNavigate, documentId }: DocumentPreviewProps) {
  const { user, profile, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const [document, setDocument] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [hasDownloaded, setHasDownloaded] = useState(false);
  const [showCreditModal, setShowCreditModal] = useState(false);

  useEffect(() => {
    fetchDocument();
    if (user) {
      checkIfDownloaded();
      fetchUserRating();
    }
  }, [documentId, user]);

  const fetchDocument = async () => {
    const { data } = await supabase
      .from('documents')
      .select('*')
      .eq('id', documentId)
      .maybeSingle();

    if (data) {
      setDocument(data);
    }
    setLoading(false);
  };

  const checkIfDownloaded = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('downloads')
      .select('id')
      .eq('user_id', user.id)
      .eq('document_id', documentId)
      .maybeSingle();

    setHasDownloaded(!!data);
  };

  const fetchUserRating = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('ratings')
      .select('rating')
      .eq('user_id', user.id)
      .eq('document_id', documentId)
      .maybeSingle();

    if (data) {
      setUserRating(data.rating);
    }
  };

  const handleDownload = async () => {
    if (!user || !document) return;

    if (!hasDownloaded && (!profile || profile.download_credits < 1)) {
      setShowCreditModal(true);
      return;
    }

    setDownloading(true);

    try {
      if (!hasDownloaded) {
        const { error } = await supabase
          .from('downloads')
          .insert({
            user_id: user.id,
            document_id: documentId,
          });

        if (error) throw error;
        await refreshProfile();
        setHasDownloaded(true);
      }

      window.open(document.file_url, '_blank');
      showToast('Document downloaded successfully!', 'success');
    } catch (error) {
      console.error('Error downloading:', error);
      showToast('Failed to download document', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const handleRating = async (rating: number) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('ratings')
        .upsert({
          user_id: user.id,
          document_id: documentId,
          rating,
        });

      if (error) throw error;

      setUserRating(rating);
      showToast('Rating submitted!', 'success');
      fetchDocument();
    } catch (error) {
      console.error('Error rating:', error);
      showToast('Failed to submit rating', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center">
        <div className="inline-block w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600">Document not found</p>
          <button
            onClick={() => onNavigate('browse')}
            className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            Back to Browse
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => onNavigate('browse')}
          className="flex items-center gap-2 text-purple-600 hover:text-purple-700 mb-6 font-medium"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Browse
        </button>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="aspect-[3/4] bg-gradient-to-br from-purple-100 via-pink-100 to-orange-100 relative">
              {document.preview_url ? (
                <img src={document.preview_url} alt={document.title} className="w-full h-full object-cover" />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <FileText className="w-32 h-32 text-purple-300" />
                </div>
              )}

              {!hasDownloaded && (
                <div className="absolute inset-0 backdrop-blur-sm bg-white/30 flex items-center justify-center">
                  <div className="bg-white rounded-2xl p-8 shadow-2xl text-center max-w-sm mx-4">
                    <Lock className="w-16 h-16 text-purple-600 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Preview Only</h3>
                    <p className="text-gray-600 mb-4">
                      Upload a document to unlock full access
                    </p>
                    {profile && profile.download_credits > 0 ? (
                      <p className="text-sm text-purple-600 font-semibold">
                        You have {profile.download_credits} credit{profile.download_credits !== 1 ? 's' : ''} available
                      </p>
                    ) : (
                      <p className="text-sm text-red-600 font-semibold">
                        You need credits to download
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <h1 className="text-3xl font-bold text-gray-900 flex-1">{document.title}</h1>
                <span className={`px-3 py-1 rounded-lg text-white text-sm font-bold ${
                  document.file_type === 'PDF' ? 'bg-red-500' :
                  document.file_type === 'PPT' ? 'bg-orange-500' :
                  document.file_type === 'DOC' ? 'bg-blue-500' : 'bg-green-500'
                }`}>
                  {document.file_type}
                </span>
              </div>

              {document.description && (
                <p className="text-gray-600 mb-4">{document.description}</p>
              )}

              <div className="flex items-center gap-4 text-sm text-gray-600 mb-6">
                <div className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  <span>{document.uploader_name || 'Anonymous'}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(document.created_at).toLocaleDateString()}</span>
                </div>
                <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                  {document.category}
                </span>
              </div>

              <div className="flex items-center gap-2 mb-6">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => handleRating(star)}
                      disabled={!user}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= (userRating || Math.round(Number(document.rating_avg)))
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <span className="text-sm text-gray-600">
                  {document.rating_avg > 0 ? Number(document.rating_avg).toFixed(1) : 'No ratings'} ({document.rating_count} rating{document.rating_count !== 1 ? 's' : ''})
                </span>
              </div>

              <button
                onClick={handleDownload}
                disabled={downloading}
                className={`w-full py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all ${
                  hasDownloaded
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl'
                }`}
              >
                {downloading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Downloading...
                  </>
                ) : hasDownloaded ? (
                  <>
                    <Download className="w-5 h-5" />
                    Download Again
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5" />
                    {profile && profile.download_credits > 0 ? 'Use 1 Credit to Download' : 'Upload to Download'}
                  </>
                )}
              </button>

              {!hasDownloaded && profile && profile.download_credits === 0 && (
                <button
                  onClick={() => onNavigate('upload')}
                  className="w-full mt-3 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold transition-all"
                >
                  Upload to Earn Credit
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {showCreditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4 text-gray-900">No Credits Available</h2>
            <p className="text-gray-600 mb-6">
              You need at least 1 download credit to access this document. Upload a document to earn credits!
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCreditModal(false)}
                className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowCreditModal(false);
                  onNavigate('upload');
                }}
                className="flex-1 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 font-medium"
              >
                Upload Document
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
