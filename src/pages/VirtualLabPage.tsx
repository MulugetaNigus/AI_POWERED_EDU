import React from 'react';
import Header from '../components/Header';
import PhETSimulation from '../components/VirtualLab/PhETSimulation';

const VirtualLabPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="w-full">
        <Header />
      </div>

      {/* Main Content */}
      <div className="pt-20">
        <PhETSimulation isPremiumUser={true} />
      </div>
    </div>
  );
};

export default VirtualLabPage; 