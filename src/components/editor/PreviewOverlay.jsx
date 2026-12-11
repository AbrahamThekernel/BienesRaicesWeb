import { useMemo, useState } from 'react';
import { useEditor } from '../../context/EditorContext';
import Icon from './Icon';

const DEVICES = {
  desktop: { label: 'Computadora', icon: 'monitor', width: '100%', height: '100%' },
  tablet: { label: 'Tablet', icon: 'tablet', width: 834, height: 1112 },
  mobile: { label: 'Móvil', icon: 'smartphone', width: 390, height: 844 },
};

export default function PreviewOverlay() {
  const { preview, closePreview, pathname, zoom, setZoom } = useEditor();
  const [device, setDevice] = useState('desktop');
  const [reloadKey, setReloadKey] = useState(0);

  const src = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    params.set('hbg_preview', '1');
    return `${pathname}${params.toString() ? `?${params.toString()}` : ''}`;
  }, [pathname, reloadKey]);

  if (!preview) return null;
  const current = DEVICES[device];

  return (
    <div className="hbg-preview" data-hbg-ui>
      <header className="hbg-preview-bar">
        <div className="hbg-preview-title">
          <Icon name="monitor" />
          <span>Previsualización</span>
          <small>{pathname}</small>
        </div>
        <div className="hbg-preview-devices" role="group" aria-label="Tamaño de previsualización">
          {Object.entries(DEVICES).map(([id, item]) => (
            <button
              type="button"
              key={id}
              className={device === id ? 'is-active' : ''}
              title={item.label}
              aria-label={item.label}
              aria-pressed={device === id}
              onClick={() => setDevice(id)}
            >
              <Icon name={item.icon} />
            </button>
          ))}
        </div>
        <div className="hbg-preview-actions">
          <div className="hbg-zoom">
            <button type="button" className="hbg-zoom-button" aria-label="Alejar" onClick={() => setZoom(zoom - 10)}>−</button>
            <span>{zoom}%</span>
            <button type="button" className="hbg-zoom-button" aria-label="Acercar" onClick={() => setZoom(zoom + 10)}>+</button>
          </div>
          <button type="button" className="hbg-preview-icon" title="Recargar" aria-label="Recargar" onClick={() => setReloadKey((value) => value + 1)}>
            <Icon name="reset" />
          </button>
          <button type="button" className="hbg-preview-close" onClick={closePreview}>
            <Icon name="close" /> Cerrar
          </button>
        </div>
      </header>
      <div className="hbg-preview-stage">
        <div
          className={`hbg-preview-frame hbg-preview-frame--${device}`}
          style={{
            width: current.width,
            height: current.height,
            transform: `scale(${zoom / 100})`,
          }}
        >
          <iframe key={`${device}-${reloadKey}`} title="Previsualización de la página" src={src} />
        </div>
      </div>
    </div>
  );
}
