import { useState, useEffect } from 'react';
import { Upload, Download, FileText, Award } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Database } from '../lib/database.types';

type Document = Database['public']['Tables']['documents']['Row'];

interface DashboardProps {
  onNavigate: (page: string, data?: unknown) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const { user, profile } = useAuth();
  const [uploadedDocs, setUploadedDocs] = useState<Document[]>([]);
  const [downloadedDocs, setDownloadedDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);

  const fetchUserData = async () => {
    if (!user) return;

    setLoading(true);

    const { data: uploaded } = await supabase
      .from('documents')
      .select('*')
      .eq('uploader_id', user.id)
      .order('created_at', { ascending: false });

    if (uploaded) {
      setUploadedDocs(uploaded);
    }

    const { data: downloads } = await supabase
      .from('downloads')
      .select('document_id, documents(*)')
      .eq('user_id', user.id)
      .order('downloaded_at', { ascending: false });

    if (downloads) {
      const docs = downloads
        .map((d) => d.documents)
        .filter((doc): doc is Document => doc !== null);
      setDownloadedDocs(docs);
    }

    setLoading(false);
  };

  if (!user || !profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center">
        <p className="text-gray-600">Please sign in to view your dashboard</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center">
        <div className="inline-block w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            My Dashboard
          </h1>
          <p className="text-gray-600">
            Track your uploads, downloads, and credits
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-600">Download Credits</h3>
              <Award className="w-8 h-8 text-purple-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{profile.download_credits}</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-teal-500">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-600">Total Uploads</h3>
              <Upload className="w-8 h-8 text-teal-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{profile.upload_count}</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-600">Total Downloads</h3>
              <Download className="w-8 h-8 text-orange-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{downloadedDocs.length}</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-pink-500">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-600">Documents</h3>
              <FileText className="w-8 h-8 text-pink-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{uploadedDocs.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Profile Information</h2>
          </div>
          <div className="space-y-3">
            <div>
              <span className="text-sm font-semibold text-gray-600">Email:</span>
              <p className="text-gray-900">{profile.email}</p>
            </div>
            {profile.name && (
              <div>
                <span className="text-sm font-semibold text-gray-600">Name:</span>
                <p className="text-gray-900">{profile.name}</p>
              </div>
            )}
            <div>
              <span className="text-sm font-semibold text-gray-600">Member since:</span>
              <p className="text-gray-900">{new Date(profile.created_at).toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">My Uploads</h2>
            {uploadedDocs.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No uploads yet</p>
                <button
                  onClick={() => onNavigate('upload')}
                  className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  Upload Document
                </button>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {uploadedDocs.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => onNavigate('preview', { documentId: doc.id })}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-purple-50 cursor-pointer transition-colors border border-gray-200"
                  >
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded flex items-center justify-center flex-shrink-0">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{doc.title}</p>
                      <p className="text-xs text-gray-600">
                        {doc.category} • {doc.file_type}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs text-gray-600">
                        {new Date(doc.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">My Downloads</h2>
            {downloadedDocs.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Download className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No downloads yet</p>
                <button
                  onClick={() => onNavigate('browse')}
                  className="mt-4 px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
                >
                  Browse Documents
                </button>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {downloadedDocs.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => onNavigate('preview', { documentId: doc.id })}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-teal-50 cursor-pointer transition-colors border border-gray-200"
                  >
                    <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-cyan-500 rounded flex items-center justify-center flex-shrink-0">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{doc.title}</p>
                      <p className="text-xs text-gray-600">
                        {doc.category} • {doc.file_type}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs text-gray-600">by {doc.uploader_name}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
