import { Link } from 'react-router-dom';
import { Play, Clock, MoreVertical, Plus } from 'lucide-react';

const Dashboard = () => {
  const videos = [
    { id: '1', title: 'How to make pasta', status: 'completed', date: '2 hours ago', duration: '1:30' },
    { id: '2', title: 'React for Beginners', status: 'rendering', date: '1 day ago', duration: '5:45' },
    { id: '3', title: 'Travel Vlog: Bali', status: 'completed', date: '3 days ago', duration: '2:15' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold">Your Videos</h2>
        <Link to="/new-project" className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Create New
        </Link>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map((video) => (
          <div key={video.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow group">
            <div className="aspect-video bg-gray-100 flex items-center justify-center relative">
              {video.status === 'completed' ? (
                <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform cursor-pointer shadow-lg">
                  <Play className="w-6 h-6 ml-1" />
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Rendering...</span>
                </div>
              )}
              {video.status === 'completed' && (
                <div className="absolute bottom-3 right-3 bg-black/70 text-white text-xs px-2 py-1 rounded">
                  {video.duration}
                </div>
              )}
            </div>
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg group-hover:text-indigo-600 transition-colors">
                  <Link to={`/video/${video.id}`}>{video.title}</Link>
                </h3>
                <button className="text-gray-400 hover:text-gray-600">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{video.date}</span>
                </div>
                <div className="flex items-center gap-1 uppercase tracking-wider text-[10px] font-bold">
                  <span className={video.status === 'completed' ? 'text-green-600' : 'text-amber-600'}>
                    {video.status}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
