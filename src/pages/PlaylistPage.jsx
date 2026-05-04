import React, { useContext, useMemo } from 'react';
import { AudioContext } from '../context/AudioContext';
import { useNavigate, useParams } from 'react-router-dom';
import { Play, Trash2, ListMusic } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
export default function PlaylistPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playlists, deletePlaylist, removeFromPlaylist } = useLibrary();
  const { playSurah } = useContext(AudioContext);

  const playlist = useMemo(() => playlists.find((p) => p.id === id), [playlists, id]);

  if (!playlist) {
    return (
      <div className="page-pad">
        <p className="muted">Playlist not found.</p>
        <button type="button" className="text-link-btn" onClick={() => navigate('/library')}>
          Back to library
        </button>
      </div>
    );
  }

  const handleDelete = () => {
    if (window.confirm(`Delete playlist "${playlist.name}"?`)) {
      deletePlaylist(playlist.id);
      navigate('/library');
    }
  };

  return (
    <div className="playlist-page">
      <div className="pl-hero">
        <div className="pl-hero-art sp-card-art-pl large" />
        <div className="pl-hero-text">
          <span className="pl-hero-eyebrow">Playlist</span>
          <h1 className="pl-hero-title">{playlist.name}</h1>
          <p className="pl-hero-meta">
            <ListMusic size={16} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
            {playlist.items.length} surahs
          </p>
        </div>
      </div>

      <div className="pl-toolbar">
        <button type="button" className="pl-play-main" aria-label="Play playlist" onClick={() => {
          const first = playlist.items[0];
          if (first) playSurah(first.surahNumber, first.reciterId, first.reciterName);
        }}>
          <Play size={28} fill="#000" style={{ marginLeft: 4 }} />
        </button>
        <button type="button" className="icon-btn danger" onClick={handleDelete} aria-label="Delete playlist">
          <Trash2 size={22} />
        </button>
      </div>

      {playlist.items.length === 0 ? (
        <p className="muted">Add surahs from a reciter page with the list button.</p>
      ) : (
        <ul className="track-table">
          {playlist.items.map((item) => (
            <li key={item.key} className="track-row">
              <span className="col-idx muted">{item.surahNumber}</span>
              <div className="col-title">
                <button
                  type="button"
                  className="track-title-btn"
                  onClick={() => playSurah(item.surahNumber, item.reciterId, item.reciterName)}
                >
                  <span className="track-name">{item.englishName || `Surah ${item.surahNumber}`}</span>
                  <span className="track-sub muted">{item.reciterName || item.reciterId}</span>
                </button>
              </div>
              <div className="col-actions">
                <button
                  type="button"
                  className="text-link-btn small"
                  onClick={() => removeFromPlaylist(playlist.id, item.key)}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
