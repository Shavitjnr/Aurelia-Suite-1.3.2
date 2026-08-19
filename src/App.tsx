import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthProvider';
import { DraftProvider } from './contexts/DraftContext';
import { Navbar } from './components/layout/Navbar';
import { AppRoutes } from './routes/AppRoutes';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DraftProvider>
          <div className="app-root-layout">
            <Navbar />
            <main className="main-content-area">
              <AppRoutes />
            </main>
          </div>
        </DraftProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
