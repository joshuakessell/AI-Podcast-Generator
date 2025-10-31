
import React, { useState, useEffect, useRef } from 'react';
import type { PodcastTurn } from '../types';
import { decode, decodeAudioData, createWavBlob } from '../utils/audio';
import { PlayIcon } from './icons/PlayIcon';
import { PauseIcon } from './icons/PauseIcon';
import { DownloadIcon } from './icons/DownloadIcon';

interface PodcastPlayerProps {
  script: PodcastTurn[];
  audioData: string;
  coverImageUrl: string;
  host1Name: string;
  host2Name: string;
  onReset: () => void;
}

// Fix: Cast window to `any` to allow access to `webkitAudioContext` for older browser compatibility.
const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

export const PodcastPlayer: React.FC<PodcastPlayerProps> = ({ script, audioData, coverImageUrl, host1Name, host2Name, onReset }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  
  useEffect(() => {
    const setupAudio = async () => {
      try {
        // Ensure context is running when we create the buffer
        if (audioContext.state === 'suspended') {
            await audioContext.resume();
        }
        const decodedBytes = decode(audioData);
        const buffer = await decodeAudioData(decodedBytes, audioContext, 24000, 1);
        setAudioBuffer(buffer);
      } catch (error) {
        console.error("Failed to decode audio data:", error);
      }
    };
    setupAudio();

    return () => {
      if (sourceRef.current) {
        sourceRef.current.stop();
        sourceRef.current.disconnect();
        sourceRef.current = null;
      }
      // We don't suspend the context here to allow it to be reused.
    };
  }, [audioData]);

  const togglePlayPause = async () => {
    if (!audioBuffer) return;

    if (isPlaying && sourceRef.current) {
      sourceRef.current.stop();
      // onended will fire, setting isPlaying to false
    } else {
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }
      const newSource = audioContext.createBufferSource();
      newSource.buffer = audioBuffer;
      newSource.connect(audioContext.destination);
      newSource.start();
      newSource.onended = () => {
        setIsPlaying(false);
        sourceRef.current = null;
      };
      sourceRef.current = newSource;
      setIsPlaying(true);
    }
  };

  const handleDownload = () => {
    if (!audioData) return;

    try {
      const pcmData = decode(audioData);
      const wavBlob = createWavBlob(pcmData);
      const url = URL.createObjectURL(wavBlob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = 'ai-podcast.wav';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Failed to create download link:", error);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
        <div className="flex flex-col md:flex-row gap-6">
            <div className="md:w-1/3 flex-shrink-0">
                <img src={coverImageUrl} alt="Podcast Cover" className="w-full h-auto rounded-lg shadow-lg aspect-square object-cover" />
                <div className="flex gap-4 mt-4">
                    <button onClick={togglePlayPause} className="flex-grow py-3 flex items-center justify-center gap-2 text-lg font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500 transition-all">
                        {isPlaying ? <><PauseIcon/> Pause</> : <><PlayIcon/> Play Podcast</>}
                    </button>
                    <button 
                        onClick={handleDownload} 
                        className="flex-shrink-0 px-4 py-3 text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-green-500 transition-all"
                        aria-label="Download Podcast"
                        title="Download Podcast"
                    >
                        <DownloadIcon />
                    </button>
                </div>
            </div>
            <div className="md:w-2/3">
                <h3 className="text-2xl font-bold mb-4 text-cyan-300">Transcript</h3>
                <div className="h-64 md:h-80 overflow-y-auto p-4 bg-gray-900 rounded-lg space-y-4 pr-2">
                    {script.map((turn, index) => (
                    <div key={index} className="flex flex-col">
                        <p className={`font-bold ${turn.speaker === host1Name ? 'text-indigo-400' : 'text-green-400'}`}>{turn.speaker}</p>
                        <p className="text-gray-300">{turn.dialogue}</p>
                    </div>
                    ))}
                </div>
            </div>
      </div>
      <button onClick={onReset} className="w-full py-2 text-md font-semibold text-gray-300 bg-gray-700 rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-gray-500 transition-colors">
        Create Another Podcast
      </button>
    </div>
  );
};
