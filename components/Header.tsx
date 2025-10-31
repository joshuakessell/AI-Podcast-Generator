
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="text-center">
      <h1 className="text-4xl sm:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400 pb-2">
        AI Podcast Generator
      </h1>
      <p className="text-gray-400 mt-2 text-lg">
        Turn any topic into an NPR-style podcast in seconds.
      </p>
    </header>
  );
};
