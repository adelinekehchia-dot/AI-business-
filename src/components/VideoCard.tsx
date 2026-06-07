import { Link } from 'react-router-dom';
import { Play, Clock, MoreVertical } from 'lucide-react';

interface VideoCardProps {
  video: {
    id: string;
    topic: string;
    status: string;
    createdAt: string;
    duration?: string;
  };
}

const VideoCard = ({ video }: VideoCardProps) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-all group">
      <div className="aspect-video bg-gray-100 dark:bg-gray-900 flex items-center justify-center relative">
        {video.status === 'COMPLETED' ? (
          <div className="w-12 h-12 bg-white/90 dark:bg-gray-800/90 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform cursor-pointer shadow-lg">
            <Play className="w-6 h-6 ml-1" />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 border-4 border-indigo-600 dark:border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{video.status}...</span>
          </div>
        )}
        {video.status === 'COMPLETED' && (
          <div className="absolute bottom-3 right-3 bg-black/70 text-white text-xs px-2 py-1 rounded">
            {video.duration || '1:30'}
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate pr-4">
            <Link to={`/video/${video.id}`}>{video.topic}</Link>
          </h3>
          <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{new Date(video.createdAt).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center gap-1 uppercase tracking-wider text-[10px] font-bold">
            <span className={video.status === 'COMPLETED' ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'}>
              {video.status}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
