import { useParams, Link } from 'react-router-dom';
import { Download, Share2, ArrowLeft, MoreHorizontal, Play, AlertCircle } from 'lucide-react';
import { useVideo } from '../hooks/useVideo';

const VideoPreview = () => {
  const { id } = useParams();
  const { data: video, isLoading, error } = useVideo(id);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 dark:text-gray-400 font-medium">Loading video details...</p>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 p-6 rounded-2xl flex items-center gap-4">
        <AlertCircle className="w-8 h-8" />
        <div>
          <h3 className="font-bold text-lg">Error loading video</h3>
          <p>The video you are looking for doesn't exist or there was an error fetching it.</p>
          <Link to="/dashboard" className="text-red-700 dark:text-red-400 underline font-bold mt-2 inline-block">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-8">
        <Link to="/dashboard" className="w-10 h-10 rounded-full border border-gray-200 dark:border-gray-700 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h2 className="text-3xl font-bold truncate max-w-2xl">{video.topic}</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Project ID: {id} • Created {new Date(video.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-sm font-bold uppercase tracking-wider self-start md:self-center">
          {video.status === 'COMPLETED' ? 'Ready' : video.status}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Video Player Mock */}
          <div className="aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl relative group">
            {video.status === 'COMPLETED' ? (
              <>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-20 h-20 bg-indigo-600/90 rounded-full flex items-center justify-center text-white cursor-pointer hover:scale-110 transition-transform">
                    <Play className="w-10 h-10 ml-2" />
                  </div>
                </div>
                {/* Mock controls */}
                <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-6 flex items-end">
                  <div className="h-1.5 flex-1 bg-gray-600/50 rounded-full overflow-hidden">
                    <div className="w-1/3 h-full bg-indigo-500"></div>
                  </div>
                </div>
              </>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white bg-gray-950">
                <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-6"></div>
                <h3 className="text-xl font-bold mb-2">Generating your video...</h3>
                <p className="text-gray-400">This usually takes 1-3 minutes.</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm transition-colors">
            <div className="flex gap-4">
              <button 
                disabled={video.status !== 'COMPLETED'}
                className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-200 dark:shadow-none"
              >
                <Download className="w-5 h-5" />
                Download
              </button>
              <button 
                disabled={video.status !== 'COMPLETED'}
                className="px-6 py-2.5 rounded-xl font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Share2 className="w-5 h-5" />
                Share
              </button>
            </div>
            <button className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
              <MoreHorizontal className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6 transition-colors">
            <h3 className="font-bold text-lg mb-4">Video Details</h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Visual Style</span>
                <span className="font-bold">{video.style}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Voice-over</span>
                <span className="font-bold">{video.voice}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Duration</span>
                <span className="font-bold">{video.duration || '1:30'}</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6 transition-colors">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">AI Script</h3>
              <div className="px-2 py-0.5 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-[10px] font-extrabold rounded uppercase tracking-wider">Generated</div>
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl border border-gray-100 dark:border-gray-700 italic">
              "{video.script || "Script is being generated based on your topic..."}"
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPreview;
