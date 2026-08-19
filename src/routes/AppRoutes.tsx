import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { Login } from '../pages/Login';
import { Dashboard } from '../pages/Dashboard';
import { EditorArea } from '../pages/EditorArea';
import { AdminPanel } from '../pages/AdminPanel';
import { CalendarView } from '../pages/CalendarView';
import { Unauthorized } from '../pages/Unauthorized';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/calendar"
        element={
          <ProtectedRoute>
            <CalendarView />
          </ProtectedRoute>
        }
      />

      <Route
        path="/editor"
        element={
          <ProtectedRoute allowedRoles={['Editor', 'Admin']}>
            <EditorArea />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminPanel />
          </ProtectedRoute>
        }
      />

      <Route path="/403" element={<Unauthorized />} />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};
