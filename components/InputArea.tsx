
import React, { useState, useRef } from 'react';
import { UploadIcon } from './icons/UploadIcon';
import type { HostProfile, VoiceName } from '../types';
import { PREBUILT_VOICES } from '../types';

interface InputAreaProps {
  onGenerate: (topic: string, fileContent: string, host1: HostProfile, host2: HostProfile) => void;
}

const HostCustomizer: React.FC<{
    hostNum: number,
    host: HostProfile,
    setHost: React.Dispatch<React.SetStateAction<HostProfile>>
}> = ({ hostNum, host, setHost }) => {
    return (
        <div className="flex flex-col gap-3">
            <h3 className="font-semibold text-lg text-gray-300">Host {hostNum}</h3>
            <div>
                <label htmlFor={`host${hostNum}-name`} className="block text-sm font-medium text-gray-400 mb-1">Name</label>
                <input
                    id={`host${hostNum}-name`}
                    type="text"
                    value={host.name}
                    onChange={(e) => setHost({ ...host, name: e.target.value })}
                    className="w-full p-2 bg-gray-800 rounded-md focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-shadow text-sm"
                />
            </div>
            <div>
                <label htmlFor={`host${hostNum}-personality`} className="block text-sm font-medium text-gray-400 mb-1">Personality</label>
                <textarea
                    id={`host${hostNum}-personality`}
                    value={host.personality}
                    onChange={(e) => setHost({ ...host, personality: e.target.value })}
                    className="w-full p-2 bg-gray-800 rounded-md focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-shadow resize-none text-sm h-20"
                    rows={2}
                />
            </div>
            <div>
                <label htmlFor={`host${hostNum}-voice`} className="block text-sm font-medium text-gray-400 mb-1">Voice</label>
                <select
                    id={`host${hostNum}-voice`}
                    value={host.voice}
                    onChange={(e) => setHost({ ...host, voice: e.target.value as VoiceName })}
                    className="w-full p-2 bg-gray-800 rounded-md focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-shadow text-sm"
                >
                    {Object.entries(PREBUILT_VOICES).map(([apiKey, displayName]) => (
                        <option key={apiKey} value={apiKey}>{displayName}</option>
                    ))}
                </select>
            </div>
        </div>
    );
};


export const InputArea: React.FC<InputAreaProps> = ({ onGenerate }) => {
  const [topic, setTopic] = useState('');
  const [fileContent, setFileContent] = useState('');
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  
  const [host1, setHost1] = useState<HostProfile>({ name: 'Alex', personality: 'Curious and informative', voice: 'Puck' });
  const [host2, setHost2] = useState<HostProfile>({ name: 'Ben', personality: 'Skeptical and witty', voice: 'Kore' });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        setFileContent(text);
        setFileName(file.name);
        setValidationError(null); // Clear validation error if a file is uploaded
      };
      reader.readAsText(file);
    }
  };

  const handleTopicChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newTopic = e.target.value;
    setTopic(newTopic);
    if (validationError && newTopic.trim().length >= 10) {
      setValidationError(null);
    }
  };

  const handleGenerateClick = () => {
    const trimmedTopic = topic.trim();
    
    // Validate only if no file is provided
    if (!fileContent.trim()) {
      if (!trimmedTopic) {
        setValidationError('Please provide a topic or upload a document.');
        return;
      }
      if (trimmedTopic.length < 10) {
        setValidationError('Please make your topic more descriptive (at least 10 characters).');
        return;
      }
    }

    setValidationError(null);
    onGenerate(topic, fileContent, host1, host2);
  };
  
  const handleRemoveFile = () => {
    setFileContent('');
    setFileName('');
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold text-center text-gray-300">What should we talk about?</h2>
      <textarea
        value={topic}
        onChange={handleTopicChange}
        placeholder="Enter a book title, subject, or a detailed prompt..."
        className="w-full p-3 bg-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-shadow resize-none h-28"
        rows={4}
      />
      {validationError && !fileContent && (
        <p className="text-sm text-red-400 -mt-2 text-center">{validationError}</p>
      )}
      <div className="flex items-center justify-center text-gray-400">
        <span className="flex-grow border-t border-gray-600"></span>
        <span className="mx-4">OR</span>
        <span className="flex-grow border-t border-gray-600"></span>
      </div>
      
      {!fileName ? (
        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-700/50 hover:bg-gray-700 transition-colors">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <UploadIcon />
                <p className="mb-2 text-sm text-gray-400"><span className="font-semibold">Click to upload a document</span></p>
                <p className="text-xs text-gray-500">TXT, MD, etc. (max 1MB)</p>
            </div>
            <input ref={fileInputRef} id="dropzone-file" type="file" className="hidden" onChange={handleFileChange} accept=".txt,.md,.text" />
        </label>
      ) : (
        <div className="flex items-center justify-between w-full p-3 bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-300 truncate">{fileName}</p>
            <button onClick={handleRemoveFile} className="text-red-400 hover:text-red-500 font-bold ml-4">&times;</button>
        </div>
      )}

      <div className="flex flex-col gap-2 mt-2">
        <button onClick={() => setIsCustomizing(!isCustomizing)} className="text-indigo-400 hover:text-indigo-300 transition-colors text-sm font-medium self-start p-1 rounded">
            {isCustomizing ? '▼ Hide Character Customization' : '▶ Show Character Customization'}
        </button>
        {isCustomizing && (
            <div className="grid md:grid-cols-2 gap-x-6 gap-y-4 mb-2 p-4 bg-gray-700/50 rounded-lg animate-fade-in border border-gray-700">
                <HostCustomizer hostNum={1} host={host1} setHost={setHost1} />
                <HostCustomizer hostNum={2} host={host2} setHost={setHost2} />
            </div>
        )}
      </div>

      <button
        onClick={handleGenerateClick}
        disabled={!topic.trim() && !fileContent.trim()}
        className="w-full py-3 mt-2 text-lg font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500 transition-all disabled:bg-gray-600 disabled:cursor-not-allowed"
      >
        Generate Podcast
      </button>
    </div>
  );
};
