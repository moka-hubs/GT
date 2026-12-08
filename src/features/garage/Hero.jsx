import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import revuelto from '../../assets/garage/models/lambo1-web.glb?url';
import revueltoPoster from '../../assets/garage/posters/revuelto-poster.webp';
import ferrari from '../../assets/garage/models/ferrari-458-web.glb?url';
import ferrariPoster from '../../assets/garage/posters/ferrari-458-poster.webp';

const cars = [
  { id: 'revuelto', name: 'Lamborghini Revuelto', url: revuelto, poster: revueltoPoster },
  { id: 'ferrari', name: 'Ferrari 458 Italia', url: ferrari, poster: ferrariPoster, orientation: Math.PI }
];

export default function Hero() {
  const stage = useRef(null);
  const [selected, setSelected] = useState(cars[0]);
  const [viewer, setViewer] = useState(null);
  const [status, setStatus] = useState('loading');
  const [canHover, setCanHover] = useState(() => matchMedia('(any-hover: hover)').matches);

  useEffect(() => {
    const hover = matchMedia('(any-hover: hover)');
    const updateHover = () => setCanHover(hover.matches);
    hover.addEventListener('change', updateHover);

    let active = true;
    let mountedViewer;
    if ('WebGL2RenderingContext' in window) {
      import('./auto-viewer.js').then(({ createAutoViewer }) => {
        if (!active) return;
        mountedViewer = createAutoViewer(stage.current);
        setViewer(mountedViewer);
      }).catch(() => {
        if (active) setStatus('unavailable');
      });
    } else {
      setStatus('unavailable');
    }

    return () => {
      active = false;
      hover.removeEventListener('change', updateHover);
      mountedViewer?.dispose();
    };
  }, []);

  useEffect(() => {
    if (!viewer) return;
    let active = true;
    viewer.show(selected).then(() => {
      if (active) setStatus('ready');
    }).catch(() => {
      if (active) setStatus('unavailable');
    });
    return () => { active = false; };
  }, [viewer, selected]);

  function selectCar(event) {
    setSelected(cars.find(({ id }) => id === event.target.value));
    if (viewer) setStatus('loading');
  }

  const hint = canHover ? 'Arrastra o usa ← y → para girar 360°' : 'Arrastra para girar 360°';

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className={`hero-stage${status === 'ready' ? ' is-model-ready' : ''}`} id="auto-stage" ref={stage}>
        <img className="hero-poster" src={selected.poster} alt={selected.name} fetchPriority={selected === cars[0] ? 'high' : 'auto'} width="960" height="660" />
      </div>
      <div className="hero-inner wrap">
        <div className="hero-copy" data-reveal>
          <p className="hero-kicker"><span></span> Cultura motor desde Chile</p>
          <h1 id="hero-title">La vida a<br />todo motor.</h1>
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
          <div className="stage-details">
            <label className="car-selector">
              <span>Auto</span>
              <select value={selected.id} onChange={selectCar}>
                {cars.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            <p id="auto-controls" className="stage-controls" role="status">
              {status === 'ready' ? hint : status === 'loading' ? 'Cargando modelo 3D…' : 'Vista 3D no disponible'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
