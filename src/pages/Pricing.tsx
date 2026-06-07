import { Check } from 'lucide-react';
import { toast } from 'sonner';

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

  const handleSelectPlan = (planName: string) => {
    if (planName === 'Business') {
      toast.info('Contacting sales... This feature is coming soon!');
    } else {
      toast.success(`Redirecting to ${planName} checkout...`);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-extrabold mb-4">Simple, Transparent Pricing</h2>
        <p className="text-xl text-gray-600 dark:text-gray-400">Choose the plan that's right for your video needs.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 px-4">
        {plans.map((plan) => (
          <div 
            key={plan.name} 
            className={`bg-white dark:bg-gray-800 rounded-3xl border p-8 relative flex flex-col transition-all duration-300 ${plan.popular ? 'border-indigo-600 dark:border-indigo-500 shadow-xl scale-105 z-10' : 'border-gray-200 dark:border-gray-700'}`}
          >
            {plan.popular && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-6 py-1.5 rounded-full text-sm font-bold tracking-wide shadow-lg shadow-indigo-200 dark:shadow-none">
                MOST POPULAR
              </div>
            )}
            <div className="mb-8">
              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{plan.description}</p>
            </div>
            <div className="mb-8 flex items-baseline gap-1">
              <span className="text-5xl font-extrabold">{plan.price}</span>
              <span className="text-gray-500 dark:text-gray-400 font-bold">/mo</span>
            </div>
            <ul className="space-y-4 mb-10 flex-1">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300 font-medium">
                  <div className="bg-green-100 dark:bg-green-900/30 p-1 rounded-full">
                    <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                  </div>
                  {feature}
                </li>
              ))}
            </ul>
            <button 
              onClick={() => handleSelectPlan(plan.name)}
              className={`w-full py-4 rounded-xl font-bold transition-all ${plan.popular ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200 dark:shadow-none' : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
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
