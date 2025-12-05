import FeatureAssistants from './_components/FeatureAssistants';
import Feedback from './_components/Feedback';
import History from './_components/History';

export default function Dashboard() {
  return (
    <div className="p-6 md:p-8 lg:p-10">
      <FeatureAssistants />
      
      <div className="mt-12 md:mt-16">
        <div className="flex items-center gap-2 mb-6">
          <div className="h-1 w-8 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"></div>
          <h2 className="text-xl font-semibold text-gray-900">Your Activity</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <History />
          <Feedback />
        </div>
      </div>
    </div>
  );
}
