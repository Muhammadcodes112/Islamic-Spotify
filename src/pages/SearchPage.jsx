import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search as SearchIcon } from 'lucide-react';
import { quranApi } from '../services/api';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [surahs, setSurahs] = useState([]);
  const [editions, setEditions] = useState([]);

  useEffect(() => {
    let c = false;
    (async () => {
      const [s, e] = await Promise.all([quranApi.getSurahMetaData(), quranApi.getAudioEditions()]);
      if (!c) {
        setSurahs(Array.isArray(s) ? s : []);
        setEditions(Array.isArray(e) ? e : []);
      }
    })();
    return () => {
      c = true;
    };
  }, []);

  const arabicReciters = useMemo(
    () =>
      editions.filter(
        (x) => x.language === 'ar' && x.format === 'audio' && (x.type === 'versebyverse' || x.type === 'audio')
      ),
    [editions]
  );

  const q = query.trim().toLowerCase();
  const filteredSurahs = useMemo(() => {
    if (!q) return [];
    return surahs.filter(
      (s) =>
        String(s.number).includes(q) ||
        (s.englishName && s.englishName.toLowerCase().includes(q)) ||
        (s.englishNameTranslation && s.englishNameTranslation.toLowerCase().includes(q)) ||
        (s.name && s.name.includes(query.trim()))
    );
  }, [surahs, q, query]);

  const filteredReciters = useMemo(() => {
    if (!q) return [];
    return arabicReciters.filter(
      (r) =>
        (r.englishName && r.englishName.toLowerCase().includes(q)) ||
        (r.name && r.name.includes(query.trim())) ||
        (r.identifier && r.identifier.toLowerCase().includes(q))
    );
  }, [arabicReciters, q, query]);

  return (
    <div className="search-page">
      <div className="search-input-wrap">
        <SearchIcon className="search-icon" size={22} />
        <input
          className="search-input"
          placeholder="What do you want to listen to?"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search surahs and reciters"
        />
      </div>

      {!q && (
        <div className="browse-wrap">
          <h2 className="sp-section-title">Browse all</h2>
          <div className="browse-grid">
            {arabicReciters.slice(0, 48).map((r) => (
              <Link key={r.identifier} to={`/reciters/${encodeURIComponent(r.identifier)}`} className="browse-tile">
                <span className="browse-tile-title">{r.englishName || r.identifier}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {q && (
        <>
          {filteredReciters.length > 0 && (
            <section className="sp-section">
              <h2 className="sp-section-title">Reciters</h2>
              <ul className="search-results">
                {filteredReciters.slice(0, 20).map((r) => (
                  <li key={r.identifier}>
                    <Link to={`/reciters/${encodeURIComponent(r.identifier)}`} className="search-row">
                      <div className="search-row-art rec" />
                      <div>
                        <div className="search-row-title">{r.englishName || r.name}</div>
                        <div className="search-row-sub">Reciter</div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {filteredSurahs.length > 0 && (
            <section className="sp-section">
              <h2 className="sp-section-title">Surahs</h2>
              <ul className="search-results">
                {filteredSurahs.slice(0, 30).map((s) => (
                  <li key={s.number}>
                    <Link to={`/reciters/ar.alafasy`} state={{ openSurah: s.number }} className="search-row">
                      <div className="search-row-art q">{s.number}</div>
                      <div>
                        <div className="search-row-title">
                          {s.number}. {s.englishName}
                        </div>
                        <div className="search-row-sub">{s.name}</div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {filteredSurahs.length === 0 && filteredReciters.length === 0 && (
            <p className="muted" style={{ marginTop: 24 }}>
              No results for &quot;{query.trim()}&quot;. Try another name or surah number.
            </p>
          )}
        </>
      )}
    </div>
  );
}
