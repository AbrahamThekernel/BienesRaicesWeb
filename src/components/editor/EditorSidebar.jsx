import { useEffect, useRef, useState } from 'react';
import { useEditor } from '../../context/EditorContext';
import Icon from './Icon';
import { blockDefinitions } from '../../editor/blocks';
import {
  COLOR_PRESETS,
  FONT_OPTIONS,
  SHADOW_PRESETS,
  SHAPE_TYPES,
  defaultSettings,
  shadowValue,
} from '../../editor/defaults';
import { getBlockElement, getBlockLabel, getTemplateRoot } from '../../editor/dom';

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function Field({ label, hint, children, className = '' }) {
  return (
    <label className={`hbg-field ${className}`.trim()}>
      <span className="hbg-field-label">{label}</span>
      {children}
      {hint && <small className="hbg-field-hint">{hint}</small>}
    </label>
  );
}

function ColorInput({ label, value, onChange, onReset }) {
  return (
    <div className="hbg-color-row">
      <span className="hbg-color-dot" style={{ background: value }} aria-hidden="true" />
      <span className="hbg-color-name">{label}</span>
      <input type="color" value={value} onChange={(event) => onChange(event.target.value)} aria-label={`Color ${label}`} />
      <button type="button" className="hbg-mini-icon" title={`Eliminar ${label}`} aria-label={`Eliminar ${label}`} onClick={onReset}>
        <Icon name="trash" size={15} />
      </button>
    </div>
  );
}

function RangeInput({ label, value, min, max, step = 1, unit = '', onChange }) {
  return (
    <div className="hbg-range-field">
      <div className="hbg-range-head">
        <span>{label}</span>
        <span className="hbg-range-value">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

function PanelSection({ title, action, children, className = '' }) {
  return (
    <section className={`hbg-panel-section ${className}`.trim()}>
      <div className="hbg-panel-section-head">
        <h3>{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function TemplatesPanel() {
  const {
    store,
    selectedId,
    setSelectedId,
    updateBlockStyle,
    setPanel,
    setPanelView,
  } = useEditor();
  const active = selectedId === 'header' || selectedId === 'footer' ? selectedId : null;
  const styles = active ? store[active].styles : {};

  const selectTemplate = (name) => {
    setSelectedId(name);
    getTemplateRoot(name)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <>
      <PanelSection title="Partes de la plantilla">
        <div className="hbg-template-list">
          {[
            { id: 'header', label: 'Header', icon: 'panel' },
            { id: 'footer', label: 'Footer', icon: 'layout' },
          ].map((item) => (
            <button
              type="button"
              key={item.id}
              className={`hbg-select-row ${active === item.id ? 'is-active' : ''}`}
              onClick={() => selectTemplate(item.id)}
            >
              <Icon name={item.icon === 'layout' ? 'structure' : item.icon} />
              <span>{item.label}</span>
              <Icon name="chevronRight" size={16} />
            </button>
          ))}
        </div>
      </PanelSection>

      {active ? (
        <>
          <PanelSection title={`Estilo del ${active === 'header' ? 'header' : 'footer'}`}>
            <ColorInput
              label="Fondo"
              value={styles.backgroundColor || store.settings.colors.paper}
              onChange={(value) => updateBlockStyle(active, { backgroundColor: value })}
              onReset={() => updateBlockStyle(active, { backgroundColor: '' })}
            />
            <ColorInput
              label="Texto"
              value={styles.color || store.settings.colors.ink}
              onChange={(value) => updateBlockStyle(active, { color: value })}
              onReset={() => updateBlockStyle(active, { color: '' })}
            />
            <Field label="Espaciado superior">
              <input
                type="text"
                value={styles.paddingTop || ''}
                placeholder="Ej. 2rem"
                onChange={(event) => updateBlockStyle(active, { paddingTop: event.target.value })}
              />
            </Field>
            <Field label="Espaciado inferior">
              <input
                type="text"
                value={styles.paddingBottom || ''}
                placeholder="Ej. 2rem"
                onChange={(event) => updateBlockStyle(active, { paddingBottom: event.target.value })}
              />
            </Field>
            <Field label="Borde inferior">
              <input
                type="text"
                value={styles.borderBottom || ''}
                placeholder="Ej. 1px solid #e2d9cf"
                onChange={(event) => updateBlockStyle(active, { borderBottom: event.target.value })}
              />
            </Field>
            <button type="button" className="hbg-text-button" onClick={() => updateBlockStyle(active, { backgroundColor: '', color: '', paddingTop: '', paddingBottom: '', borderBottom: '' })}>
              <Icon name="trash" size={15} /> Quitar estilos del {active}
            </button>
          </PanelSection>
          <PanelSection title="Contenido">
            <p className="hbg-help">Haz clic sobre los textos del {active} en la página para editarlos. Los cambios se guardan con el botón «Guardar».</p>
            <button
              type="button"
              className="hbg-select-row"
              onClick={() => {
                setPanel('block');
                setPanelView('root');
              }}
            >
              <Icon name="settings" />
              <span>Opciones avanzadas del {active}</span>
              <Icon name="chevronRight" size={16} />
            </button>
          </PanelSection>
        </>
      ) : (
        <div className="hbg-empty-panel">
          <span className="hbg-empty-icon"><Icon name="columns" size={28} /></span>
          <h3>Selecciona Header o Footer</h3>
          <p>Elige una parte de la plantilla para editar su fondo, texto, espaciado y contenido.</p>
        </div>
      )}

      <button type="button" className="hbg-wide-button" onClick={() => { setPanel('styles'); setPanelView('root'); }}>
        <Icon name="contrast" /> Abrir estilos del sitio
      </button>
    </>
  );
}

function TypographyPanel() {
  const { store, updateSettings, notify } = useEditor();
  const settings = store.settings.typography;
  const fontRef = useRef(null);

  const fontOptions = [
    ...FONT_OPTIONS,
    ...(settings.importedFonts || []).map((font) => ({
      label: `${font.name} (importada)`,
      value: `"${font.name}", serif`,
    })),
  ];

  const importFont = async (file) => {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      notify('La fuente es demasiado grande (máximo 4 MB).');
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    const rawName = file.name.replace(/\.(woff2?|ttf|otf)$/i, '');
    const baseName = rawName.replace(/[^\w\s-]/g, '').trim() || 'Fuente personalizada';
    let name = baseName;
    let index = 2;
    const existing = new Set((settings.importedFonts || []).map((font) => font.name));
    while (existing.has(name)) {
      name = `${baseName} ${index}`;
      index += 1;
    }
    updateSettings('typography', {
      importedFonts: [...(settings.importedFonts || []), { name, dataUrl }],
      headingFont: `"${name}", serif`,
    });
    notify(`Tipografía «${name}» importada`);
  };

  const removeFont = (font) => {
    updateSettings('typography', {
      importedFonts: (settings.importedFonts || []).filter((item) => item.name !== font.name),
      headingFont: settings.headingFont === `"${font.name}", serif` ? defaultSettings.typography.headingFont : settings.headingFont,
      bodyFont: settings.bodyFont === `"${font.name}", serif` ? defaultSettings.typography.bodyFont : settings.bodyFont,
    });
  };

  return (
    <>
      <PanelSection title="Tipografía">
        <Field label="Fuente de títulos">
          <select value={settings.headingFont} onChange={(event) => updateSettings('typography', { headingFont: event.target.value })}>
            {fontOptions.map((font) => <option key={`h-${font.value}`} value={font.value}>{font.label}</option>)}
          </select>
        </Field>
        <Field label="Fuente del texto">
          <select value={settings.bodyFont} onChange={(event) => updateSettings('typography', { bodyFont: event.target.value })}>
            {fontOptions.map((font) => <option key={`b-${font.value}`} value={font.value}>{font.label}</option>)}
          </select>
        </Field>
        <RangeInput label="Tamaño base" value={settings.baseSize} min={12} max={22} unit=" px" onChange={(value) => updateSettings('typography', { baseSize: value })} />
        <Field label="Grosor de títulos">
          <select value={settings.headingWeight} onChange={(event) => updateSettings('typography', { headingWeight: Number(event.target.value) })}>
            <option value="300">Ligero · 300</option>
            <option value="400">Normal · 400</option>
            <option value="500">Medio · 500</option>
            <option value="600">Semibold · 600</option>
            <option value="700">Bold · 700</option>
          </select>
        </Field>
        <RangeInput
          label="Espaciado entre letras"
          value={settings.headingTracking}
          min={-0.08}
          max={0.04}
          step={0.005}
          unit=" em"
          onChange={(value) => updateSettings('typography', { headingTracking: value })}
        />
      </PanelSection>

      <PanelSection
        title="Tipografías importadas"
        action={<button type="button" className="hbg-mini-button" onClick={() => fontRef.current?.click()}><Icon name="plus" size={15} /> Importar</button>}
      >
        <input ref={fontRef} type="file" accept=".woff,.woff2,.ttf,.otf,font/woff,font/woff2,font/ttf,font/otf" className="hbg-hidden-input" onChange={(event) => importFont(event.target.files?.[0])} />
        {(settings.importedFonts || []).length === 0 ? (
          <p className="hbg-help">Puedes subir tus propias fuentes en formato WOFF, WOFF2, TTF u OTF.</p>
        ) : (
          <div className="hbg-font-list">
            {(settings.importedFonts || []).map((font) => (
              <div className="hbg-font-row" key={font.name}>
                <span className="hbg-font-name" style={{ fontFamily: `"${font.name}", serif` }}>{font.name}</span>
                <button type="button" onClick={() => updateSettings('typography', { headingFont: `"${font.name}", serif` })}>Títulos</button>
                <button type="button" onClick={() => updateSettings('typography', { bodyFont: `"${font.name}", serif` })}>Texto</button>
                <button type="button" className="hbg-mini-icon" title="Eliminar tipografía" aria-label="Eliminar tipografía" onClick={() => removeFont(font)}>
                  <Icon name="trash" size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </PanelSection>
    </>
  );
}

function ColorsPanel() {
  const { store, updateSettings } = useEditor();
  const colors = store.settings.colors;
  const roles = [
    ['paper', 'Fondo principal'],
    ['surface', 'Superficie'],
    ['ink', 'Texto'],
    ['rose', 'Acento'],
    ['line', 'Líneas'],
  ];

  return (
    <>
      <PanelSection title="Temas de color">
        <div className="hbg-palette-grid">
          {COLOR_PRESETS.map((preset) => (
            <button type="button" key={preset.name} className="hbg-palette-card" onClick={() => updateSettings('colors', preset.colors)}>
              <span className="hbg-palette-swatches">
                {Object.values(preset.colors).slice(0, 5).map((color) => <span key={color} style={{ background: color }} />)}
              </span>
              <span>{preset.name}</span>
            </button>
          ))}
        </div>
      </PanelSection>

      <PanelSection title="Paleta de colores">
        <div className="hbg-color-list">
          {roles.map(([key, label]) => (
            <ColorInput
              key={key}
              label={label}
              value={colors[key]}
              onChange={(value) => updateSettings('colors', { [key]: value })}
              onReset={() => updateSettings('colors', { [key]: defaultSettings.colors[key] })}
            />
          ))}
        </div>
        <p className="hbg-help">El icono de papelera devuelve cada color a su valor original.</p>
      </PanelSection>
    </>
  );
}

function BackgroundPanel() {
  const { store, updateSettings, notify } = useEditor();
  const background = store.settings.background;
  const imageRef = useRef(null);
  const modes = [
    { id: 'image', label: 'Imagen', icon: 'image' },
    { id: 'color', label: 'Color', icon: 'palette' },
    { id: 'gradient', label: 'Degradado', icon: 'contrast' },
  ];

  const setBackground = (patch) => updateSettings('background', patch);

  const uploadImage = async (file) => {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      notify('La imagen es demasiado grande (máximo 3 MB).');
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    setBackground({ type: 'image', image: dataUrl });
  };

  const addShape = () => {
    const shapes = background.shapes || [];
    setBackground({
      shapes: [
        ...shapes,
        {
          id: `shape-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          type: 'circle',
          color: store.settings.colors.rose,
          size: 220,
          x: 18,
          y: 26,
          opacity: 0.12,
          rotation: 0,
        },
      ],
    });
  };

  const updateShape = (id, patch) => {
    setBackground({
      shapes: (background.shapes || []).map((shape) => (shape.id === id ? { ...shape, ...patch } : shape)),
    });
  };

  const removeShape = (id) => {
    setBackground({ shapes: (background.shapes || []).filter((shape) => shape.id !== id) });
  };

  return (
    <>
      <PanelSection title="Fondo">
        <div className="hbg-mode-list">
          {modes.map((mode) => {
            const isActive = background.type === mode.id;
            return (
              <div className={`hbg-mode-row ${isActive ? 'is-active' : ''}`} key={mode.id}>
                <button type="button" className="hbg-mode-main" onClick={() => setBackground({ type: mode.id })}>
                  <Icon name={mode.icon} />
                  <span>{mode.label}</span>
                </button>
                <button
                  type="button"
                  className="hbg-mini-icon"
                  aria-label={`Eliminar fondo de ${mode.label.toLowerCase()}`}
                  title={`Eliminar fondo de ${mode.label.toLowerCase()}`}
                  onClick={() => setBackground({ type: 'none', image: '', color: defaultSettings.background.color })}
                >
                  <Icon name="trash" size={15} />
                </button>
              </div>
            );
          })}
        </div>
      </PanelSection>

      {background.type === 'image' && (
        <PanelSection title="Imagen de fondo">
          <Field label="URL de la imagen">
            <input type="url" value={background.image.startsWith('data:') ? '' : background.image} placeholder="https://…" onChange={(event) => setBackground({ image: event.target.value })} />
          </Field>
          <input ref={imageRef} type="file" accept="image/*" className="hbg-hidden-input" onChange={(event) => uploadImage(event.target.files?.[0])} />
          <div className="hbg-image-picker">
            {background.image ? <img src={background.image} alt="Fondo actual" /> : <p className="hbg-help">Aún no hay una imagen seleccionada.</p>}
            <div className="hbg-image-picker-actions">
              <button type="button" className="hbg-secondary-button" onClick={() => imageRef.current?.click()}><Icon name="upload" size={15} /> Subir imagen</button>
              {background.image && <button type="button" className="hbg-mini-icon" aria-label="Eliminar imagen de fondo" title="Eliminar imagen de fondo" onClick={() => setBackground({ image: '', type: 'none' })}><Icon name="trash" size={15} /></button>}
            </div>
          </div>
        </PanelSection>
      )}

      {background.type === 'color' && (
        <PanelSection title="Color de fondo">
          <ColorInput label="Color" value={background.color} onChange={(value) => setBackground({ color: value })} onReset={() => setBackground({ color: defaultSettings.background.color, type: 'none' })} />
        </PanelSection>
      )}

      {background.type === 'gradient' && (
        <PanelSection title="Degradado">
          <ColorInput label="Desde" value={background.gradient.from} onChange={(value) => setBackground({ gradient: { ...background.gradient, from: value } })} onReset={() => setBackground({ gradient: { ...background.gradient, from: defaultSettings.background.gradient.from } })} />
          <ColorInput label="Hasta" value={background.gradient.to} onChange={(value) => setBackground({ gradient: { ...background.gradient, to: value } })} onReset={() => setBackground({ gradient: { ...background.gradient, to: defaultSettings.background.gradient.to } })} />
          <RangeInput label="Ángulo" value={background.gradient.angle} min={0} max={360} unit="°" onChange={(value) => setBackground({ gradient: { ...background.gradient, angle: value } })} />
          <div className="hbg-gradient-preview" style={{ background: `linear-gradient(${background.gradient.angle}deg, ${background.gradient.from}, ${background.gradient.to})` }} />
        </PanelSection>
      )}

      <PanelSection
        title="Formas"
        action={<button type="button" className="hbg-mini-button" onClick={addShape}><Icon name="plus" size={15} /> Añadir forma</button>}
      >
        {(background.shapes || []).length === 0 ? (
          <p className="hbg-help">Añade círculos, formas orgánicas, arcos o líneas decorativas detrás del contenido.</p>
        ) : (
          <div className="hbg-shape-list">
            {(background.shapes || []).map((shape) => (
              <div className="hbg-shape-card" key={shape.id}>
                <div className="hbg-shape-head">
                  <span className="hbg-shape-preview" style={{ background: shape.color, opacity: shape.opacity }} />
                  <select value={shape.type} onChange={(event) => updateShape(shape.id, { type: event.target.value })}>
                    {SHAPE_TYPES.map((type) => <option key={type.id} value={type.id}>{type.label}</option>)}
                  </select>
                  <button type="button" className="hbg-mini-icon" title="Eliminar forma" aria-label="Eliminar forma" onClick={() => removeShape(shape.id)}>
                    <Icon name="trash" size={15} />
                  </button>
                </div>
                <div className="hbg-shape-grid">
                  <Field label="Color"><input type="color" value={shape.color} onChange={(event) => updateShape(shape.id, { color: event.target.value })} /></Field>
                  <Field label="Tamaño"><input type="number" min="20" max="900" value={shape.size} onChange={(event) => updateShape(shape.id, { size: Number(event.target.value) })} /></Field>
                  <Field label="X %"><input type="number" min="0" max="100" value={shape.x} onChange={(event) => updateShape(shape.id, { x: Number(event.target.value) })} /></Field>
                  <Field label="Y %"><input type="number" min="0" max="100" value={shape.y} onChange={(event) => updateShape(shape.id, { y: Number(event.target.value) })} /></Field>
                  <Field label="Opacidad"><input type="number" min="0" max="1" step="0.05" value={shape.opacity} onChange={(event) => updateShape(shape.id, { opacity: Number(event.target.value) })} /></Field>
                  <Field label="Giro °"><input type="number" min="-180" max="180" value={shape.rotation || 0} onChange={(event) => updateShape(shape.id, { rotation: Number(event.target.value) })} /></Field>
                </div>
              </div>
            ))}
          </div>
        )}
      </PanelSection>
    </>
  );
}

function ShadowsPanel() {
  const { store, updateSettings } = useEditor();
  const shadow = store.settings.shadows;

  const applyPreset = (preset) => {
    updateSettings('shadows', { ...preset });
  };

  return (
    <>
      <PanelSection title="Sombras predeterminadas">
        <div className="hbg-shadow-list">
          {SHADOW_PRESETS.map((preset) => (
            <button type="button" key={preset.id} className={`hbg-shadow-row ${shadow.preset === preset.id ? 'is-active' : ''}`} onClick={() => applyPreset(preset)}>
              <span className="hbg-shadow-preview" style={{ boxShadow: shadowValue(preset) }} />
              <span>{preset.label}</span>
              <Icon name="chevronRight" size={15} />
            </button>
          ))}
        </div>
      </PanelSection>

      <PanelSection title="Sombra personalizada">
        <div className="hbg-shadow-demo" style={{ boxShadow: shadowValue(shadow) }}>
          <span />
        </div>
        <div className="hbg-two-col">
          <Field label="Posición X"><input type="number" value={shadow.x} onChange={(event) => updateSettings('shadows', { x: Number(event.target.value), preset: 'custom' })} /></Field>
          <Field label="Posición Y"><input type="number" value={shadow.y} onChange={(event) => updateSettings('shadows', { y: Number(event.target.value), preset: 'custom' })} /></Field>
          <Field label="Difuminar"><input type="number" min="0" value={shadow.blur} onChange={(event) => updateSettings('shadows', { blur: Number(event.target.value), preset: 'custom' })} /></Field>
          <Field label="Ampliar"><input type="number" value={shadow.spread} onChange={(event) => updateSettings('shadows', { spread: Number(event.target.value), preset: 'custom' })} /></Field>
        </div>
        <ColorInput label="Color de sombra" value={shadow.color.startsWith('#') ? shadow.color : '#3e302a'} onChange={(value) => updateSettings('shadows', { color: value, preset: 'custom' })} onReset={() => updateSettings('shadows', { color: defaultSettings.shadows.color, preset: 'custom' })} />
        <label className="hbg-checkbox">
          <input type="checkbox" checked={Boolean(shadow.inset)} onChange={(event) => updateSettings('shadows', { inset: event.target.checked, preset: 'custom' })} />
          <span>Sombra interior</span>
        </label>
        <button type="button" className="hbg-text-button" onClick={() => updateSettings('shadows', { ...defaultSettings.shadows })}>
          <Icon name="trash" size={15} /> Restablecer sombra
        </button>
      </PanelSection>
    </>
  );
}

function StructurePanel() {
  const { store, updateSettings } = useEditor();
  const structure = store.settings.structure;

  return (
    <>
      <PanelSection title="Dimensiones">
        <Field label="Ancho del contenido" hint="Controla el ancho máximo de las secciones y la cabecera.">
          <div className="hbg-number-range">
            <input type="number" min="720" max="1900" step="10" value={structure.contentWidth} onChange={(event) => updateSettings('structure', { contentWidth: Number(event.target.value) })} />
            <span>px</span>
          </div>
        </Field>
        <RangeInput label="Ancho del contenido" value={structure.contentWidth} min={720} max={1900} step={10} unit=" px" onChange={(value) => updateSettings('structure', { contentWidth: value })} />
      </PanelSection>

      <PanelSection title="Márgenes y espaciado">
        <RangeInput label="Márgenes laterales" value={structure.pagePadding} min={0} max={10} step={0.1} unit=" %" onChange={(value) => updateSettings('structure', { pagePadding: value })} />
        <RangeInput label="Espacio entre bloques" value={structure.blockSpacing} min={0} max={80} step={2} unit=" px" onChange={(value) => updateSettings('structure', { blockSpacing: value })} />
        <button type="button" className="hbg-text-button" onClick={() => updateSettings('structure', { ...defaultSettings.structure })}>
          <Icon name="reset" size={15} /> Restablecer estructura
        </button>
      </PanelSection>
    </>
  );
}

function BlocksPanel() {
  const { addBlock, setPanel, setPanelView } = useEditor();
  const [search, setSearch] = useState('');
  const filtered = blockDefinitions.filter((block) => block.label.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <PanelSection title="Bloques y elementos">
        <label className="hbg-search-field">
          <Icon name="search" size={16} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar bloque…" />
        </label>
        <p className="hbg-help">Añade un bloque nuevo al final de la página o después del bloque seleccionado.</p>
        <div className="hbg-library-list">
          {filtered.map((block) => (
            <button type="button" key={block.id} className="hbg-library-row" onClick={() => addBlock(block.id)}>
              <Icon name={block.icon} />
              <span>{block.label}</span>
              <Icon name="plus" size={15} />
            </button>
          ))}
        </div>
        <button type="button" className="hbg-wide-button" onClick={() => { setPanel('library'); setPanelView('root'); }}>
          <Icon name="blocks" /> Abrir biblioteca completa
        </button>
      </PanelSection>
    </>
  );
}

function StylesPanel() {
  const { store, panelView, setPanelView } = useEditor();
  const views = [
    { id: 'typography', label: 'Tipografía', icon: 'typography', detail: 'Fuentes, tamaños y espaciado' },
    { id: 'colors', label: 'Colores', icon: 'palette', detail: 'Paleta y temas del sitio' },
    { id: 'background', label: 'Fondo', icon: 'shapes', detail: 'Imagen, color, degradado y formas' },
    { id: 'shadows', label: 'Sombras', icon: 'shadow', detail: 'Profundidad y contornos' },
    { id: 'structure', label: 'Estructura', icon: 'structure', detail: 'Ancho, márgenes y espaciado' },
    { id: 'blocks', label: 'Bloques y elementos', icon: 'blocks', detail: 'Añadir y organizar bloques' },
  ];

  if (panelView === 'typography') return <TypographyPanel />;
  if (panelView === 'colors') return <ColorsPanel />;
  if (panelView === 'background') return <BackgroundPanel />;
  if (panelView === 'shadows') return <ShadowsPanel />;
  if (panelView === 'structure') return <StructurePanel />;
  if (panelView === 'blocks') return <BlocksPanel />;

  return (
    <>
      <div className="hbg-style-hero">
        <div className="hbg-style-hero-letter">Aa</div>
        <div>
          <p className="eyebrow">Estilo global</p>
          <h3>La identidad visual de tu sitio</h3>
        </div>
      </div>
      <div className="hbg-style-list">
        {views.map((view) => (
          <button type="button" key={view.id} className="hbg-style-row" onClick={() => setPanelView(view.id)}>
            <Icon name={view.icon} />
            <span>
              <strong>{view.label}</strong>
              <small>{view.detail}</small>
            </span>
            <Icon name="chevronRight" size={16} />
          </button>
        ))}
      </div>
      <div className="hbg-current-style">
        <p className="eyebrow">Paleta actual</p>
        <div className="hbg-current-swatches">
          {Object.values(store.settings.colors).map((color) => <span key={color} style={{ background: color }} />)}
        </div>
      </div>
    </>
  );
}

function BlockPanel() {
  const {
    store,
    page,
    selectedId,
    selectedTemplate,
    updateBlockStyle,
    clearBlockStyle,
    updateBlockImage,
    updateCustomBlockHtml,
    moveBlockBy,
    toggleHidden,
    duplicateBlock,
    deleteBlock,
    addBlock,
    openPanel,
    notify,
  } = useEditor();
  const [htmlDraft, setHtmlDraft] = useState('');
  const fileRef = useRef(null);
  const node = getBlockElement(selectedId);
  const label = node ? getBlockLabel(node) : 'Bloque';
  const isCustom = node?.dataset.hbgCustom === 'true';
  const hidden = Boolean(page?.hidden?.includes(selectedId));
  const customBlock = page?.customBlocks?.find((block) => block.id === selectedId);
  const styles = selectedTemplate ? store[selectedTemplate]?.styles : page?.blockStyles?.[selectedId] || {};
  const images = node ? Array.from(node.querySelectorAll('img')) : [];

  useEffect(() => {
    setHtmlDraft(customBlock?.html || '');
  }, [customBlock?.html, selectedId]);

  if (!selectedId || !node) {
    return (
      <div className="hbg-empty-panel">
        <span className="hbg-empty-icon"><Icon name="blocks" size={28} /></span>
        <h3>Ningún bloque seleccionado</h3>
        <p>Haz clic sobre cualquier sección de la página para editarla, moverla o cambiar su estilo.</p>
        <button type="button" className="hbg-wide-button" onClick={() => openPanel('library')}>
          <Icon name="plus" /> Añadir un bloque
        </button>
      </div>
    );
  }

  const uploadImage = async (file, index) => {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      notify('La imagen es demasiado grande (máximo 3 MB).');
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    updateBlockImage(selectedId, index, dataUrl);
  };

  return (
    <>
      <div className="hbg-block-summary">
        <span className="hbg-block-icon"><Icon name={selectedTemplate ? 'columns' : isCustom ? 'blocks' : 'structure'} /></span>
        <div>
          <p className="eyebrow">{selectedTemplate ? 'Parte de la plantilla' : isCustom ? 'Bloque personalizado' : 'Bloque de la página'}</p>
          <h3>{label}</h3>
        </div>
      </div>

      {!selectedTemplate && (
        <div className="hbg-block-actions">
          <button type="button" title="Mover arriba" aria-label="Mover arriba" onClick={() => moveBlockBy(selectedId, -1)}><Icon name="arrowUp" /></button>
          <button type="button" title="Mover abajo" aria-label="Mover abajo" onClick={() => moveBlockBy(selectedId, 1)}><Icon name="arrowDown" /></button>
          <button type="button" title="Duplicar" aria-label="Duplicar" onClick={() => duplicateBlock(selectedId)}><Icon name="duplicate" /></button>
          <button type="button" title={hidden ? 'Mostrar bloque' : 'Ocultar bloque'} aria-label={hidden ? 'Mostrar bloque' : 'Ocultar bloque'} onClick={() => toggleHidden(selectedId)}><Icon name={hidden ? 'eyeOff' : 'eye'} /></button>
          <button type="button" title="Añadir bloque después" aria-label="Añadir bloque después" onClick={() => openPanel('library')}><Icon name="plus" /></button>
          <button type="button" className="is-danger" title="Eliminar bloque" aria-label="Eliminar bloque" onClick={() => deleteBlock(selectedId)}><Icon name="trash" /></button>
        </div>
      )}

      {selectedTemplate && (
        <PanelSection title={`Estilo del ${selectedTemplate}`}>
          <ColorInput label="Fondo" value={styles.backgroundColor || store.settings.colors.paper} onChange={(value) => updateBlockStyle(selectedId, { backgroundColor: value })} onReset={() => updateBlockStyle(selectedId, { backgroundColor: '' })} />
          <ColorInput label="Texto" value={styles.color || store.settings.colors.ink} onChange={(value) => updateBlockStyle(selectedId, { color: value })} onReset={() => updateBlockStyle(selectedId, { color: '' })} />
          <Field label="Espaciado superior"><input type="text" value={styles.paddingTop || ''} placeholder="Ej. 2rem" onChange={(event) => updateBlockStyle(selectedId, { paddingTop: event.target.value })} /></Field>
          <Field label="Espaciado inferior"><input type="text" value={styles.paddingBottom || ''} placeholder="Ej. 2rem" onChange={(event) => updateBlockStyle(selectedId, { paddingBottom: event.target.value })} /></Field>
          <button type="button" className="hbg-text-button" onClick={() => clearBlockStyle(selectedId)}><Icon name="trash" size={15} /> Quitar estilos</button>
        </PanelSection>
      )}

      {!selectedTemplate && (
        <>
          <PanelSection title="Contenido">
            <p className="hbg-help">Haz clic directamente sobre títulos, párrafos, botones o enlaces de la página para escribir. Pulsa Esc para terminar.</p>
            {images.length > 0 && (
              <div className="hbg-block-images">
                {images.map((image, index) => (
                  <div className="hbg-block-image" key={`${image.src}-${index}`}>
                    <img src={image.getAttribute('src')} alt="" />
                    <div>
                      <Field label={`Imagen ${index + 1}`}>
                        <input type="url" value={image.getAttribute('src')?.startsWith('data:') ? '' : image.getAttribute('src') || ''} placeholder="URL de la imagen" onChange={(event) => updateBlockImage(selectedId, index, event.target.value)} />
                      </Field>
                      <button type="button" className="hbg-secondary-button" onClick={() => { fileRef.current.dataset.imageIndex = String(index); fileRef.current.click(); }}>
                        <Icon name="upload" size={15} /> Sustituir imagen
                      </button>
                    </div>
                  </div>
                ))}
                <input ref={fileRef} type="file" accept="image/*" className="hbg-hidden-input" onChange={(event) => uploadImage(event.target.files?.[0], Number(fileRef.current?.dataset?.imageIndex || 0))} />
              </div>
            )}
            {isCustom && (
              <div className="hbg-html-editor">
                <Field label="HTML del bloque" hint="Aplica el código para actualizar el bloque.">
                  <textarea value={htmlDraft} onChange={(event) => setHtmlDraft(event.target.value)} spellCheck="false" rows="7" />
                </Field>
                <button type="button" className="hbg-secondary-button" onClick={() => { updateCustomBlockHtml(selectedId, htmlDraft); notify('HTML del bloque actualizado'); }}>
                  <Icon name="check" size={15} /> Aplicar HTML
                </button>
              </div>
            )}
          </PanelSection>

          <PanelSection title="Estilo del bloque">
            <ColorInput label="Fondo" value={styles.backgroundColor || '#ffffff'} onChange={(value) => updateBlockStyle(selectedId, { backgroundColor: value })} onReset={() => updateBlockStyle(selectedId, { backgroundColor: '' })} />
            <ColorInput label="Texto" value={styles.color || store.settings.colors.ink} onChange={(value) => updateBlockStyle(selectedId, { color: value })} onReset={() => updateBlockStyle(selectedId, { color: '' })} />
            <Field label="Padding"><input type="text" value={styles.padding || ''} placeholder="Ej. 2rem 0" onChange={(event) => updateBlockStyle(selectedId, { padding: event.target.value })} /></Field>
            <Field label="Ancho máximo"><input type="text" value={styles.maxWidth || ''} placeholder="Ej. 900px" onChange={(event) => updateBlockStyle(selectedId, { maxWidth: event.target.value })} /></Field>
            <Field label="Radio de borde"><input type="text" value={styles.borderRadius || ''} placeholder="Ej. 14px" onChange={(event) => updateBlockStyle(selectedId, { borderRadius: event.target.value })} /></Field>
            <Field label="Alineación">
              <select value={styles.textAlign || ''} onChange={(event) => updateBlockStyle(selectedId, { textAlign: event.target.value })}>
                <option value="">Predeterminada</option>
                <option value="left">Izquierda</option>
                <option value="center">Centro</option>
                <option value="right">Derecha</option>
              </select>
            </Field>
            <Field label="Sombra">
              <select value={styles.boxShadow ? 'custom' : ''} onChange={(event) => {
                if (!event.target.value) updateBlockStyle(selectedId, { boxShadow: '' });
                else updateBlockStyle(selectedId, { boxShadow: event.target.value });
              }}>
                <option value="">Sin sombra</option>
                {SHADOW_PRESETS.map((preset) => <option key={preset.id} value={shadowValue(preset)}>{preset.label}</option>)}
              </select>
            </Field>
            <button type="button" className="hbg-text-button" onClick={() => clearBlockStyle(selectedId)}><Icon name="trash" size={15} /> Quitar estilos del bloque</button>
          </PanelSection>

          <PanelSection title="Acciones">
            <button type="button" className="hbg-select-row" onClick={() => openPanel('library')}><Icon name="plus" /><span>Añadir un bloque después</span><Icon name="chevronRight" size={16} /></button>
            <button type="button" className="hbg-select-row" onClick={() => toggleHidden(selectedId)}><Icon name={hidden ? 'eye' : 'eyeOff'} /><span>{hidden ? 'Mostrar este bloque' : 'Ocultar este bloque'}</span><Icon name="chevronRight" size={16} /></button>
            <button type="button" className="hbg-select-row is-danger" onClick={() => deleteBlock(selectedId)}><Icon name="trash" /><span>Eliminar este bloque</span><Icon name="chevronRight" size={16} /></button>
          </PanelSection>
        </>
      )}
    </>
  );
}

function LibraryPanel() {
  const { addBlock } = useEditor();
  const [search, setSearch] = useState('');
  const filtered = blockDefinitions.filter((block) => block.label.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <PanelSection title="Biblioteca de bloques">
        <label className="hbg-search-field">
          <Icon name="search" size={16} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar bloque…" autoFocus />
        </label>
        <p className="hbg-help">Elige un bloque para insertarlo después de la sección seleccionada. Después podrás moverlo y editarlo.</p>
      </PanelSection>
      <div className="hbg-library-grid">
        {filtered.map((block) => (
          <button type="button" key={block.id} className="hbg-library-card" onClick={() => addBlock(block.id)}>
            <span className="hbg-library-card-icon"><Icon name={block.icon} size={22} /></span>
            <span>{block.label}</span>
          </button>
        ))}
      </div>
    </>
  );
}

const panelTitles = {
  templates: 'Plantilla',
  styles: 'Estilos',
  block: 'Bloque',
  library: 'Añadir bloque',
};

export default function EditorSidebar() {
  const {
    enabled,
    preview,
    panel,
    panelView,
    selectedId,
    setPanelView,
    setPanel,
    closePanel,
  } = useEditor();
  const [selectedTab, setSelectedTab] = useState('templates');

  useEffect(() => {
    if (panel === 'templates' || panel === 'block') setSelectedTab(panel);
  }, [panel]);

  if (!enabled || preview || !panel) return null;

  const canGoBack = panel === 'styles' && panelView !== 'root';
  const showTabs = panel === 'templates' || panel === 'block';

  return (
    <aside className="hbg-sidebar" data-hbg-ui aria-label={panelTitles[panel]}>
      <header className="hbg-sidebar-head">
        <div className="hbg-sidebar-title">
          {canGoBack ? (
            <button type="button" className="hbg-icon-button" aria-label="Volver" onClick={() => setPanelView('root')}>
              <Icon name="chevronLeft" />
            </button>
          ) : (
            <Icon name={panel === 'styles' ? 'contrast' : panel === 'library' ? 'plus' : panel === 'block' ? 'blocks' : 'panel'} />
          )}
          <div>
            <h2>{panelTitles[panel]}</h2>
            {panel === 'styles' && panelView !== 'root' && <small>{panelView}</small>}
          </div>
        </div>
        <button type="button" className="hbg-icon-button" aria-label="Cerrar panel" onClick={closePanel}>
          <Icon name="close" />
        </button>
      </header>

      {showTabs && (
        <div className="hbg-sidebar-tabs">
          <button type="button" className={selectedTab === 'templates' ? 'is-active' : ''} onClick={() => { setSelectedTab('templates'); setPanel('templates'); }}>
            Plantilla
          </button>
          <button type="button" className={selectedTab === 'block' ? 'is-active' : ''} disabled={!selectedId} onClick={() => { setSelectedTab('block'); setPanel('block'); }}>
            Bloque
          </button>
        </div>
      )}

      <div className="hbg-sidebar-body">
        {panel === 'templates' && <TemplatesPanel />}
        {panel === 'styles' && <StylesPanel />}
        {panel === 'block' && <BlockPanel />}
        {panel === 'library' && <LibraryPanel />}
      </div>
    </aside>
  );
}
