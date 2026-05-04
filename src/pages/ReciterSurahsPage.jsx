import React, { useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { Play, Heart, ListPlus } from 'lucide-react';
import { AudioContext } from '../context/AudioContext';
import { useLibrary } from '../context/LibraryContext';
import { quranApi } from '../services/api';

export default function ReciterSurahsPage() {
  const location = useLocation();
  const { reciterId: rawId } = useParams();
  const reciterId = rawId ? decodeURIComponent(rawId) : '';
  const { playSurah, currentSurah, isPlaying, togglePlayPause } = useContext(AudioContext);
  const { isLiked, toggleLike, pushRecent, playlists, addToPlaylist } = useLibrary();

  const [surahs, setSurahs] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let c = false;
    (async () => {
      setLoading(true);
      const [s, editions] = await Promise.all([quranApi.getSurahMetaData(), quranApi.getAudioEditions()]);
      if (c) return;
      setSurahs(Array.isArray(s) ? s : []);
      const m = Array.isArray(editions) ? editions.find((e) => e.identifier === reciterId) : null;
      setMeta(m || { englishName: reciterId, name: '', identifier: reciterId });
      setLoading(false);
    })();
    return () => {
      c = true;
    };
  }, [reciterId]);

  const reciterName = meta?.englishName || reciterId;

  const playingThisReciter = currentSurah?.reciterId === reciterId;

  const handlePlaySurah = async (surah) => {
    await playSurah(surah.number, reciterId, reciterName);
    pushRecent({
      reciterId,
      surahNumber: surah.number,
      englishName: surah.englishName,
      surahName: surah.name,
      reciterName,
    });
  };

  const addToPlPrompt = (surah) => {
    if (!playlists.length) {
      window.alert('Create a playlist from Your Library first.');
      return;
    }
    const names = playlists.map((p, i) => `${i + 1}. ${p.name}`).join('\n');
    const choice = window.prompt(`Add to playlist (enter number):\n${names}`);
    const n = parseInt(choice, 10);
    if (!Number.isFinite(n) || n < 1 || n > playlists.length) return;
    const pl = playlists[n - 1];
    addToPlaylist(pl.id, {
      reciterId,
      surahNumber: surah.number,
      englishName: surah.englishName,
      surahName: surah.name,
      reciterName,
    });
  };

  const rows = useMemo(() => surahs, [surahs]);

  useEffect(() => {
    const num = location.state?.openSurah;
    if (!num || !rows.length) return;
    requestAnimationFrame(() => {
      document.getElementById(`surah-row-${num}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }, [location.state, rows]);

  return (
    <div className="reciter-detail-page">
      <div className="pl-hero">
        <div className="pl-hero-art reciter-hero-art" />
        <div className="pl-hero-text">
          <span className="pl-hero-eyebrow">Reciter</span>
          <h1 className="pl-hero-title">{reciterName}</h1>
          <p className="pl-hero-meta">{meta?.name}</p>
        </div>
      </div>

      {loading ? (
        <p className="muted">Loading surahs…</p>
      ) : (
        <div className="track-table-wrap">
          <div className="track-table-head">
            <span className="col-idx">#</span>
            <span className="col-title">Title</span>
            <span className="col-actions" />
          </div>
          <ul className="track-table">
            {rows.map((s) => {
              const liked = isLiked(reciterId, s.number);
              const isCurrent = playingThisReciter && currentSurah?.number === s.number;
              return (
                <li key={s.number} id={`surah-row-${s.number}`} className="track-row">
                  <span className="col-idx muted">{s.number}</span>
                  <div className="col-title">
                    <button type="button" className="track-title-btn" onClick={() => handlePlaySurah(s)}>
                      <span className="track-name">{s.englishName}</span>
                      <span className="track-sub muted">{s.name}</span>
                    </button>
                  </div>
                  <div className="col-actions row-actions">
                    {isCurrent && (
                      <button
                        type="button"
                        className="icon-pill"
                        onClick={togglePlayPause}
                        aria-label={isPlaying ? 'Pause' : 'Play'}
                      >
                        {isPlaying ? <span className="pause-glyph">❚❚</span> : <Play size={18} fill="currentColor" />}
                      </button>
                    )}
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={liked ? 'Unlike' : 'Like'}
                      onClick={() =>
                        toggleLike(reciterId, s.number, {
                          englishName: s.englishName,
                          surahName: s.name,
                          reciterName,
                        })
                      }
                    >
                      <Heart size={18} fill={liked ? '#1db954' : 'none'} color={liked ? '#1db954' : 'currentColor'} />
                    </button>
                    <button type="button" className="icon-btn" aria-label="Add to playlist" onClick={() => addToPlPrompt(s)}>
                      <ListPlus size={20} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
