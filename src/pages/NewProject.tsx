import { useState } from 'react';
import { Sparkles, MessageSquare, Image, Mic, ArrowRight, Play } from 'lucide-react';

const NewProject = () => {
  const [step, setStep] = useState(1);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-12">
        <h2 className="text-3xl font-bold mb-2">Create New Video</h2>
        <p className="text-gray-600">Follow the steps to generate your AI video.</p>
      </div>

      {/* Progress Bar */}
      <div className="flex gap-4 mb-12">
        {[1, 2, 3].map((s) => (
          <div 
            key={s} 
            className={`h-2 flex-1 rounded-full ${step >= s ? 'bg-indigo-600' : 'bg-gray-200'}`}
          />
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        {step === 1 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold">What's your video about?</h3>
              </div>
              <textarea 
                className="w-full h-40 px-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none resize-none"
                placeholder="E.g. A 1-minute explainer about the benefits of meditation for busy professionals..."
              />
            </div>
            <button 
              onClick={() => setStep(2)}
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
            >
              Next Step <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                  <Image className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold">Select Visual Style</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {['Realistic', 'Cinematic', '3D Render', 'Anime', 'Sketch', 'Digital Art'].map((style) => (
                  <button key={style} className="p-4 rounded-xl border border-gray-200 hover:border-indigo-600 hover:bg-indigo-50 transition-all text-left font-medium">
                    {style}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setStep(1)} className="flex-1 py-4 rounded-xl font-bold text-lg border border-gray-200 hover:bg-gray-50 transition-all">
                Back
              </button>
              <button onClick={() => setStep(3)} className="flex-1 bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                Next Step <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                  <Mic className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold">Choose Voice-over</h3>
              </div>
              <div className="space-y-4">
                {['Adam (Mature, Warm)', 'Bella (Soft, Friendly)', 'Charlie (Energetic, Young)', 'Doris (Professional, Clear)'].map((voice) => (
                  <button key={voice} className="w-full p-4 rounded-xl border border-gray-200 hover:border-indigo-600 hover:bg-indigo-50 transition-all text-left flex items-center justify-between group">
                    <span className="font-medium">{voice}</span>
                    <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-indigo-100 flex items-center justify-center">
                      <Play className="w-4 h-4 text-gray-500 group-hover:text-indigo-600" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setStep(2)} className="flex-1 py-4 rounded-xl font-bold text-lg border border-gray-200 hover:bg-gray-50 transition-all">
                Back
              </button>
              <button className="flex-1 bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                Generate Video <Sparkles className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewProject;
