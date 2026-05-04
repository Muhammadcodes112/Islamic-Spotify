import React from 'react';
import { NavLink, useMatch, useNavigate } from 'react-router-dom';
import { Home, Search, Library, Mic2, Plus } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';

const Sidebar = () => {
  const navigate = useNavigate();
  const { playlists, createPlaylist } = useLibrary();
  const recitersMatch = useMatch({ path: '/reciters', end: false });

  const handleCreate = () => {
    const name = window.prompt('Playlist name', 'My Quran playlist');
    if (name === null) return;
    const id = createPlaylist(name || 'My playlist');
    navigate(`/playlist/${id}`);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <svg className="sidebar-logo-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.563.387-.857.204-2.35-1.435-5.305-1.76-8.78-.966-.335.077-.66-.134-.736-.469-.077-.335.134-.66.469-.736 3.816-.867 7.076-.505 9.7 1.11.294.18.386.561.204.857zm1.31-2.924c-.226.368-.707.487-1.077.261-2.693-1.652-6.802-2.146-10.04-1.171-.408.122-.838-.108-.963-.515-.123-.408.109-.838.515-.963 3.738-1.123 8.286-.575 11.305 1.28.37.227.487.71.26 1.108zm.139-3.045c-3.235-1.92-8.567-2.095-11.644-1.16-.496.15-1.02-.132-1.17-.629-.15-.497.132-1.02.629-1.17 3.535-1.072 9.42-.871 13.136 1.338.448.267.594.848.328 1.296-.266.448-.847.595-1.28.325z" />
        </svg>
        <span className="sidebar-title">Quran</span>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')} end>
          <Home size={22} strokeWidth={2} />
          <span>Home</span>
        </NavLink>
        <NavLink to="/search" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
          <Search size={22} strokeWidth={2} />
          <span>Search</span>
        </NavLink>
        <NavLink to="/library" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
          <Library size={22} strokeWidth={2} />
          <span>Your Library</span>
        </NavLink>
        <NavLink
          to="/reciters"
          className={() => (recitersMatch ? 'side-link active' : 'side-link')}
        >
          <Mic2 size={22} strokeWidth={2} />
          <span>Reciters</span>
        </NavLink>
      </nav>

      <div className="sidebar-divider" />

      <div className="sidebar-pl-head">
        <button type="button" className="create-playlist-btn" onClick={handleCreate}>
          <Plus size={20} />
          <span>Create playlist</span>
        </button>
      </div>

      <div className="sidebar-playlists">
        {playlists.map((pl) => (
          <NavLink key={pl.id} to={`/playlist/${pl.id}`} className={({ isActive }) => (isActive ? 'pl-link active' : 'pl-link')}>
            {pl.name}
          </NavLink>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
