import React, { useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import Landing from './Landing.jsx';

const sections = [
  { path: '/', id: 'inicio', label: 'Inicio' },
  { path: '/historia', id: 'historia', label: 'Su historia' },
  { path: '/tito-games', id: 'titogames', label: 'Tito Games' },
  { path: '/contacto', id: 'contacto', label: 'Contacto' }
];

function SectionRoute({ sectionId }) {
  const { key, hash, pathname } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    // Los enlaces anteriores a /#historia, /#titogames y /#contacto siguen funcionando.
    const legacySection = pathname === '/' && sections.find(({ id }) => hash === `#${id}`);
    const section = document.getElementById(legacySection ? legacySection.id : sectionId);

    if (navigationType !== 'POP') section.focus({ preventScroll: true });
    section.scrollIntoView({ behavior: navigationType === 'POP' ? 'instant' : 'auto' });
  }, [key, hash, pathname, navigationType, sectionId]);

  return null;
}

window.history.scrollRestoration = 'manual';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route element={<Landing sections={sections} />}>
        {sections.map(({ path, id }) => (
          <Route key={path} path={path} element={<SectionRoute sectionId={id} />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  </BrowserRouter>
);
