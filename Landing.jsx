import React, { useLayoutEffect, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { observeLanding } from './script.js';
import logo from './logo.png';
import carPoster from './assets/revuelto-poster.webp';
import portrait from './assets/tio-tito-13c.webp';
import gamesLogo from './assets/tito-games-logo.webp';

export default function Landing({ sections }) {
  const [activeSection, setActiveSection] = useState('inicio');

  useLayoutEffect(() => observeLanding(sections, setActiveSection), [sections]);

  return <>
    <Link className="skip" to="/#inicio">Saltar al contenido</Link>
    <header className="site-header">
      <div className="header-inner wrap">
        <Link className="brand" to="/" aria-label="TioTitoGT, inicio">
          <img src={logo} alt="" width="60" height="55" />
          <span>TioTito<span className="brand-gt">GT</span></span>
        </Link>
        <nav aria-label="Navegación principal">
          {sections.map(({ path, id, label }) => (
            <Link key={id} to={path} aria-current={activeSection === id ? 'location' : undefined}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>

    <main id="inicio" tabIndex={-1}>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-stage" id="auto-stage">
          <img className="hero-poster" src={carPoster} alt="Lamborghini Revuelto naranja" fetchPriority="high" width="960" height="660" />
        </div>
        <div className="hero-inner wrap">
          <div className="hero-copy" data-reveal>
            <p className="hero-kicker"><span></span> Cultura motor desde Chile</p>
            <h2 id="hero-title">La vida a<br />todo motor.</h2>
            <p className="hero-description">Autos, pista y todo lo que pasa detrás del volante con el Tío Tito.</p>
            <Link className="button button-primary" to="/historia">
              Conoce su historia
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14m-6-6 6 6 6-6" /></svg>
            </Link>
          </div>
          <div className="hero-rail">
            <Link className="hero-next" to="/historia">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m7 10 5 5 5-5" /></svg>
              Su historia
            </Link>
            <div className="stage-details" id="stage-details" hidden>
              <p className="stage-note"><span aria-hidden="true"></span> Lamborghini Revuelto</p>
              <p id="auto-controls" className="stage-controls"></p>
            </div>
          </div>
        </div>
      </section>

      <section className="story" id="historia" tabIndex={-1} aria-labelledby="story-title">
        <div className="story-inner wrap" data-reveal>
          <div className="story-copy">
            <p className="section-label"><span></span> Su historia</p>
            <h2 id="story-title">Al volante<br />con el Tío Tito.</h2>
            <p>Héctor Hernán Peña Meneses, más conocido como el Tío Tito, es un ingeniero industrial, empresario y creador de contenido chileno. Antes de dedicarse a las redes, trabajó en logística y operaciones.</p>

            <h3>Los primeros videos: un Camaro y TikTok</h3>
            <p>Durante la pandemia empezó a publicar videos sobre su Chevrolet Camaro modificado. En sus transmisiones de TikTok, sus seguidores le decían «tío» al pedirle que mostrara sus autos. De ahí surgió el apodo que terminó adoptando en redes.</p>

            <h3>De los videos a los encuentros tuerca</h3>
            <p>Su contenido se amplió a los deportivos, las modificaciones mecánicas y las opiniones sobre autos de uso diario. También se involucró en la organización de encuentros automotrices como Fast Fest.</p>

            <h3>Tito Games en YouTube</h3>
            <p>En septiembre de 2026 estrenó Tito Games en su canal de YouTube. Inspirado en <i>Beast Games</i>, el programa reunió a 400 participantes en pruebas de habilidad y estrategia.</p>
            <a className="text-link" href="https://www.youtube.com/@tiotitogt">Ver su canal de YouTube <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10" /></svg></a>
          </div>
          <figure className="story-portrait">
            <img src={portrait} alt="Héctor Peña, el Tío Tito, sentado en el estudio de Only Comparini" width="800" height="450" loading="lazy" decoding="async" />
            <figcaption>Imagen de <a href="https://www.13.cl/c/programas/only-comparini/capitulos/tio-tito-conoce-al-influencer-automotriz-que-prepara-reality">Only Comparini, 13C</a></figcaption>
          </figure>
        </div>
      </section>

      <section className="titogames" id="titogames" tabIndex={-1} aria-labelledby="games-title">
        <div className="games-inner wrap" data-reveal>
          <div className="games-copy">
            <h2 id="games-title">Tito Games</h2>
            <p>Tito Games fue un reality de concursos creado por el Tío Tito e inspirado en <i>Beast Games</i>. De un casting masivo salieron 400 participantes, que compitieron en pruebas de habilidad y estrategia para llegar a la final.</p>
            <p>La competencia avanzaba por rondas de eliminación. En algunas se formaban equipos y sus capitanes debían decidir si seguían jugando juntos o aceptaban dinero a cambio de eliminar a su propio equipo. En otras, hasta un dado podía definir quién seguía en juego.</p>
            <a className="text-link" href="https://www.youtube.com/playlist?list=PLFa30Gcy2C6s">Ver Tito Games en YouTube <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10" /></svg></a>
          </div>
          <img className="games-image" src={gamesLogo} alt="Logo de Tito Games en naranja y azul neón" width="1200" height="767" loading="lazy" decoding="async" />
        </div>
      </section>

      <section className="contact" id="contacto" tabIndex={-1} aria-labelledby="contact-title">
        <div className="contact-inner wrap" data-reveal>
          <div>
            <p className="section-label"><span></span> Contacto</p>
            <h2 id="contact-title">Hablemos de autos.</h2>
            <p>Sigue al Tío Tito o escríbele por Instagram para colaboraciones, eventos o ideas.</p>
          </div>
          <ul className="contact-socials">
            <li>
              <a className="contact-channel" href="https://www.instagram.com/tiotitogt3/">
                <svg className="contact-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <path d="M17.5 6.5h.01" />
                </svg>
                <span>Instagram <small>@tiotitogt3</small></span>
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10" /></svg>
              </a>
            </li>
            <li>
              <a className="contact-channel" href="https://api.whatsapp.com/send/?phone=56936195978">
                <svg className="contact-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M3 21l1.2-4.3a9 9 0 1 1 3.2 3.1L3 21Z" />
                  <path d="M9 7.5l1.4 2.6-1 1a7 7 0 0 0 3.5 3.5l1-1 2.6 1.4v1a1 1 0 0 1-1 1 9 9 0 0 1-8.5-8.5 1 1 0 0 1 1-1h1Z" />
                </svg>
                <span>WhatsApp <small>Enviar un mensaje</small></span>
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10" /></svg>
              </a>
            </li>
            <li>
              <a className="contact-channel" href="https://www.tiktok.com/@tiotitogt3">
                <svg className="contact-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M10 13a2.5 2.5 0 1 0 2.5 2.5V3H16a5 5 0 0 0 5 5v3.5a8.5 8.5 0 0 1-5-1.6v5.6a6 6 0 1 1-6-6V13Z" />
                </svg>
                <span>TikTok <small>@tiotitogt3</small></span>
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10" /></svg>
              </a>
            </li>
          </ul>
        </div>
      </section>
    </main>

    <footer className="site-footer">
      <div className="footer-inner wrap" data-reveal>
        <Link className="brand" to="/" aria-label="TioTitoGT, volver al inicio">
          <img src={logo} alt="" width="60" height="55" />
          <span>TioTito<span className="brand-gt">GT</span></span>
        </Link>
        <p className="footer-copyright">Copyright © 2026 Tito GT</p>
        <Link to="/">Volver al inicio <span aria-hidden="true">↑</span></Link>
      </div>
    </footer>
    <Outlet />
  </>;
}
