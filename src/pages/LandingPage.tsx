import { Link } from 'react-router-dom';
import { Video, Sparkles, Clock, DollarSign, ChevronRight } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
        <div className="flex items-center gap-2 font-bold text-2xl text-indigo-600">
          <Video className="w-8 h-8" />
          <span>VidForge AI</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/login" className="text-gray-600 hover:text-indigo-600 font-medium">Login</Link>
          <Link to="/signup" className="bg-indigo-600 text-white px-6 py-2 rounded-full font-medium hover:bg-indigo-700 transition-colors">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h1 className="text-6xl font-extrabold text-gray-900 tracking-tight mb-6">
          Turn Ideas into <span className="text-indigo-600">Pro Videos</span> in Minutes
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
          VidForge AI uses cutting-edge AI to generate scripts, visuals, and voice-overs. 
          Perfect for creators, teachers, and businesses.
        </p>
        <div className="flex justify-center gap-4">
          <Link to="/signup" className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all flex items-center gap-2">
            Create Your First Video <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-16">Why Choose VidForge AI?</h2>
          <div className="grid md:grid-cols-3 gap-12">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
              <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-4">AI-Powered Creativity</h3>
              <p className="text-gray-600">Just give us a topic, and we'll handle the script, images, and voice-overs automatically.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
              <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Clock className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-4">Save Days of Work</h3>
              <p className="text-gray-600">What used to take days of editing now takes minutes. Focus on your ideas, not technical hurdles.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
              <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <DollarSign className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-4">Fraction of the Cost</h3>
              <p className="text-gray-600">Professional video production for the price of a coffee. Scale your content without breaking the bank.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-100 text-center text-gray-500">
        <p>&copy; 2024 VidForge AI. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
