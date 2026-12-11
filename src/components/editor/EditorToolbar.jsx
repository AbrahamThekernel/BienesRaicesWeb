import { useRef, useState } from 'react';
import { useEditor } from '../../context/EditorContext';
import Icon from './Icon';

function routeTitle(pathname) {
  if (pathname === '/') return 'Inicio';
  if (pathname === '/propiedades') return 'Propiedades';
  if (pathname === '/rentas') return 'Rentas';
  if (pathname === '/todas-las-casas') return 'Todas las casas';
  if (pathname.startsWith('/propiedades/')) return 'Ficha de propiedad';
  if (pathname === '/journal') return 'Journal';
  if (pathname.startsWith('/journal/')) return 'Artículo';
  if (pathname === '/conoceme') return 'Conóceme';
  if (pathname === '/contacto') return 'Contacto';
  return 'Página';
}

function ToolButton({ label, icon, active = false, onClick, children, className = '' }) {
  return (
    <button
      type="button"
      className={`hbg-tool-button ${active ? 'is-active' : ''} ${className}`.trim()}
      title={label}
      aria-label={label}
      aria-pressed={active || undefined}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {icon ? <Icon name={icon} /> : children}
    </button>
  );
}

export default function EditorToolbar() {
  const {
    enabled,
    preview,
    pathname,
    panel,
    zoom,
    dirty,
    savedAt,
    save,
    undo,
    redo,
    toggleEditor,
    openPanel,
    togglePanel,
    openPreview,
    setZoom,
    insertCustomHtml,
    exportJson,
    importJson,
    resetPage,
    resetAll,
  } = useEditor();
  const [moreOpen, setMoreOpen] = useState(false);
  const [htmlOpen, setHtmlOpen] = useState(false);
  const [htmlValue, setHtmlValue] = useState('');
  const fileRef = useRef(null);

  if (!enabled || preview) return null;

  const title = routeTitle(pathname);
  const savedLabel = dirty ? 'Sin guardar' : savedAt ? 'Guardado' : 'Borrador';

  return (
    <>
      <header className="hbg-toolbar" data-hbg-ui role="toolbar" aria-label="Editor de páginas">
        <div className="hbg-toolbar-group hbg-toolbar-group--left">
          <button
            type="button"
            className="hbg-toolbar-back"
            title="Salir del editor"
            aria-label="Salir del editor"
            onMouseDown={(event) => event.preventDefault()}
            onClick={toggleEditor}
          >
            <Icon name="arrowLeft" />
          </button>
          <ToolButton label="Añadir bloque" icon="plus" onClick={() => openPanel('library')} />
          <ToolButton label="Deshacer (Ctrl+Z)" icon="undo" onClick={undo} />
          <ToolButton label="Rehacer (Ctrl+Shift+Z)" icon="redo" onClick={redo} />
          <span className={`hbg-save-state ${dirty ? 'is-dirty' : ''}`}>{savedLabel}</span>
        </div>

        <div className="hbg-toolbar-title">
          <span>{title}</span>
          <small>Plantilla</small>
        </div>

        <div className="hbg-toolbar-group hbg-toolbar-group--right">
          <div className="hbg-zoom" title="Zoom de la página">
            <button
              type="button"
              className="hbg-zoom-button"
              aria-label="Alejar"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setZoom(zoom - 10)}
            >
              −
            </button>
            <span>{zoom}%</span>
            <button
              type="button"
              className="hbg-zoom-button"
              aria-label="Acercar"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setZoom(zoom + 10)}
            >
              +
            </button>
          </div>
          <ToolButton label="Previsualizar página" icon="monitor" onClick={openPreview} />
          <ToolButton
            label="Editar header y footer"
            icon="columns"
            active={panel === 'templates'}
            onClick={() => togglePanel('templates')}
          />
          <ToolButton
            label="Editar estilos de la página"
            icon="contrast"
            active={panel === 'styles'}
            onClick={() => togglePanel('styles')}
          />
          <button
            type="button"
            className="hbg-save-button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => save()}
          >
            Guardar
          </button>
          <div className="hbg-more-wrap">
            <ToolButton
              label="Más opciones"
              icon="more"
              active={moreOpen}
              onClick={() => setMoreOpen((value) => !value)}
            />
            {moreOpen && (
              <div className="hbg-more-menu" role="menu">
                <button type="button" onClick={() => { setMoreOpen(false); setHtmlOpen(true); }}>
                  <Icon name="code" /> Añadir HTML personalizado
                </button>
                <button type="button" onClick={exportJson}>
                  <Icon name="download" /> Exportar configuración
                </button>
                <button type="button" onClick={() => fileRef.current?.click()}>
                  <Icon name="upload" /> Importar configuración
                </button>
                <button type="button" onClick={() => save()}>
                  <Icon name="save" /> Guardar cambios
                </button>
                <hr />
                <button
                  type="button"
                  className="is-danger"
                  onClick={() => {
                    if (window.confirm('¿Restablecer esta página a su estado original?')) resetPage();
                  }}
                >
                  <Icon name="reset" /> Restablecer esta página
                </button>
                <button
                  type="button"
                  className="is-danger"
                  onClick={() => {
                    if (window.confirm('¿Eliminar todos los cambios del editor en todo el sitio?')) resetAll();
                  }}
                >
                  <Icon name="trash" /> Restablecer todo el sitio
                </button>
                <button type="button" onClick={toggleEditor}>
                  <Icon name="arrowLeft" /> Salir del editor
                </button>
              </div>
            )}
          </div>
          <input
            ref={fileRef}
            className="hbg-hidden-input"
            type="file"
            accept="application/json,.json"
            onChange={(event) => importJson(event.target.files?.[0])}
          />
        </div>
      </header>

      {htmlOpen && (
        <div className="hbg-dialog-backdrop" data-hbg-ui>
          <div className="hbg-dialog" role="dialog" aria-modal="true" aria-labelledby="hbg-html-title">
            <div className="hbg-dialog-head">
              <div>
                <p className="eyebrow">Bloque</p>
                <h2 id="hbg-html-title">HTML personalizado</h2>
              </div>
              <button type="button" className="hbg-icon-button" aria-label="Cerrar" onClick={() => setHtmlOpen(false)}>
                <Icon name="close" />
              </button>
            </div>
            <p className="hbg-dialog-copy">
              Pega el HTML del bloque. Se insertará en la página y podrás moverlo como cualquier otro bloque.
            </p>
            <textarea
              className="hbg-code-input"
              value={htmlValue}
              onChange={(event) => setHtmlValue(event.target.value)}
              placeholder={'<section class="container section">\n  <h2>Tu bloque</h2>\n</section>'}
              spellCheck="false"
              autoFocus
            />
            <div className="hbg-dialog-actions">
              <button type="button" className="hbg-secondary-button" onClick={() => setHtmlOpen(false)}>
                Cancelar
              </button>
              <button
                type="button"
                className="hbg-primary-button"
                disabled={!htmlValue.trim()}
                onClick={() => {
                  insertCustomHtml(htmlValue.trim());
                  setHtmlValue('');
                  setHtmlOpen(false);
                }}
              >
                Insertar bloque
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
