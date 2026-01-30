
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.628.283a2 2 0 01-1.198.043l-2.431-.73a2 2 0 00-1.08.02L5 15.572M12 14v1m0-8V7m0 1v3m0 0h.01M10 3a2 2 0 114 0 2 2 0 01-4 0z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-gray-900 tracking-tight">PulmoScan <span className="text-blue-600">AI</span></span>
          </div>
          <nav className="hidden md:flex space-x-8">
            <a href="#" className="text-sm font-medium text-gray-500 hover:text-blue-600">Technology</a>
            <a href="#" className="text-sm font-medium text-gray-500 hover:text-blue-600">Accuracy</a>
            <a href="#" className="text-sm font-medium text-gray-500 hover:text-blue-600">Support</a>
          </nav>
          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
              System Active
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
