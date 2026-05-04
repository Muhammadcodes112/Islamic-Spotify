import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';
import { quranApi, FEATURED_RECITER_IDS } from '../services/api';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function HomePage() {
  const { user } = useContext(AuthContext);
  const { recent, playlists } = useLibrary();
  const [editions, setEditions] = useState([]);
  const [surahs, setSurahs] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [e, s] = await Promise.all([quranApi.getAudioEditions(), quranApi.getSurahMetaData()]);
      if (!cancelled) {
        setEditions(Array.isArray(e) ? e : []);
        setSurahs(Array.isArray(s) ? s : []);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const featured = useMemo(() => {
    const map = new Map(editions.map((x) => [x.identifier, x]));
    return FEATURED_RECITER_IDS.map((id) => map.get(id)).filter(Boolean);
  }, [editions]);

  const popularSurahs = useMemo(() => surahs.filter((s) => [1, 2, 36, 55, 67, 18].includes(s.number)), [surahs]);

  return (
    <div className="page-home">
      <section className="hero-greeting">
        <h1 className="page-title">
          {greeting()}
          {user ? `, ${user.name}` : ''}
        </h1>
      </section>

      {recent.length > 0 && (
        <section className="sp-section">
          <h2 className="sp-section-title">Recently played</h2>
          <div className="sp-card-row">
            {recent.slice(0, 8).map((r) => (
              <Link
                key={r.key}
                to={`/reciters/${encodeURIComponent(r.reciterId)}`}
                className="sp-card sp-card-sm"
              >
                <div className="sp-card-art sp-card-art-q">{r.surahNumber}</div>
                <div className="sp-card-meta">
                  <span className="sp-card-title">{r.englishName || `Surah ${r.surahNumber}`}</span>
                  <span className="sp-card-sub">{r.reciterName || r.reciterId}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {playlists.length > 0 && (
        <section className="sp-section">
          <div className="sp-section-head">
            <h2 className="sp-section-title">Your playlists</h2>
            <Link to="/library" className="sp-show-all">
              Show all
            </Link>
          </div>
          <div className="sp-card-row">
            {playlists.slice(0, 6).map((pl) => (
              <Link key={pl.id} to={`/playlist/${pl.id}`} className="sp-card sp-card-sm">
                <div className="sp-card-art sp-card-art-pl" />
                <div className="sp-card-meta">
                  <span className="sp-card-title">{pl.name}</span>
                  <span className="sp-card-sub">Playlist · {pl.items.length} surahs</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="sp-section">
        <h2 className="sp-section-title">Featured reciters</h2>
        <div className="sp-card-row">
          {featured.map((rec) => (
            <Link key={rec.identifier} to={`/reciters/${encodeURIComponent(rec.identifier)}`} className="sp-card">
              <div className="sp-card-art sp-card-art-rec" />
              <div className="sp-card-meta">
                <span className="sp-card-title">{rec.englishName || rec.name}</span>
                <span className="sp-card-sub">Reciter</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="sp-section">
        <h2 className="sp-section-title">Popular surahs</h2>
        <div className="sp-card-row">
          {popularSurahs.map((s) => (
            <Link key={s.number} to="/reciters/ar.alafasy" state={{ openSurah: s.number }} className="sp-card sp-card-sm">
              <div className="sp-card-art sp-card-art-q">{s.number}</div>
              <div className="sp-card-meta">
                <span className="sp-card-title">{s.englishName}</span>
                <span className="sp-card-sub">{s.name}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
