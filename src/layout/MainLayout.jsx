import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import PlayerBar from '../components/PlayerBar';
import TopBar from '../components/TopBar';
import { AuthModals } from '../components/AuthModals';

const MainLayout = () => {
  const [authMode, setAuthMode] = useState(null);

  return (
    <div className="app-shell">
      <div className="app-main-split">
        <Sidebar />
        <div className="app-outlet-panel">
          <TopBar onOpenAuth={setAuthMode} />
          <div className="app-outlet-scroll">
            <Outlet />
          </div>
        </div>
      </div>
      <PlayerBar />
      <AuthModals mode={authMode} onClose={() => setAuthMode(null)} onSwitch={setAuthMode} />
    </div>
  );
};

export default MainLayout;
