
import React from 'react';

interface LoaderProps {
  step: string;
}

export const Loader: React.FC<LoaderProps> = ({ step }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 gap-4 animate-fade-in">
      <div className="w-16 h-16 border-4 border-t-transparent border-indigo-400 rounded-full animate-spin"></div>
      <p className="text-lg text-gray-300 mt-4">{step}</p>
      <p className="text-sm text-gray-500">This may take several minutes...</p>
    </div>
  );
};
