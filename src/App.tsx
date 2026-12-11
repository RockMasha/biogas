import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SystemPage } from '@/pages/SystemPage';
import { selectTheme, store, useAppSelector } from '@/store';

const ThemeSync = () => {
  const theme = useAppSelector(selectTheme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return null;
};

export const App = () => (
  <Provider store={store}>
    <ThemeSync />
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SystemPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </Provider>
);
