import React, { useContext, useEffect, useState, useRef } from 'react';
import { AudioContext } from '../context/AudioContext';
import { Play, Pause, SkipBack, SkipForward, Repeat, Repeat1, Shuffle, Volume2, ListMusic } from 'lucide-react';

const PlayerBar = () => {
  const {
    currentSurah,
    currentAyahs,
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
    playNextAyah,
    playPreviousAyah,
    seek,
  } = useContext(AudioContext);

  const [seekValue, setSeekValue] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);
  const progressBarRef = useRef(null);

  useEffect(() => {
    if (!isSeeking) {
      setSeekValue(duration ? (currentTime / duration) * 100 : 0);
    }
  }, [currentTime, duration, isSeeking]);

  const formatTime = (time) => {
    if (!time || isNaN(time)) return '0:00';
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  const handleSeekChange = (e) => {
    setIsSeeking(true);
    setSeekValue(Number(e.target.value));
  };

  const handleSeekMouseUp = (e) => {
    setIsSeeking(false);
    const seekTo = (Number(e.target.value) / 100) * duration;
    seek(seekTo);
  };

  const handleProgressBarClick = (e) => {
    if (!progressBarRef.current || !duration) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    seek(pos * duration);
  };

  const handleVolumeChange = (e) => {
    setVolume(Number(e.target.value) / 100);
    if (isMuted && Number(e.target.value) > 0) setIsMuted(false);
  };

  const ayah = currentAyahs[currentAyahIndex];
  const repeatActive = repeatMode !== 'off';

  return (
    <footer className="player-bar">
      <div className="player-left">
        {currentSurah ? (
          <>
            <div
              className="player-cover"
              style={{
                background: `linear-gradient(135deg, #1db95433, #333)`,
              }}
            />
            <div className="player-track-meta">
              <div className="player-track-title">{currentSurah.englishName}</div>
              <div className="player-track-sub">
                {currentSurah.reciterName || currentSurah.reciterId}
                {ayah?.numberInSurah != null ? ` · Ayah ${ayah.numberInSurah}` : ''}
              </div>
            </div>
          </>
        ) : (
          <div className="player-track-meta">
            <div className="player-track-title muted">Quran recitation</div>
            <div className="player-track-sub muted">Choose a surah from Reciters</div>
          </div>
        )}
      </div>

      <div className="player-center">
        <div className="player-controls">
          <button
            type="button"
            className={`player-ctrl ${shuffle ? 'active' : ''}`}
            aria-label="Shuffle"
            onClick={() => setShuffle(!shuffle)}
          >
            <Shuffle size={18} />
          </button>
          <button type="button" className="player-ctrl" aria-label="Previous" onClick={playPreviousAyah} disabled={!currentSurah}>
            <SkipBack size={22} fill="currentColor" />
          </button>
          <button
            type="button"
            className="player-play"
            aria-label={isPlaying ? 'Pause' : 'Play'}
            onClick={togglePlayPause}
            disabled={!currentSurah}
          >
            {isPlaying ? <Pause size={22} fill="#000" /> : <Play size={22} fill="#000" className="play-offset" />}
          </button>
          <button type="button" className="player-ctrl" aria-label="Next" onClick={playNextAyah} disabled={!currentSurah}>
            <SkipForward size={22} fill="currentColor" />
          </button>
          <button
            type="button"
            className={`player-ctrl ${repeatActive ? 'active' : ''}`}
            aria-label="Repeat"
            onClick={cycleRepeat}
          >
            {repeatMode === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}
          </button>
        </div>
        <div className="player-timeline">
          <span className="player-time">{formatTime(currentTime)}</span>
          <div className="player-progress-wrap" ref={progressBarRef} onClick={handleProgressBarClick} role="presentation">
            <div className="player-progress-bg" />
            <div className="player-progress-fill" style={{ width: `${seekValue}%` }} />
            <input
              type="range"
              min="0"
              max="100"
              value={seekValue}
              onChange={handleSeekChange}
              onMouseUp={handleSeekMouseUp}
              onMouseLeave={(e) => isSeeking && handleSeekMouseUp(e)}
              className="player-progress-input"
              aria-label="Seek"
            />
          </div>
          <span className="player-time">{formatTime(duration)}</span>
        </div>
      </div>

      <div className="player-right">
        <button type="button" className="player-ctrl queue-btn" aria-label="Queue">
          <ListMusic size={18} />
        </button>
        <div className="player-volume">
          <button type="button" className="player-ctrl" aria-label="Mute" onClick={() => setIsMuted(!isMuted)}>
            <Volume2 size={18} />
          </button>
          <input
            type="range"
            min="0"
            max="100"
            value={isMuted ? 0 : volume * 100}
            onChange={handleVolumeChange}
            className="player-volume-slider"
            aria-label="Volume"
          />
        </div>
      </div>
    </footer>
  );
};

export default PlayerBar;
