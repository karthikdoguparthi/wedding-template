import { AnimatePresence, motion } from 'framer-motion';
import { Music, Pause, Play, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { useMusic } from '../context/MusicContext';
import { extractTrackName } from '../lib/trackName';

export function MusicPlayer() {
  const { isPlaying, isMuted, volume, musicEnabled, musicUrl, togglePlay, toggleMute, setVolume } =
    useMusic();
  const [expanded, setExpanded] = useState(false);

  if (!musicEnabled) return null;

  const trackName = extractTrackName(musicUrl);

  return (
    <div className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2">
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-[#C59B43]/35 bg-[#FBF7F0]/95 backdrop-blur-md px-4 py-3 shadow-lg shadow-[#3B2621]/10 w-60"
          >
            <div className="flex items-center justify-between text-xs text-[#6E544C] mb-2 gap-2">
              <span className="flex items-center gap-1.5 font-medium text-[#7A232E] truncate">
                <Music className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate" title={trackName}>{trackName}</span>
              </span>
              <span className="tabular-nums font-medium shrink-0">{isMuted ? 0 : volume}%</span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute music' : 'Mute music'}
                className="p-1.5 rounded-full text-[#7A232E] hover:bg-[#7A232E]/10 transition-colors"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Music volume"
                className="w-full accent-[#7A232E] h-1.5 bg-[#E6D8C5] rounded-lg cursor-pointer"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-1 rounded-full border border-[#C59B43]/45 bg-[#FBF7F0]/95 backdrop-blur-md p-1.5 shadow-md shadow-[#3B2621]/10">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
          className="flex items-center gap-2 rounded-full bg-[#7A232E] text-[#FBF7F0] px-3 py-1.5 text-xs font-medium hover:bg-[#591620] transition-colors cursor-pointer"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{isPlaying ? 'Playing' : 'Play Music'}</span>
        </button>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          className="p-2 rounded-full text-[#3B2621] hover:bg-[#F4ECE0] transition-colors cursor-pointer"
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="w-4 h-4 text-[#7A232E]" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#7A232E]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-label="Toggle volume slider"
          aria-expanded={expanded}
          className={`p-2 rounded-full transition-colors cursor-pointer ${
            expanded ? 'bg-[#F4ECE0] text-[#7A232E]' : 'text-[#6E544C] hover:bg-[#F4ECE0]'
          }`}
          title="Volume settings"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

