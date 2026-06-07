import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, MessageSquare, Image, Mic, ArrowRight, Play, AlertCircle } from 'lucide-react';
import { useProjects } from '../hooks/useProjects';

const NewProject = () => {
  const [step, setStep] = useState(1);
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState('Realistic');
  const [voice, setVoice] = useState('Adam (Mature, Warm)');
  const [error, setError] = useState('');
  const { createProject, isCreating } = useProjects();
  const navigate = useNavigate();

  const handleGenerate = async () => {
    setError('');
    try {
      const project = await createProject({ topic, style, voice });
      navigate(`/video/${project.id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create project');
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-12 text-center md:text-left">
        <h2 className="text-3xl font-bold mb-2">Create New Video</h2>
        <p className="text-gray-600 dark:text-gray-400 font-medium">Follow the steps to generate your AI video.</p>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 rounded-xl flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Progress Bar */}
      <div className="flex gap-4 mb-12">
        {[1, 2, 3].map((s) => (
          <div 
            key={s} 
            className={`h-2 flex-1 rounded-full transition-all duration-300 ${step >= s ? 'bg-indigo-600 shadow-sm shadow-indigo-200 dark:shadow-none' : 'bg-gray-200 dark:bg-gray-700'}`}
          />
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700 p-8 transition-colors">
        {step === 1 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold">What's your video about?</h3>
              </div>
              <textarea 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full h-48 px-6 py-4 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none resize-none transition-all"
                placeholder="E.g. A 1-minute explainer about the benefits of meditation for busy professionals..."
              />
            </div>
            <button 
              onClick={() => setStep(2)}
              disabled={!topic.trim()}
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-200 dark:shadow-none"
            >
              Next Step <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center">
                  <Image className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold">Select Visual Style</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {['Realistic', 'Cinematic', '3D Render', 'Anime', 'Sketch', 'Digital Art'].map((s) => (
                  <button 
                    key={s} 
                    onClick={() => setStyle(s)}
                    className={`p-6 rounded-2xl border transition-all text-left font-bold ${style === s ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-600/20' : 'border-gray-200 dark:border-gray-700 hover:border-indigo-200 dark:hover:border-indigo-800 hover:bg-gray-50 dark:hover:bg-gray-900/50'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setStep(1)} className="flex-1 py-4 rounded-xl font-bold text-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-900 transition-all">
                Back
              </button>
              <button onClick={() => setStep(3)} className="flex-1 bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 dark:shadow-none">
                Next Step <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center">
                  <Mic className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold">Choose Voice-over</h3>
              </div>
              <div className="space-y-3">
                {['Adam (Mature, Warm)', 'Bella (Soft, Friendly)', 'Charlie (Energetic, Young)', 'Doris (Professional, Clear)'].map((v) => (
                  <button 
                    key={v} 
                    onClick={() => setVoice(v)}
                    className={`w-full p-5 rounded-2xl border transition-all text-left flex items-center justify-between group ${voice === v ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-600/20' : 'border-gray-200 dark:border-gray-700 hover:border-indigo-200 dark:hover:border-indigo-800 hover:bg-gray-50 dark:hover:bg-gray-900/50'}`}
                  >
                    <span className="font-bold">{v}</span>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${voice === v ? 'bg-indigo-200 dark:bg-indigo-800 text-indigo-600 dark:text-indigo-300' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900'}`}>
                      <Play className="w-5 h-5 ml-0.5" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setStep(2)} className="flex-1 py-4 rounded-xl font-bold text-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-900 transition-all">
                Back
              </button>
              <button 
                onClick={handleGenerate}
                disabled={isCreating}
                className="flex-1 bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-200 dark:shadow-none"
              >
                {isCreating ? (
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>Generate Video <Sparkles className="w-5 h-5" /></>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewProject;
