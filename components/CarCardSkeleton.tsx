
import React from 'react';

const CarCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-[32px] overflow-hidden border border-gray-100 shadow-sm flex flex-col h-full animate-pulse">
      {/* Image Area Skeleton */}
      <div className="relative aspect-[16/10] bg-gray-200 overflow-hidden shrink-0">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" style={{ transform: 'translateX(-100%)' }}></div>
      </div>
      
      <div className="p-6 flex-1 flex flex-col">
        {/* Tightened Header Skeleton: mb-4 to mb-3 */}
        <div className="mb-3 min-h-[64px]">
          <div className="h-2 w-20 bg-gray-200 rounded-full mb-2"></div>
          <div className="h-6 w-3/4 bg-gray-200 rounded-lg"></div>
        </div>

        {/* Tightened Info Trigger Skeleton: mb-5 to mb-4 */}
        <div className="h-2 w-24 bg-gray-100 rounded-full mb-4"></div>
        
        {/* Tightened Specs Grid Skeleton: mb-4 to mb-3 */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="h-10 bg-gray-50 rounded-xl"></div>
          <div className="h-10 bg-gray-50 rounded-xl"></div>
          <div className="h-10 bg-gray-50 rounded-xl"></div>
        </div>

        {/* Tightened KM Badge Skeleton: mb-6 to mb-4 */}
        <div className="mb-4 h-10 bg-gray-50 rounded-2xl w-full"></div>
        
        {/* Price & Action Skeleton */}
        <div className="mt-auto pt-5 border-t border-gray-50 flex items-center justify-between">
          <div>
            <div className="h-2 w-16 bg-gray-100 rounded-full mb-1"></div>
            <div className="h-6 w-24 bg-gray-200 rounded-lg"></div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gray-200"></div>
        </div>
      </div>
    </div>
  );
};

export default CarCardSkeleton;
