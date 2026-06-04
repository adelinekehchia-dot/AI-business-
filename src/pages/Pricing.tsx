import { Check } from 'lucide-react';

const Pricing = () => {
  const plans = [
    {
      name: 'Basic',
      price: '$19',
      description: 'Perfect for beginners and hobbyists.',
      features: ['5 videos per month', '720p Resolution', 'AI Script Generator', 'Standard Voices'],
    },
    {
      name: 'Pro',
      price: '$49',
      description: 'For serious creators and businesses.',
      features: ['20 videos per month', '1080p HD Resolution', 'Premium AI Voices', 'Custom Branding', 'Priority Support'],
      popular: true,
    },
    {
      name: 'Business',
      price: '$149',
      description: 'Scale your content production.',
      features: ['Unlimited videos', '4K Ultra HD', 'API Access', 'Custom AI Models', 'Dedicated Manager'],
    },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
        <p className="text-xl text-gray-600">Choose the plan that's right for your video needs.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <div 
            key={plan.name} 
            className={`bg-white rounded-3xl border p-8 relative flex flex-col ${plan.popular ? 'border-indigo-600 shadow-xl scale-105 z-10' : 'border-gray-200'}`}
          >
            {plan.popular && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-4 py-1 rounded-full text-sm font-bold">
                MOST POPULAR
              </div>
            )}
            <div className="mb-8">
              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
              <p className="text-gray-500 text-sm">{plan.description}</p>
            </div>
            <div className="mb-8">
              <span className="text-4xl font-bold">{plan.price}</span>
              <span className="text-gray-500">/mo</span>
            </div>
            <ul className="space-y-4 mb-10 flex-1">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-sm text-gray-600">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
            <button 
              className={`w-full py-4 rounded-xl font-bold transition-all ${plan.popular ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200' : 'bg-gray-100 text-gray-900 hover:bg-gray-200'}`}
            >
              {plan.name === 'Business' ? 'Contact Sales' : 'Get Started'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Pricing;
