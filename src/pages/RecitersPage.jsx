import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { quranApi } from '../services/api';

export default function RecitersPage() {
  const [editions, setEditions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let c = false;
    (async () => {
      setLoading(true);
      const e = await quranApi.getAudioEditions();
      if (!c) {
        setEditions(Array.isArray(e) ? e : []);
        setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, []);

  const arabic = editions.filter(
    (x) => x.language === 'ar' && x.format === 'audio' && (x.type === 'versebyverse' || x.type === 'audio')
  );

  return (
    <div className="reciters-page">
      <h1 className="page-title">Reciters</h1>
      <p className="page-lead muted">Arabic audio editions from Al Quran Cloud — verse by verse playback.</p>
      {loading ? (
        <p className="muted">Loading reciters…</p>
      ) : (
        <div className="reciter-grid">
          {arabic.map((r) => (
            <Link key={r.identifier} to={`/reciters/${encodeURIComponent(r.identifier)}`} className="reciter-tile">
              <div className="reciter-art" />
              <div className="reciter-name">{r.englishName || r.identifier}</div>
              <div className="reciter-sub">{r.name}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
