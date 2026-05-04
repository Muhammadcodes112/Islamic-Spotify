import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './layout/MainLayout';
import { AuthProvider } from './context/AuthContext';
import { LibraryProvider } from './context/LibraryContext';
import { AudioProvider } from './context/AudioContext';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import LibraryPage from './pages/LibraryPage';
import RecitersPage from './pages/RecitersPage';
import ReciterSurahsPage from './pages/ReciterSurahsPage';
import PlaylistPage from './pages/PlaylistPage';

function App() {
  return (
    <AuthProvider>
      <LibraryProvider>
        <AudioProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<MainLayout />}>
                <Route index element={<HomePage />} />
                <Route path="search" element={<SearchPage />} />
                <Route path="library" element={<LibraryPage />} />
                <Route path="reciters" element={<RecitersPage />} />
                <Route path="reciters/:reciterId" element={<ReciterSurahsPage />} />
                <Route path="playlist/:id" element={<PlaylistPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AudioProvider>
      </LibraryProvider>
    </AuthProvider>
  );
}

export default App;
