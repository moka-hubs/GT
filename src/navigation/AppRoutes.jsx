import React, { useLayoutEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import Landing from '../pages/Landing.jsx';

const sections = [
  { path: '/', id: 'inicio', label: 'Inicio' },
  { path: '/garaje', id: 'garaje', label: 'Garaje' },
  { path: '/historia', id: 'historia', label: 'Su historia' },
  { path: '/fast-fest', id: 'fastfest', label: 'Fast Fest' },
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
    const scrollTarget = section.querySelector(':scope > [data-scroll-target]') ?? section;

    if (navigationType !== 'POP') section.focus({ preventScroll: true });
    scrollTarget.scrollIntoView({ behavior: navigationType === 'POP' ? 'instant' : 'auto' });
  }, [key, hash, pathname, navigationType, sectionId]);

  return null;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Landing sections={sections} />}>
        {sections.map(({ path, id }) => (
          <Route key={path} path={path} element={<SectionRoute sectionId={id} />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
