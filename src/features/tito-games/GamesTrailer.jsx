import React, { useState } from 'react';
import trailerPoster from '../../assets/images/tito-games-trailer.webp';

const videoId = '-2DI-tBsH6s';

export default function GamesTrailer() {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="games-trailer">
      <div className="games-trailer-heading">
        <h3>Tráiler del casting</h3>
        <a href={`https://www.youtube.com/watch?v=${videoId}`}>Abrir en YouTube</a>
      </div>
      <div className="games-trailer-media">
        {playing ? (
          <iframe
            ref={(player) => { player?.focus(); }}
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1`}
            title="Tráiler del casting de Tito Games"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button className="games-trailer-play" type="button" onClick={() => setPlaying(true)}>
            <img src={trailerPoster} alt="" loading="lazy" width="1280" height="720" />
            <span>
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="m8 5 12 7-12 7z" /></svg>
              Reproducir tráiler
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
