import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const LIKES_KEY = 'islamic_spotify_likes';
const PLAYLISTS_KEY = 'islamic_spotify_playlists';
const RECENT_KEY = 'islamic_spotify_recent';
const MAX_RECENT = 24;

export const makeLikeKey = (reciterId, surahNumber) => `${reciterId}|${surahNumber}`;

const loadJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const LibraryContext = createContext();

export const LibraryProvider = ({ children }) => {
  const [likes, setLikes] = useState(() => loadJson(LIKES_KEY, []));
  const [playlists, setPlaylists] = useState(() => loadJson(PLAYLISTS_KEY, []));
  const [recent, setRecent] = useState(() => loadJson(RECENT_KEY, []));

  useEffect(() => {
    localStorage.setItem(LIKES_KEY, JSON.stringify(likes));
  }, [likes]);

  useEffect(() => {
    localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlists));
  }, [playlists]);

  useEffect(() => {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
  }, [recent]);

  const pushRecent = useCallback((item) => {
    const key = makeLikeKey(item.reciterId, item.surahNumber);
    setRecent((prev) => {
      const rest = prev.filter((r) => r.key !== key);
      return [{ ...item, key, playedAt: Date.now() }, ...rest].slice(0, MAX_RECENT);
    });
  }, []);

  const isLiked = useCallback(
    (reciterId, surahNumber) => likes.some((l) => l.key === makeLikeKey(reciterId, surahNumber)),
    [likes]
  );

  const toggleLike = useCallback((reciterId, surahNumber, meta = {}) => {
    const key = makeLikeKey(reciterId, surahNumber);
    setLikes((prev) => {
      const exists = prev.some((l) => l.key === key);
      if (exists) return prev.filter((l) => l.key !== key);
      return [
        ...prev,
        {
          key,
          reciterId,
          surahNumber: Number(surahNumber),
          surahName: meta.surahName || '',
          englishName: meta.englishName || '',
          reciterName: meta.reciterName || '',
          addedAt: Date.now(),
        },
      ];
    });
  }, []);

  const createPlaylist = useCallback((name) => {
    const id = `pl_${Date.now()}`;
    const pl = { id, name: name.trim() || 'My playlist', items: [], createdAt: Date.now() };
    setPlaylists((p) => [...p, pl]);
    return id;
  }, []);

  const renamePlaylist = useCallback((id, name) => {
    setPlaylists((p) => p.map((pl) => (pl.id === id ? { ...pl, name: name.trim() || pl.name } : pl)));
  }, []);

  const deletePlaylist = useCallback((id) => {
    setPlaylists((p) => p.filter((pl) => pl.id !== id));
  }, []);

  const addToPlaylist = useCallback((playlistId, item) => {
    const key = makeLikeKey(item.reciterId, item.surahNumber);
    setPlaylists((p) =>
      p.map((pl) => {
        if (pl.id !== playlistId) return pl;
        if (pl.items.some((i) => i.key === key)) return pl;
        return {
          ...pl,
          items: [
            ...pl.items,
            {
              key,
              reciterId: item.reciterId,
              surahNumber: Number(item.surahNumber),
              surahName: item.surahName || '',
              englishName: item.englishName || '',
              reciterName: item.reciterName || '',
              addedAt: Date.now(),
            },
          ],
        };
      })
    );
  }, []);

  const removeFromPlaylist = useCallback((playlistId, key) => {
    setPlaylists((p) =>
      p.map((pl) => (pl.id === playlistId ? { ...pl, items: pl.items.filter((i) => i.key !== key) } : pl))
    );
  }, []);

  const value = useMemo(
    () => ({
      likes,
      playlists,
      recent,
      pushRecent,
      isLiked,
      toggleLike,
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      addToPlaylist,
      removeFromPlaylist,
    }),
    [likes, playlists, recent, pushRecent, isLiked, toggleLike, createPlaylist, renamePlaylist, deletePlaylist, addToPlaylist, removeFromPlaylist]
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
};

export const useLibrary = () => useContext(LibraryContext);
