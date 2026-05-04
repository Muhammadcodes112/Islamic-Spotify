import React, { createContext, useRef, useEffect, useState, useCallback } from 'react';
import { quranApi } from '../services/api';

export const AudioContext = createContext();

export const AudioProvider = ({ children }) => {
  const [currentSurah, setCurrentSurah] = useState(null);
  const [currentAyahs, setCurrentAyahs] = useState([]);
  const [currentTranslations, setCurrentTranslations] = useState([]);
  const [currentAyahIndex, setCurrentAyahIndex] = useState(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('off'); // 'off' | 'context' | 'one'

  const audioRef = useRef(new Audio());
  const playbackIntentRef = useRef(false);
  const repeatModeRef = useRef(repeatMode);
  const shuffleRef = useRef(shuffle);

  useEffect(() => {
    repeatModeRef.current = repeatMode;
  }, [repeatMode]);
  useEffect(() => {
    shuffleRef.current = shuffle;
  }, [shuffle]);

  useEffect(() => {
    const audio = audioRef.current;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleDurationChange = () => setDuration(audio.duration || 0);

    const handleEnded = () => {
      setCurrentAyahIndex((prev) => {
        const ayahs = currentAyahsRef.current;
        if (!ayahs.length) return prev;

        if (repeatModeRef.current === 'one') {
          queueMicrotask(() => {
            audio.currentTime = 0;
            audio.play().catch(() => {});
          });
          return prev;
        }

        if (prev < ayahs.length - 1) {
          let next = prev + 1;
          if (shuffleRef.current && ayahs.length > 1) {
            let n = prev;
            while (n === prev) n = Math.floor(Math.random() * ayahs.length);
            next = n;
          }
          return next;
        }

        if (repeatModeRef.current === 'context') {
          return 0;
        }

        setIsPlaying(false);
        return 0;
      });
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
    };
  }, []);

  const currentAyahsRef = useRef(currentAyahs);
  useEffect(() => {
    currentAyahsRef.current = currentAyahs;
  }, [currentAyahs]);

  useEffect(() => {
    const audio = audioRef.current;
    if (currentAyahs.length > 0 && currentAyahs[currentAyahIndex]) {
      const ayah = currentAyahs[currentAyahIndex];
      const audioUrl = ayah.audio;
      audio.src = audioUrl;
      audio.load();

      const shouldPlay = playbackIntentRef.current || currentAyahIndex > 0;
      if (shouldPlay) {
        playbackIntentRef.current = false;
        audio.play().catch((e) => console.error('Playback blocked:', e));
      }
    }
  }, [currentAyahIndex, currentAyahs]);

  useEffect(() => {
    audioRef.current.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  const togglePlayPause = useCallback(() => {
    if (!currentSurah || !currentAyahs.length) return;
    const audio = audioRef.current;
    if (audio.paused) {
      playbackIntentRef.current = true;
      audio.play().catch((e) => console.error(e));
    } else {
      audio.pause();
    }
  }, [currentSurah, currentAyahs.length]);

  const playSurah = async (surahNumber, reciterId, reciterName = '') => {
    audioRef.current.pause();
    playbackIntentRef.current = true;
    setIsPlaying(false);
    setCurrentSurah(null);
    setCurrentAyahs([]);
    setCurrentTranslations([]);
    setCurrentAyahIndex(0);

    const [audioData, translationData] = await Promise.all([
      quranApi.getSurahAudio(surahNumber, reciterId),
      quranApi.getSurahTranslation(surahNumber, 'en.sahih'),
    ]);

    if (audioData?.ayahs?.length) {
      setCurrentSurah({
        number: audioData.number,
        name: audioData.name,
        englishName: audioData.englishName,
        englishNameTranslation: audioData.englishNameTranslation,
        reciterId,
        reciterName,
      });
      setCurrentAyahs(audioData.ayahs);
    }
    if (translationData?.ayahs) {
      setCurrentTranslations(translationData.ayahs);
    }
  };

  const playNextAyah = useCallback(() => {
    setCurrentAyahIndex((prev) => {
      const len = currentAyahsRef.current.length;
      if (!len) return prev;
      if (prev >= len - 1) {
        if (repeatModeRef.current === 'context') return 0;
        return prev;
      }
      if (shuffleRef.current && len > 1) {
        let n = prev;
        while (n === prev) n = Math.floor(Math.random() * len);
        return n;
      }
      return prev + 1;
    });
  }, []);

  const playPreviousAyah = useCallback(() => {
    const audio = audioRef.current;
    if (audio.currentTime > 2) {
      audio.currentTime = 0;
      return;
    }
    setCurrentAyahIndex((prev) => (prev > 0 ? prev - 1 : prev));
  }, []);

  const seek = useCallback((time) => {
    audioRef.current.currentTime = time;
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((m) => (m === 'off' ? 'context' : m === 'context' ? 'one' : 'off'));
  }, []);

  return (
    <AudioContext.Provider
      value={{
        currentSurah,
        currentAyahs,
        currentTranslations,
        currentAyahIndex,
        isPlaying,
        duration,
        currentTime,
        volume,
        isMuted,
        shuffle,
        repeatMode,
        setVolume,
        setIsMuted,
        setShuffle,
        cycleRepeat,
        togglePlayPause,
        playSurah,
        playNextAyah,
        playPreviousAyah,
        seek,
        setCurrentAyahIndex,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
};
