import { Star, FileText } from 'lucide-react';

interface DocumentCardProps {
  id: string;
  title: string;
  category: string;
  fileType: string;
  uploaderName: string;
  ratingAvg: number;
  ratingCount: number;
  previewUrl?: string | null;
  onClick: () => void;
}

export function DocumentCard({
  title,
  category,
  fileType,
  uploaderName,
  ratingAvg,
  ratingCount,
  previewUrl,
  onClick,
}: DocumentCardProps) {
  const categoryColors: Record<string, string> = {
    Education: 'bg-blue-100 text-blue-700 border-blue-200',
    Business: 'bg-purple-100 text-purple-700 border-purple-200',
    Creative: 'bg-pink-100 text-pink-700 border-pink-200',
    Tech: 'bg-teal-100 text-teal-700 border-teal-200',
  };

  const fileTypeColors: Record<string, string> = {
    PDF: 'bg-red-500',
    PPT: 'bg-orange-500',
    DOC: 'bg-blue-500',
    NOTE: 'bg-green-500',
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all cursor-pointer border border-gray-200 overflow-hidden group"
    >
      <div className="aspect-[4/3] bg-gradient-to-br from-purple-100 via-pink-100 to-orange-100 flex items-center justify-center relative overflow-hidden">
        {previewUrl ? (
          <img src={previewUrl} alt={title} className="w-full h-full object-cover" />
        ) : (
          <FileText className="w-20 h-20 text-purple-300 group-hover:scale-110 transition-transform" />
        )}
        <div className={`absolute top-3 right-3 px-2 py-1 ${fileTypeColors[fileType] || 'bg-gray-500'} text-white text-xs font-bold rounded`}>
          {fileType}
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-bold text-gray-900 line-clamp-2 flex-1 group-hover:text-purple-600 transition-colors">
            {title}
          </h3>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <span className={`text-xs px-2 py-1 rounded-full border font-medium ${categoryColors[category] || 'bg-gray-100 text-gray-700 border-gray-200'}`}>
            {category}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm text-gray-600">
          <span className="truncate">by {uploaderName || 'Anonymous'}</span>
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="font-semibold text-gray-900">
              {ratingAvg > 0 ? ratingAvg.toFixed(1) : 'N/A'}
            </span>
            <span className="text-gray-500">({ratingCount})</span>
          </div>
        </div>
      </div>
    </div>
  );
}
