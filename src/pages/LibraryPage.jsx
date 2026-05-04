import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ListMusic, Plus } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';

export default function LibraryPage() {
  const { likes, playlists, createPlaylist } = useLibrary();
  const navigate = useNavigate();
  const [tab, setTab] = useState('playlists');

  const handleCreate = () => {
    const name = window.prompt('Playlist name', 'My Quran playlist');
    if (name === null) return;
    const id = createPlaylist(name || 'My playlist');
    navigate(`/playlist/${id}`);
  };

  return (
    <div className="library-page">
      <div className="library-hero">
        <div className="library-hero-icon">
          <ListMusic size={48} strokeWidth={1.25} />
        </div>
        <div>
          <p className="library-eyebrow">Your Library</p>
          <h1 className="library-title">Liked surahs & playlists</h1>
          <p className="library-sub">{likes.length} likes · {playlists.length} playlists</p>
        </div>
      </div>

      <div className="library-tabs">
        <button type="button" className={tab === 'playlists' ? 'lib-tab active' : 'lib-tab'} onClick={() => setTab('playlists')}>
          Playlists
        </button>
        <button type="button" className={tab === 'liked' ? 'lib-tab active' : 'lib-tab'} onClick={() => setTab('liked')}>
          Liked surahs
        </button>
      </div>

      {tab === 'playlists' && (
        <section className="sp-section">
          <div className="sp-section-head">
            <h2 className="sp-section-title">Playlists</h2>
            <button type="button" className="create-pl-btn" onClick={handleCreate}>
              <Plus size={20} />
              Create
            </button>
          </div>
          {playlists.length === 0 ? (
            <p className="muted">Create a playlist to organize your favorite surahs by reciter.</p>
          ) : (
            <div className="sp-card-row">
              {playlists.map((pl) => (
                <Link key={pl.id} to={`/playlist/${pl.id}`} className="sp-card sp-card-sm">
                  <div className="sp-card-art sp-card-art-pl" />
                  <div className="sp-card-meta">
                    <span className="sp-card-title">{pl.name}</span>
                    <span className="sp-card-sub">{pl.items.length} surahs</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'liked' && (
        <section className="sp-section">
          <h2 className="sp-section-title">Liked surahs</h2>
          {likes.length === 0 ? (
            <p className="muted">Surahs you like will appear here.</p>
          ) : (
            <ul className="liked-list">
              {likes.map((l) => (
                <li key={l.key}>
                  <Link to={`/reciters/${encodeURIComponent(l.reciterId)}`} className="liked-row">
                    <div className="liked-heart">
                      <Heart size={18} fill="#1db954" color="#1db954" />
                    </div>
                    <div className="liked-text">
                      <span className="liked-title">{l.englishName || `Surah ${l.surahNumber}`}</span>
                      <span className="liked-sub">{l.reciterName || l.reciterId}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
