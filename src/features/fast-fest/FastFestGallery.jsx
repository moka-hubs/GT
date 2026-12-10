import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { fastFestPhotos, fastFestPreview } from './photos.js';

function Photo({ photo, index, thumbnail = false }) {
  if (photo.src) {
    return (
      <img
        src={thumbnail ? (photo.thumb ?? photo.src) : photo.src}
        alt={photo.alt ?? photo.label}
        loading={thumbnail || index > 0 ? 'lazy' : 'eager'}
        decoding="async"
        draggable={false}
        style={photo.position ? { objectPosition: photo.position } : undefined}
      />
    );
  }

  return (
    <span className={`gallery-placeholder theme-${photo.theme}`} aria-hidden="true">
      <span className="gallery-placeholder-index">{String(index + 1).padStart(2, '0')}</span>
      <span className="gallery-placeholder-label">{photo.label}</span>
      {!thumbnail && <span className="gallery-placeholder-badge">Foto próximamente</span>}
    </span>
  );
}

export default function FastFestGallery() {
  const total = fastFestPhotos.length;
  const [active, setActive] = useState(null);
  const dialogRef = useRef(null);
  const swipeStart = useRef(0);
  const returnFocus = useRef(null);
  const open = active !== null;
  const current = open ? fastFestPhotos[active] : null;

  function openGallery(index, element) {
    returnFocus.current = element;
    setActive(index);
  }

  function move(step) {
    setActive((index) => (index + step + total) % total);
  }

  useEffect(() => {
    if (!open) return;
    const previous = returnFocus.current;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.querySelector('[data-close]')?.focus();

    return () => {
      document.body.style.overflow = overflow;
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setActive(null);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        move(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        move(1);
      } else if (event.key === 'Tab') {
        const focusable = [...(dialogRef.current?.querySelectorAll(
          'button:not(:disabled), [href], [tabindex]:not([tabindex="-1"])'
        ) ?? [])].filter((element) => element.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, total]);

  function startSwipe(event) {
    swipeStart.current = event.clientX;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function endSwipe(event) {
    const distance = event.clientX - swipeStart.current;
    if (Math.abs(distance) > 45) move(distance > 0 ? -1 : 1);
  }

  return (
    <>
      <div className="fastfest-inner wrap" data-reveal>
        <div className="fastfest-head">
          <div className="fastfest-heading">
            <p className="section-label"><span></span> Fast Fest</p>
            <h2 id="fastfest-title">Así se vive<br />Fast Fest.</h2>
          </div>
          <div className="fastfest-intro">
            <p>El encuentro que reúne autos, música y comunidad en una misma jornada. Estas son las postales de la última edición.</p>
            <button className="text-link gallery-open" type="button" onClick={(event) => openGallery(0, event.currentTarget)}>
              Ver galería completa · {total} fotos
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10" /></svg>
            </button>
          </div>
        </div>

        <div className="fastfest-grid">
          {fastFestPreview.map((photo, index) => (
            <button
              key={photo.label}
              className="fastfest-tile"
              type="button"
              onClick={(event) => openGallery(index, event.currentTarget)}
              aria-label={`Abrir galería en la foto ${index + 1}: ${photo.label}`}
            >
              <Photo photo={photo} index={index} />
              <span className="fastfest-tile-caption">
                <span>{photo.label}</span>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {open && createPortal(
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-title"
          ref={dialogRef}
          onMouseDown={(event) => { if (event.target === event.currentTarget) setActive(null); }}
        >
          <div className="gallery-lightbox-bar">
            <div>
              <p className="section-label" id="gallery-title"><span></span> Fast Fest</p>
              <p className="gallery-lightbox-subtitle">Galería de fotos</p>
            </div>
            <button className="gallery-close" type="button" data-close onClick={() => setActive(null)} aria-label="Cerrar galería">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>

          <div className="gallery-lightbox-stage" onMouseDown={(event) => { if (event.target === event.currentTarget) setActive(null); }}>
            <button className="gallery-nav gallery-nav-prev" type="button" onClick={() => move(-1)} aria-label="Foto anterior">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
            </button>
            <div className="gallery-lightbox-frame" onPointerDown={startSwipe} onPointerUp={endSwipe}>
              <Photo photo={current} index={active} />
            </div>
            <button className="gallery-nav gallery-nav-next" type="button" onClick={() => move(1)} aria-label="Foto siguiente">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
            </button>
          </div>

          <div className="gallery-lightbox-foot">
            <div className="gallery-lightbox-info" aria-live="polite">
              <span className="gallery-lightbox-count" aria-label={`Foto ${active + 1} de ${total}`}>
                {String(active + 1).padStart(2, '0')} <span aria-hidden="true">/</span> {String(total).padStart(2, '0')}
              </span>
              <p className="gallery-lightbox-caption">
                <strong>{current.label}</strong> {current.caption}
              </p>
            </div>
            <div className="gallery-thumbs" role="group" aria-label="Ir a una foto">
              {fastFestPhotos.map((photo, index) => (
                <button
                  key={photo.label}
                  className="gallery-thumb"
                  type="button"
                  aria-current={index === active ? 'true' : undefined}
                  aria-label={`Foto ${index + 1}: ${photo.label}`}
                  onClick={() => setActive(index)}
                >
                  <Photo photo={photo} index={index} thumbnail />
                </button>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
