import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

interface MusicContextValue {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number; // 0 to 100
  musicEnabled: boolean;
  musicUrl: string;
  startFromWelcome: () => void;
  togglePlay: () => void;
  toggleMute: () => void;
  setVolume: (val: number) => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

const SESSION_KEYS = {
  volume: 'wedding_music_volume',
  muted: 'wedding_music_muted',
  playing: 'wedding_music_playing',
};

export function MusicProvider({
  musicUrl,
  defaultVolume = 25,
  musicEnabled = true,
  children,
}: {
  musicUrl: string;
  defaultVolume?: number;
  musicEnabled?: boolean;
  children: React.ReactNode;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [volume, setVolumeState] = useState<number>(() => {
    const saved = sessionStorage.getItem(SESSION_KEYS.volume);
    if (saved !== null) {
      const parsed = Number(saved);
      if (!Number.isNaN(parsed)) return Math.min(100, Math.max(0, parsed));
    }
    return defaultVolume;
  });

  const [isMuted, setIsMuted] = useState<boolean>(() => {
    return sessionStorage.getItem(SESSION_KEYS.muted) === 'true';
  });

  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Create/keep single persistent Audio instance across navigation
  useEffect(() => {
    if (!musicEnabled || !musicUrl) return;
    if (!audioRef.current) {
      const audio = new Audio(musicUrl);
      audio.loop = true;
      audio.preload = 'auto';
      audioRef.current = audio;
    } else if (audioRef.current.src !== new URL(musicUrl, window.location.origin).href) {
      const wasPlaying = !audioRef.current.paused;
      audioRef.current.src = musicUrl;
      audioRef.current.load();
      if (wasPlaying) {
        audioRef.current.play().catch(() => {});
      }
    }
  }, [musicUrl, musicEnabled]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : Math.min(1, Math.max(0, volume / 100));
  }, [volume, isMuted]);

  const setVolume = useCallback((val: number) => {
    const clamped = Math.min(100, Math.max(0, Math.round(val)));
    setVolumeState(clamped);
    sessionStorage.setItem(SESSION_KEYS.volume, String(clamped));
    if (clamped > 0 && isMuted) {
      setIsMuted(false);
      sessionStorage.setItem(SESSION_KEYS.muted, 'false');
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      sessionStorage.setItem(SESSION_KEYS.muted, String(next));
      return next;
    });
  }, []);

  const playAudio = useCallback(async () => {
    if (!musicEnabled || !audioRef.current) return;
    try {
      audioRef.current.volume = isMuted ? 0 : Math.min(1, Math.max(0, volume / 100));
      await audioRef.current.play();
      setIsPlaying(true);
      sessionStorage.setItem(SESSION_KEYS.playing, 'true');
    } catch {
      // Browser blocked autoplay; user can click toggle manually
      setIsPlaying(false);
    }
  }, [isMuted, musicEnabled, volume]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !musicEnabled) return;
    if (audio.paused) {
      void playAudio();
    } else {
      audio.pause();
      setIsPlaying(false);
      sessionStorage.setItem(SESSION_KEYS.playing, 'false');
    }
  }, [musicEnabled, playAudio]);

  const startFromWelcome = useCallback(() => {
    if (!musicEnabled) return;
    const savedPref = sessionStorage.getItem(SESSION_KEYS.playing);
    if (savedPref === 'false') return;
    void playAudio();
  }, [musicEnabled, playAudio]);

  return (
    <MusicContext.Provider
      value={{
        isPlaying,
        isMuted,
        volume,
        musicEnabled,
        musicUrl,
        startFromWelcome,
        togglePlay,
        toggleMute,
        setVolume,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error('useMusic must be used inside MusicProvider');
  return ctx;
}

