import { Link } from 'react-router-dom';
import { Play, Clock, MoreVertical, Plus, AlertCircle } from 'lucide-react';
import { useProjects } from '../hooks/useProjects';

const Dashboard = () => {
  const { projects, isLoading, error } = useProjects();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 dark:text-gray-400 font-medium">Loading your projects...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 p-6 rounded-2xl flex items-center gap-4">
        <AlertCircle className="w-8 h-8" />
        <div>
          <h3 className="font-bold text-lg">Error loading projects</h3>
          <p>Please try again later or contact support if the issue persists.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold">Your Videos</h2>
        <Link to="/new-project" className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-lg shadow-indigo-200 dark:shadow-none">
          <Plus className="w-5 h-5" />
          Create New
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-700 transition-colors">
          <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <Play className="w-10 h-10 ml-1" />
          </div>
          <h3 className="text-xl font-bold mb-2">No videos yet</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-8">
            Ready to create your first AI-powered video? It only takes a few minutes.
          </p>
          <Link to="/new-project" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors inline-flex items-center gap-2 shadow-lg shadow-indigo-200 dark:shadow-none">
            Get Started <Plus className="w-5 h-5" />
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((video: any) => (
            <div key={video.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-all group">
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
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
