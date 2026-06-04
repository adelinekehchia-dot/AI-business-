import { useParams, Link } from 'react-router-dom';
import { Download, Share2, ArrowLeft, MoreHorizontal, Play } from 'lucide-react';

const VideoPreview = () => {
  const { id } = useParams();

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link to="/dashboard" className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h2 className="text-3xl font-bold">Pasta Recipe Explainer</h2>
          <p className="text-gray-500">Project ID: {id} • Generated 2 hours ago</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Video Player Mock */}
          <div className="aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl relative group">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 bg-indigo-600/90 rounded-full flex items-center justify-center text-white cursor-pointer hover:scale-110 transition-transform">
                <Play className="w-10 h-10 ml-2" />
              </div>
            </div>
            {/* Mock controls */}
            <div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-black/80 to-transparent p-6 flex items-end">
              <div className="h-1 flex-1 bg-gray-600 rounded-full overflow-hidden">
                <div className="w-1/3 h-full bg-indigo-500"></div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-6 bg-white rounded-2xl border border-gray-200 shadow-sm">
            <div className="flex gap-4">
              <button className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center gap-2">
                <Download className="w-5 h-5" />
                Download
              </button>
              <button className="px-6 py-2.5 rounded-xl font-bold border border-gray-200 hover:bg-gray-50 transition-all flex items-center gap-2">
                <Share2 className="w-5 h-5" />
                Share
              </button>
            </div>
            <button className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-gray-600">
              <MoreHorizontal className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h3 className="font-bold text-lg mb-4">Video Details</h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Visual Style</span>
                <span className="font-medium">Realistic</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Voice-over</span>
                <span className="font-medium">Adam (Warm)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Duration</span>
                <span className="font-medium">1:30</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h3 className="font-bold text-lg mb-4">AI Script</h3>
            <div className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">
              "First, start with boiling a large pot of salted water. The secret to perfect pasta is the salt! While the water boils, finely chop four cloves of garlic..."
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPreview;
