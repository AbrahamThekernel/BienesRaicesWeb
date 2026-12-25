import { h } from '../../lib/ui.js';
import { getRoute } from '../../lib/router.js';
import {
  addBlock,
  clearBlockStyle,
  closePanel,
  deleteBlock,
  duplicateBlock,
  getEditorState,
  moveBlockBy,
  notify,
  openPanel,
  setPanelView,
  setSelectedId,
  toggleHidden,
  updateBlockImage,
  updateBlockStyle,
  updateCustomBlockHtml,
  updateSettings,
} from '../../editor/state.js';
import { blockDefinitions } from '../../editor/blocks.js';
import {
  COLOR_PRESETS,
  FONT_OPTIONS,
  SHADOW_PRESETS,
  SHAPE_TYPES,
  defaultSettings,
  shadowValue,
} from '../../editor/defaults.js';
import { getBlockElement, getBlockLabel, getTemplateRoot } from '../../editor/dom.js';
import Icon from './Icon.js';

/**
 * Convierte un archivo en una URL de datos (base64).
 * @param {File} file Archivo a leer.
 * @returns {Promise<string>}
 */
function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Renderiza un campo de formulario con etiqueta, controles y texto de ayuda opcional.
 * @param {{label: string, hint?: string, className?: string}} props
 * @param {...Node|string} children Controles internos del campo.
 * @returns {HTMLElement}
 */
function Field({ label, hint, className = '' }, ...children) {
  return h(
    'label',
    { class: `hbg-field ${className}`.trim() },
    h('span', { class: 'hbg-field-label' }, label),
    ...children,
    hint ? h('small', { class: 'hbg-field-hint' }, hint) : null
  );
}

/**
 * Renderiza un selector de color con vista previa, etiqueta y botón de restablecer.
 * @param {{label: string, value: string, onChange: Function, onReset: Function}} props
 * @returns {HTMLElement}
 */
function ColorInput({ label, value, onChange, onReset }) {
  return h(
    'div',
    { class: 'hbg-color-row' },
    h('span', { class: 'hbg-color-dot', style: { background: value }, 'aria-hidden': 'true' }),
    h('span', { class: 'hbg-color-name' }, label),
    h('input', {
      type: 'color',
      value,
      'aria-label': `Color ${label}`,
      onInput: (event) => onChange(event.target.value),
    }),
    h(
      'button',
      {
        type: 'button',
        class: 'hbg-mini-icon',
        title: `Eliminar ${label}`,
        'aria-label': `Eliminar ${label}`,
        onClick: onReset,
      },
      Icon({ name: 'trash', size: 15 })
    )
  );
}

/**
 * Renderiza un control deslizante con etiqueta y valor visible con unidad.
 * @param {{label: string, value: number, min: number, max: number, step?: number, unit?: string, onChange: Function}} props
 * @returns {HTMLElement}
 */
function RangeInput({ label, value, min, max, step = 1, unit = '', onChange }) {
  return h(
    'div',
    { class: 'hbg-range-field' },
    h(
      'div',
      { class: 'hbg-range-head' },
      h('span', null, label),
      h('span', { class: 'hbg-range-value' }, `${value}${unit}`)
    ),
    h('input', {
      type: 'range',
      min,
      max,
      step,
      value,
      onInput: (event) => onChange(Number(event.target.value)),
    })
  );
}

/**
 * Renderiza una sección del panel lateral con título y acción opcional.
 * @param {{title: string, action?: Node|null}} props
 * @param {...Node|string} children Contenido de la sección.
 * @returns {HTMLElement}
 */
function PanelSection({ title, action }, ...children) {
  return h(
    'section',
    { class: 'hbg-panel-section' },
    h(
      'div',
      { class: 'hbg-panel-section-head' },
      h('h3', null, title),
      action || null
    ),
    ...children
  );
}

/**
 * Panel de plantilla: edición de estilos del header/footer y acceso a sus opciones.
 * @param {{state: object}} props
 * @returns {Array<Node>}
 */
function TemplatesPanel({ state }) {
  const active = state.selectedId === 'header' || state.selectedId === 'footer' ? state.selectedId : null;
  const styles = active ? state.store[active].styles : {};

  /**
   * Selecciona header o footer y desplaza la vista hasta él.
   */
  const selectTemplate = (name) => {
    setSelectedId(name);
    getTemplateRoot(name)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return [
    PanelSection(
      { title: 'Partes de la plantilla' },
      h(
        'div',
        { class: 'hbg-template-list' },
        [
          { id: 'header', label: 'Header', icon: 'panel' },
          { id: 'footer', label: 'Footer', icon: 'structure' },
        ].map((item) =>
          h(
            'button',
            {
              type: 'button',
              key: item.id,
              class: `hbg-select-row ${active === item.id ? 'is-active' : ''}`.trim(),
              onClick: () => selectTemplate(item.id),
            },
            Icon({ name: item.icon }),
            h('span', null, item.label),
            Icon({ name: 'chevronRight', size: 16 })
          )
        )
      )
    ),

    active
      ? [
          PanelSection(
            { title: `Estilo del ${active === 'header' ? 'header' : 'footer'}` },
            ColorInput({
              label: 'Fondo',
              value: styles.backgroundColor || state.store.settings.colors.paper,
              onChange: (value) => updateBlockStyle(active, { backgroundColor: value }),
              onReset: () => updateBlockStyle(active, { backgroundColor: '' }),
            }),
            ColorInput({
              label: 'Texto',
              value: styles.color || state.store.settings.colors.ink,
              onChange: (value) => updateBlockStyle(active, { color: value }),
              onReset: () => updateBlockStyle(active, { color: '' }),
            }),
            Field(
              { label: 'Espaciado superior' },
              h('input', {
                type: 'text',
                value: styles.paddingTop || '',
                placeholder: 'Ej. 2rem',
                onInput: (event) => updateBlockStyle(active, { paddingTop: event.target.value }),
              })
            ),
            Field(
              { label: 'Espaciado inferior' },
              h('input', {
                type: 'text',
                value: styles.paddingBottom || '',
                placeholder: 'Ej. 2rem',
                onInput: (event) => updateBlockStyle(active, { paddingBottom: event.target.value }),
              })
            ),
            Field(
              { label: 'Borde inferior' },
              h('input', {
                type: 'text',
                value: styles.borderBottom || '',
                placeholder: 'Ej. 1px solid #e2d9cf',
                onInput: (event) => updateBlockStyle(active, { borderBottom: event.target.value }),
              })
            ),
            h(
              'button',
              {
                type: 'button',
                class: 'hbg-text-button',
                onClick: () =>
                  updateBlockStyle(active, {
                    backgroundColor: '',
                    color: '',
                    paddingTop: '',
                    paddingBottom: '',
                    borderBottom: '',
                  }),
              },
              Icon({ name: 'trash', size: 15 }),
              ` Quitar estilos del ${active}`
            )
          ),
          PanelSection(
            { title: 'Contenido' },
            h(
              'p',
              { class: 'hbg-help' },
              `Haz clic sobre los textos del ${active} en la página para editarlos. Los cambios se guardan con el botón «Guardar».`
            ),
            h(
              'button',
              {
                type: 'button',
                class: 'hbg-select-row',
                onClick: () => openPanel('block', 'root'),
              },
              Icon({ name: 'settings' }),
              h('span', null, `Opciones avanzadas del ${active}`),
              Icon({ name: 'chevronRight', size: 16 })
            )
          ),
        ]
      : h(
          'div',
          { class: 'hbg-empty-panel' },
          h('span', { class: 'hbg-empty-icon' }, Icon({ name: 'columns', size: 28 })),
          h('h3', null, 'Selecciona Header o Footer'),
          h(
            'p',
            null,
            'Elige una parte de la plantilla para editar su fondo, texto, espaciado y contenido.'
          )
        ),

    h(
      'button',
      {
        type: 'button',
        class: 'hbg-wide-button',
        onClick: () => openPanel('styles', 'root'),
      },
      Icon({ name: 'contrast' }),
      ' Abrir estilos del sitio'
    ),
  ];
}

/**
 * Panel de tipografía: fuentes de títulos/texto, tamaños y tipografías importadas.
 * @param {{state: object}} props
 * @returns {Array<Node>}
 */
function TypographyPanel({ state }) {
  const settings = state.store.settings.typography;

  const fontOptions = [
    ...FONT_OPTIONS,
    ...(settings.importedFonts || []).map((font) => ({
      label: `${font.name} (importada)`,
      value: `"${font.name}", serif`,
    })),
  ];

  /**
   * Valida, convierte y guarda una fuente importada aplicándola a los títulos.
   * @param {File|undefined} file Archivo de fuente seleccionado.
   */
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

  /**
   * Elimina una tipografía importada y restaura las fuentes por defecto que la usaban.
   * @param {{name: string}} font Tipografía a quitar.
   */
  const removeFont = (font) => {
    updateSettings('typography', {
      importedFonts: (settings.importedFonts || []).filter((item) => item.name !== font.name),
      headingFont:
        settings.headingFont === `"${font.name}", serif`
          ? defaultSettings.typography.headingFont
          : settings.headingFont,
      bodyFont:
        settings.bodyFont === `"${font.name}", serif`
          ? defaultSettings.typography.bodyFont
          : settings.bodyFont,
    });
  };

  return [
    PanelSection(
      { title: 'Tipografía' },
      Field(
        { label: 'Fuente de títulos' },
        h(
          'select',
          {
            value: settings.headingFont,
            onChange: (event) =>
              updateSettings('typography', { headingFont: event.target.value }),
          },
          fontOptions.map((font) =>
            h('option', { key: `h-${font.value}`, value: font.value }, font.label)
          )
        )
      ),
      Field(
        { label: 'Fuente del texto' },
        h(
          'select',
          {
            value: settings.bodyFont,
            onChange: (event) => updateSettings('typography', { bodyFont: event.target.value }),
          },
          fontOptions.map((font) =>
            h('option', { key: `b-${font.value}`, value: font.value }, font.label)
          )
        )
      ),
      RangeInput({
        label: 'Tamaño base',
        value: settings.baseSize,
        min: 12,
        max: 22,
        unit: ' px',
        onChange: (value) => updateSettings('typography', { baseSize: value }),
      }),
      Field(
        { label: 'Grosor de títulos' },
        h(
          'select',
          {
            value: settings.headingWeight,
            onChange: (event) =>
              updateSettings('typography', { headingWeight: Number(event.target.value) }),
          },
          h('option', { value: '300' }, 'Ligero · 300'),
          h('option', { value: '400' }, 'Normal · 400'),
          h('option', { value: '500' }, 'Medio · 500'),
          h('option', { value: '600' }, 'Semibold · 600'),
          h('option', { value: '700' }, 'Bold · 700')
        )
      ),
      RangeInput({
        label: 'Espaciado entre letras',
        value: settings.headingTracking,
        min: -0.08,
        max: 0.04,
        step: 0.005,
        unit: ' em',
        onChange: (value) => updateSettings('typography', { headingTracking: value }),
      })
    ),

    PanelSection(
      {
        title: 'Tipografías importadas',
        action: h(
          'button',
          {
            type: 'button',
            class: 'hbg-mini-button',
            onClick: () => document.getElementById('hbg-font-input')?.click(),
          },
          Icon({ name: 'plus', size: 15 }),
          ' Importar'
        ),
      },
      h('input', {
        id: 'hbg-font-input',
        type: 'file',
        accept: '.woff,.woff2,.ttf,.otf,font/woff,font/woff2,font/ttf,font/otf',
        class: 'hbg-hidden-input',
        onChange: (event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          importFont(file);
        },
      }),
      (settings.importedFonts || []).length === 0
        ? h(
            'p',
            { class: 'hbg-help' },
            'Puedes subir tus propias fuentes en formato WOFF, WOFF2, TTF u OTF.'
          )
        : h(
            'div',
            { class: 'hbg-font-list' },
            (settings.importedFonts || []).map((font) =>
              h(
                'div',
                { class: 'hbg-font-row', key: font.name },
                h('span', { class: 'hbg-font-name', style: { fontFamily: `"${font.name}", serif` } }, font.name),
                h(
                  'button',
                  {
                    type: 'button',
                    onClick: () => updateSettings('typography', { headingFont: `"${font.name}", serif` }),
                  },
                  'Títulos'
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    onClick: () => updateSettings('typography', { bodyFont: `"${font.name}", serif` }),
                  },
                  'Texto'
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'hbg-mini-icon',
                    title: 'Eliminar tipografía',
                    'aria-label': 'Eliminar tipografía',
                    onClick: () => removeFont(font),
                  },
                  Icon({ name: 'trash', size: 15 })
                )
              )
            )
          )
    ),
  ];
}

/**
 * Panel de colores: temas predefinidos y edición de cada rol de color.
 * @param {{state: object}} props
 * @returns {Array<Node>}
 */
function ColorsPanel({ state }) {
  const colors = state.store.settings.colors;
  const roles = [
    ['paper', 'Fondo principal'],
    ['surface', 'Superficie'],
    ['ink', 'Texto'],
    ['rose', 'Acento'],
    ['line', 'Líneas'],
  ];

  return [
    PanelSection(
      { title: 'Temas de color' },
      h(
        'div',
        { class: 'hbg-palette-grid' },
        COLOR_PRESETS.map((preset) =>
          h(
            'button',
            {
              type: 'button',
              key: preset.name,
              class: 'hbg-palette-card',
              onClick: () => updateSettings('colors', preset.colors),
            },
            h(
              'span',
              { class: 'hbg-palette-swatches' },
              Object.values(preset.colors)
                .slice(0, 5)
                .map((color) => h('span', { key: color, style: { background: color } }))
            ),
            h('span', null, preset.name)
          )
        )
      )
    ),

    PanelSection(
      { title: 'Paleta de colores' },
      h(
        'div',
        { class: 'hbg-color-list' },
        roles.map(([key, label]) =>
          ColorInput({
            key,
            label,
            value: colors[key],
            onChange: (value) => updateSettings('colors', { [key]: value }),
            onReset: () => updateSettings('colors', { [key]: defaultSettings.colors[key] }),
          })
        )
      ),
      h('p', { class: 'hbg-help' }, 'El icono de papelera devuelve cada color a su valor original.')
    ),
  ];
}

/**
 * Panel de fondo: imagen, color, degradado y formas decorativas.
 * @param {{state: object}} props
 * @returns {Array<Node>}
 */
function BackgroundPanel({ state }) {
  const background = state.store.settings.background;
  const modes = [
    { id: 'image', label: 'Imagen', icon: 'image' },
    { id: 'color', label: 'Color', icon: 'palette' },
    { id: 'gradient', label: 'Degradado', icon: 'contrast' },
  ];

  /**
   * Aplica un cambio parcial a la configuración de fondo.
   * @param {object} patch Campos a actualizar.
   */
  const setBackground = (patch) => updateSettings('background', patch);

  /**
   * Lee una imagen de fondo (máx. 3 MB) y la guarda como URL de datos.
   * @param {File|undefined} file Archivo seleccionado.
   */
  const uploadImage = async (file) => {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      notify('La imagen es demasiado grande (máximo 3 MB).');
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    setBackground({ type: 'image', image: dataUrl });
  };

  /**
   * Añade una nueva forma circular por defecto a la lista de formas.
   */
  const addShape = () => {
    const shapes = background.shapes || [];
    setBackground({
      shapes: [
        ...shapes,
        {
          id: `shape-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          type: 'circle',
          color: state.store.settings.colors.rose,
          size: 220,
          x: 18,
          y: 26,
          opacity: 0.12,
          rotation: 0,
        },
      ],
    });
  };

  /**
   * Actualiza parcialmente una forma por su id.
   * @param {string} id Identificador de la forma.
   * @param {object} patch Propiedades a cambiar.
   */
  const updateShape = (id, patch) => {
    setBackground({
      shapes: (background.shapes || []).map((shape) =>
        shape.id === id ? { ...shape, ...patch } : shape
      ),
    });
  };

  /**
   * Elimina una forma decorativa por su id.
   * @param {string} id Identificador de la forma.
   */
  const removeShape = (id) => {
    setBackground({ shapes: (background.shapes || []).filter((shape) => shape.id !== id) });
  };

  return [
    PanelSection(
      { title: 'Fondo' },
      h(
        'div',
        { class: 'hbg-mode-list' },
        modes.map((mode) =>
          h(
            'div',
            {
              class: `hbg-mode-row ${background.type === mode.id ? 'is-active' : ''}`.trim(),
              key: mode.id,
            },
            h(
              'button',
              { type: 'button', class: 'hbg-mode-main', onClick: () => setBackground({ type: mode.id }) },
              Icon({ name: mode.icon }),
              h('span', null, mode.label)
            ),
            h(
              'button',
              {
                type: 'button',
                class: 'hbg-mini-icon',
                'aria-label': `Eliminar fondo de ${mode.label.toLowerCase()}`,
                title: `Eliminar fondo de ${mode.label.toLowerCase()}`,
                onClick: () =>
                  setBackground({ type: 'none', image: '', color: defaultSettings.background.color }),
              },
              Icon({ name: 'trash', size: 15 })
            )
          )
        )
      )
    ),

    background.type === 'image'
      ? PanelSection(
          { title: 'Imagen de fondo' },
          Field(
            { label: 'URL de la imagen' },
            h('input', {
              type: 'url',
              value: background.image.startsWith('data:') ? '' : background.image,
              placeholder: 'https://…',
              onInput: (event) => setBackground({ image: event.target.value }),
            })
          ),
          h('input', {
            id: 'hbg-bg-input',
            type: 'file',
            accept: 'image/*',
            class: 'hbg-hidden-input',
            onChange: (event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              uploadImage(file);
            },
          }),
          h(
            'div',
            { class: 'hbg-image-picker' },
            background.image
              ? h('img', { src: background.image, alt: 'Fondo actual' })
              : h('p', { class: 'hbg-help' }, 'Aún no hay una imagen seleccionada.'),
            h(
              'div',
              { class: 'hbg-image-picker-actions' },
              h(
                'button',
                {
                  type: 'button',
                  class: 'hbg-secondary-button',
                  onClick: () => document.getElementById('hbg-bg-input')?.click(),
                },
                Icon({ name: 'upload', size: 15 }),
                ' Subir imagen'
              ),
              background.image
                ? h(
                    'button',
                    {
                      type: 'button',
                      class: 'hbg-mini-icon',
                      'aria-label': 'Eliminar imagen de fondo',
                      title: 'Eliminar imagen de fondo',
                      onClick: () => setBackground({ image: '', type: 'none' }),
                    },
                    Icon({ name: 'trash', size: 15 })
                  )
                : null
            )
          )
        )
      : null,

    background.type === 'color'
      ? PanelSection(
          { title: 'Color de fondo' },
          ColorInput({
            label: 'Color',
            value: background.color,
            onChange: (value) => setBackground({ color: value }),
            onReset: () => setBackground({ color: defaultSettings.background.color, type: 'none' }),
          })
        )
      : null,

    background.type === 'gradient'
      ? PanelSection(
          { title: 'Degradado' },
          ColorInput({
            label: 'Desde',
            value: background.gradient.from,
            onChange: (value) =>
              setBackground({ gradient: { ...background.gradient, from: value } }),
            onReset: () =>
              setBackground({
                gradient: { ...background.gradient, from: defaultSettings.background.gradient.from },
              }),
          }),
          ColorInput({
            label: 'Hasta',
            value: background.gradient.to,
            onChange: (value) => setBackground({ gradient: { ...background.gradient, to: value } }),
            onReset: () =>
              setBackground({
                gradient: { ...background.gradient, to: defaultSettings.background.gradient.to },
              }),
          }),
          RangeInput({
            label: 'Ángulo',
            value: background.gradient.angle,
            min: 0,
            max: 360,
            unit: '°',
            onChange: (value) => setBackground({ gradient: { ...background.gradient, angle: value } }),
          }),
          h('div', {
            class: 'hbg-gradient-preview',
            style: {
              background: `linear-gradient(${background.gradient.angle}deg, ${background.gradient.from}, ${background.gradient.to})`,
            },
          })
        )
      : null,

    PanelSection(
      {
        title: 'Formas',
        action: h(
          'button',
          { type: 'button', class: 'hbg-mini-button', onClick: addShape },
          Icon({ name: 'plus', size: 15 }),
          ' Añadir forma'
        ),
      },
      (background.shapes || []).length === 0
        ? h(
            'p',
            { class: 'hbg-help' },
            'Añade círculos, formas orgánicas, arcos o líneas decorativas detrás del contenido.'
          )
        : h(
            'div',
            { class: 'hbg-shape-list' },
            (background.shapes || []).map((shape) =>
              h(
                'div',
                { class: 'hbg-shape-card', key: shape.id },
                h(
                  'div',
                  { class: 'hbg-shape-head' },
                  h('span', {
                    class: 'hbg-shape-preview',
                    style: { background: shape.color, opacity: shape.opacity },
                  }),
                  h(
                    'select',
                    {
                      value: shape.type,
                      onChange: (event) => updateShape(shape.id, { type: event.target.value }),
                    },
                    SHAPE_TYPES.map((type) =>
                      h('option', { key: type.id, value: type.id }, type.label)
                    )
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      class: 'hbg-mini-icon',
                      title: 'Eliminar forma',
                      'aria-label': 'Eliminar forma',
                      onClick: () => removeShape(shape.id),
                    },
                    Icon({ name: 'trash', size: 15 })
                  )
                ),
                h(
                  'div',
                  { class: 'hbg-shape-grid' },
                  Field(
                    { label: 'Color' },
                    h('input', {
                      type: 'color',
                      value: shape.color,
                      onInput: (event) => updateShape(shape.id, { color: event.target.value }),
                    })
                  ),
                  Field(
                    { label: 'Tamaño' },
                    h('input', {
                      type: 'number',
                      min: '20',
                      max: '900',
                      value: shape.size,
                      onInput: (event) => updateShape(shape.id, { size: Number(event.target.value) }),
                    })
                  ),
                  Field(
                    { label: 'X %' },
                    h('input', {
                      type: 'number',
                      min: '0',
                      max: '100',
                      value: shape.x,
                      onInput: (event) => updateShape(shape.id, { x: Number(event.target.value) }),
                    })
                  ),
                  Field(
                    { label: 'Y %' },
                    h('input', {
                      type: 'number',
                      min: '0',
                      max: '100',
                      value: shape.y,
                      onInput: (event) => updateShape(shape.id, { y: Number(event.target.value) }),
                    })
                  ),
                  Field(
                    { label: 'Opacidad' },
                    h('input', {
                      type: 'number',
                      min: '0',
                      max: '1',
                      step: '0.05',
                      value: shape.opacity,
                      onInput: (event) =>
                        updateShape(shape.id, { opacity: Number(event.target.value) }),
                    })
                  ),
                  Field(
                    { label: 'Giro °' },
                    h('input', {
                      type: 'number',
                      min: '-180',
                      max: '180',
                      value: shape.rotation || 0,
                      onInput: (event) =>
                        updateShape(shape.id, { rotation: Number(event.target.value) }),
                    })
                  )
                )
              )
            )
          )
    ),
  ];
}

/**
 * Panel de sombras: presets y ajuste manual de la sombra personalizada.
 * @param {{state: object}} props
 * @returns {Array<Node>}
 */
function ShadowsPanel({ state }) {
  const shadow = state.store.settings.shadows;

  /**
   * Aplica un preset de sombra a la configuración global.
   * @param {object} preset Sombra predefinida seleccionada.
   */
  const applyPreset = (preset) => updateSettings('shadows', { ...preset });

  return [
    PanelSection(
      { title: 'Sombras predeterminadas' },
      h(
        'div',
        { class: 'hbg-shadow-list' },
        SHADOW_PRESETS.map((preset) =>
          h(
            'button',
            {
              type: 'button',
              key: preset.id,
              class: `hbg-shadow-row ${shadow.preset === preset.id ? 'is-active' : ''}`.trim(),
              onClick: () => applyPreset(preset),
            },
            h('span', { class: 'hbg-shadow-preview', style: { boxShadow: shadowValue(preset) } }),
            h('span', null, preset.label),
            Icon({ name: 'chevronRight', size: 15 })
          )
        )
      )
    ),

    PanelSection(
      { title: 'Sombra personalizada' },
      h(
        'div',
        { class: 'hbg-shadow-demo', style: { boxShadow: shadowValue(shadow) } },
        h('span')
      ),
      h(
        'div',
        { class: 'hbg-two-col' },
        Field(
          { label: 'Posición X' },
          h('input', {
            type: 'number',
            value: shadow.x,
            onInput: (event) => updateSettings('shadows', { x: Number(event.target.value), preset: 'custom' }),
          })
        ),
        Field(
          { label: 'Posición Y' },
          h('input', {
            type: 'number',
            value: shadow.y,
            onInput: (event) => updateSettings('shadows', { y: Number(event.target.value), preset: 'custom' }),
          })
        ),
        Field(
          { label: 'Difuminar' },
          h('input', {
            type: 'number',
            min: '0',
            value: shadow.blur,
            onInput: (event) => updateSettings('shadows', { blur: Number(event.target.value), preset: 'custom' }),
          })
        ),
        Field(
          { label: 'Ampliar' },
          h('input', {
            type: 'number',
            value: shadow.spread,
            onInput: (event) => updateSettings('shadows', { spread: Number(event.target.value), preset: 'custom' }),
          })
        )
      ),
      ColorInput({
        label: 'Color de sombra',
        value: shadow.color.startsWith('#') ? shadow.color : '#3e302a',
        onChange: (value) => updateSettings('shadows', { color: value, preset: 'custom' }),
        onReset: () =>
          updateSettings('shadows', { color: defaultSettings.shadows.color, preset: 'custom' }),
      }),
      h(
        'label',
        { class: 'hbg-checkbox' },
        h('input', {
          type: 'checkbox',
          checked: Boolean(shadow.inset),
          onChange: (event) =>
            updateSettings('shadows', { inset: event.target.checked, preset: 'custom' }),
        }),
        h('span', null, 'Sombra interior')
      ),
      h(
        'button',
        {
          type: 'button',
          class: 'hbg-text-button',
          onClick: () => updateSettings('shadows', { ...defaultSettings.shadows }),
        },
        Icon({ name: 'trash', size: 15 }),
        ' Restablecer sombra'
      )
    ),
  ];
}

/**
 * Panel de estructura: ancho del contenido, márgenes y espaciado entre bloques.
 * @param {{state: object}} props
 * @returns {Array<Node>}
 */
function StructurePanel({ state }) {
  const structure = state.store.settings.structure;

  return [
    PanelSection(
      { title: 'Dimensiones' },
      Field(
        { label: 'Ancho del contenido', hint: 'Controla el ancho máximo de las secciones y la cabecera.' },
        h(
          'div',
          { class: 'hbg-number-range' },
          h('input', {
            type: 'number',
            min: '720',
            max: '1900',
            step: '10',
            value: structure.contentWidth,
            onInput: (event) =>
              updateSettings('structure', { contentWidth: Number(event.target.value) }),
          }),
          h('span', null, 'px')
        )
      ),
      RangeInput({
        label: 'Ancho del contenido',
        value: structure.contentWidth,
        min: 720,
        max: 1900,
        step: 10,
        unit: ' px',
        onChange: (value) => updateSettings('structure', { contentWidth: value }),
      })
    ),

    PanelSection(
      { title: 'Márgenes y espaciado' },
      RangeInput({
        label: 'Márgenes laterales',
        value: structure.pagePadding,
        min: 0,
        max: 10,
        step: 0.1,
        unit: ' %',
        onChange: (value) => updateSettings('structure', { pagePadding: value }),
      }),
      RangeInput({
        label: 'Espacio entre bloques',
        value: structure.blockSpacing,
        min: 0,
        max: 80,
        step: 2,
        unit: ' px',
        onChange: (value) => updateSettings('structure', { blockSpacing: value }),
      }),
      h(
        'button',
        {
          type: 'button',
          class: 'hbg-text-button',
          onClick: () => updateSettings('structure', { ...defaultSettings.structure }),
        },
        Icon({ name: 'reset', size: 15 }),
        ' Restablecer estructura'
      )
    ),
  ];
}

/**
 * Panel de bloque rápido con buscador y lista filtrada de bloques disponibles.
 * @param {{ui: object, refresh: Function}} props
 * @returns {Array<Node>}
 */
function BlocksPanel({ ui, refresh }) {
  const filtered = blockDefinitions.filter((block) =>
    block.label.toLowerCase().includes(ui.blockSearch.toLowerCase())
  );

  return [
    PanelSection(
      { title: 'Bloques y elementos' },
      h(
        'label',
        { class: 'hbg-search-field' },
        Icon({ name: 'search', size: 16 }),
        h('input', {
          value: ui.blockSearch,
          placeholder: 'Buscar bloque…',
          onInput: (event) => {
            ui.blockSearch = event.target.value;
            refresh();
          },
        })
      ),
      h(
        'p',
        { class: 'hbg-help' },
        'Añade un bloque nuevo al final de la página o después del bloque seleccionado.'
      ),
      h(
        'div',
        { class: 'hbg-library-list' },
        filtered.map((block) =>
          h(
            'button',
            {
              type: 'button',
              key: block.id,
              class: 'hbg-library-row',
              onClick: () => addBlock(block.id),
            },
            Icon({ name: block.icon }),
            h('span', null, block.label),
            Icon({ name: 'plus', size: 15 })
          )
        )
      ),
      h(
        'button',
        { type: 'button', class: 'hbg-wide-button', onClick: () => openPanel('library', 'root') },
        Icon({ name: 'blocks' }),
        ' Abrir biblioteca completa'
      )
    ),
  ];
}

/**
 * Panel de estilos: índice de categorías y vista detallada según `panelView`.
 * @param {{state: object, ui: object, refresh: Function}} props
 * @returns {Array<Node>}
 */
function StylesPanel({ state, ui, refresh }) {
  const views = [
    { id: 'typography', label: 'Tipografía', icon: 'typography', detail: 'Fuentes, tamaños y espaciado' },
    { id: 'colors', label: 'Colores', icon: 'palette', detail: 'Paleta y temas del sitio' },
    { id: 'background', label: 'Fondo', icon: 'shapes', detail: 'Imagen, color, degradado y formas' },
    { id: 'shadows', label: 'Sombras', icon: 'shadow', detail: 'Profundidad y contornos' },
    { id: 'structure', label: 'Estructura', icon: 'structure', detail: 'Ancho, márgenes y espaciado' },
    { id: 'blocks', label: 'Bloques y elementos', icon: 'blocks', detail: 'Añadir y organizar bloques' },
  ];

  if (state.panelView === 'typography') return TypographyPanel({ state });
  if (state.panelView === 'colors') return ColorsPanel({ state });
  if (state.panelView === 'background') return BackgroundPanel({ state });
  if (state.panelView === 'shadows') return ShadowsPanel({ state });
  if (state.panelView === 'structure') return StructurePanel({ state });
  if (state.panelView === 'blocks') return BlocksPanel({ ui, refresh });

  return [
    h(
      'div',
      { class: 'hbg-style-hero' },
      h('div', { class: 'hbg-style-hero-letter' }, 'Aa'),
      h(
        'div',
        null,
        h('p', { class: 'eyebrow' }, 'Estilo global'),
        h('h3', null, 'La identidad visual de tu sitio')
      )
    ),
    h(
      'div',
      { class: 'hbg-style-list' },
      views.map((view) =>
        h(
          'button',
          {
            type: 'button',
            key: view.id,
            class: 'hbg-style-row',
            onClick: () => setPanelView(view.id),
          },
          Icon({ name: view.icon }),
          h('span', null, h('strong', null, view.label), h('small', null, view.detail)),
          Icon({ name: 'chevronRight', size: 16 })
        )
      )
    ),
    h(
      'div',
      { class: 'hbg-current-style' },
      h('p', { class: 'eyebrow' }, 'Paleta actual'),
      h(
        'div',
        { class: 'hbg-current-swatches' },
        Object.values(state.store.settings.colors).map((color) =>
          h('span', { key: color, style: { background: color } })
        )
      )
    ),
  ];
}

/**
 * Panel del bloque seleccionado: contenido, imágenes, HTML personalizado,
 * estilos y acciones (mover, duplicar, ocultar, eliminar).
 * @param {{state: object, ui: object, refresh: Function, page: object|null}} props
 * @returns {Array<Node>|HTMLElement}
 */
function BlockPanel({ state, ui, refresh, page }) {
  const selectedId = state.selectedId;
  const selectedTemplate = selectedId === 'header' || selectedId === 'footer' ? selectedId : null;
  const node = getBlockElement(selectedId);
  const label = node ? getBlockLabel(node) : 'Bloque';
  const isCustom = node?.dataset.hbgCustom === 'true';
  const hidden = Boolean(page?.hidden?.includes(selectedId));
  const customBlock = page?.customBlocks?.find((block) => block.id === selectedId);
  const styles = selectedTemplate
    ? state.store[selectedTemplate]?.styles
    : page?.blockStyles?.[selectedId] || {};
  const images = node ? Array.from(node.querySelectorAll('img')) : [];

  if (customBlock && ui.htmlDraftId !== customBlock.id) {
    ui.htmlDraft = customBlock.html || '';
    ui.htmlDraftId = customBlock.id;
  }

  if (!selectedId || !node) {
    return h(
      'div',
      { class: 'hbg-empty-panel' },
      h('span', { class: 'hbg-empty-icon' }, Icon({ name: 'blocks', size: 28 })),
      h('h3', null, 'Ningún bloque seleccionado'),
      h(
        'p',
        null,
        'Haz clic sobre cualquier sección de la página para editarla, moverla o cambiar su estilo.'
      ),
      h(
        'button',
        { type: 'button', class: 'hbg-wide-button', onClick: () => openPanel('library') },
        Icon({ name: 'plus' }),
        ' Añadir un bloque'
      )
    );
  }

  /**
   * Lee una imagen (máx. 3 MB) y la asigna al bloque en la posición indicada.
   * @param {File|undefined} file Archivo seleccionado.
   * @param {number} index Índice de la imagen dentro del bloque.
   */
  const uploadImage = async (file, index) => {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      notify('La imagen es demasiado grande (máximo 3 MB).');
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    updateBlockImage(selectedId, index, dataUrl);
  };

  return [
    h(
      'div',
      { class: 'hbg-block-summary' },
      h(
        'span',
        { class: 'hbg-block-icon' },
        Icon({ name: selectedTemplate ? 'columns' : isCustom ? 'blocks' : 'structure' })
      ),
      h(
        'div',
        null,
        h(
          'p',
          { class: 'eyebrow' },
          selectedTemplate ? 'Parte de la plantilla' : isCustom ? 'Bloque personalizado' : 'Bloque de la página'
        ),
        h('h3', null, label)
      )
    ),

    !selectedTemplate
      ? h(
          'div',
          { class: 'hbg-block-actions' },
          h(
            'button',
            { type: 'button', title: 'Mover arriba', 'aria-label': 'Mover arriba', onClick: () => moveBlockBy(selectedId, -1) },
            Icon({ name: 'arrowUp' })
          ),
          h(
            'button',
            { type: 'button', title: 'Mover abajo', 'aria-label': 'Mover abajo', onClick: () => moveBlockBy(selectedId, 1) },
            Icon({ name: 'arrowDown' })
          ),
          h(
            'button',
            { type: 'button', title: 'Duplicar', 'aria-label': 'Duplicar', onClick: () => duplicateBlock(selectedId) },
            Icon({ name: 'duplicate' })
          ),
          h(
            'button',
            {
              type: 'button',
              title: hidden ? 'Mostrar bloque' : 'Ocultar bloque',
              'aria-label': hidden ? 'Mostrar bloque' : 'Ocultar bloque',
              onClick: () => toggleHidden(selectedId),
            },
            Icon({ name: hidden ? 'eyeOff' : 'eye' })
          ),
          h(
            'button',
            { type: 'button', title: 'Añadir bloque después', 'aria-label': 'Añadir bloque después', onClick: () => openPanel('library') },
            Icon({ name: 'plus' })
          ),
          h(
            'button',
            { type: 'button', class: 'is-danger', title: 'Eliminar bloque', 'aria-label': 'Eliminar bloque', onClick: () => deleteBlock(selectedId) },
            Icon({ name: 'trash' })
          )
        )
      : null,

    selectedTemplate
      ? PanelSection(
          { title: `Estilo del ${selectedTemplate}` },
          ColorInput({
            label: 'Fondo',
            value: styles.backgroundColor || state.store.settings.colors.paper,
            onChange: (value) => updateBlockStyle(selectedId, { backgroundColor: value }),
            onReset: () => updateBlockStyle(selectedId, { backgroundColor: '' }),
          }),
          ColorInput({
            label: 'Texto',
            value: styles.color || state.store.settings.colors.ink,
            onChange: (value) => updateBlockStyle(selectedId, { color: value }),
            onReset: () => updateBlockStyle(selectedId, { color: '' }),
          }),
          Field(
            { label: 'Espaciado superior' },
            h('input', {
              type: 'text',
              value: styles.paddingTop || '',
              placeholder: 'Ej. 2rem',
              onInput: (event) => updateBlockStyle(selectedId, { paddingTop: event.target.value }),
            })
          ),
          Field(
            { label: 'Espaciado inferior' },
            h('input', {
              type: 'text',
              value: styles.paddingBottom || '',
              placeholder: 'Ej. 2rem',
              onInput: (event) => updateBlockStyle(selectedId, { paddingBottom: event.target.value }),
            })
          ),
          h(
            'button',
            { type: 'button', class: 'hbg-text-button', onClick: () => clearBlockStyle(selectedId) },
            Icon({ name: 'trash', size: 15 }),
            ' Quitar estilos'
          )
        )
      : [
          PanelSection(
            { title: 'Contenido' },
            h(
              'p',
              { class: 'hbg-help' },
              'Haz clic directamente sobre títulos, párrafos, botones o enlaces de la página para escribir. Pulsa Esc para terminar.'
            ),
            images.length > 0
              ? h(
                  'div',
                  { class: 'hbg-block-images' },
                  images.map((image, index) =>
                    h(
                      'div',
                      { class: 'hbg-block-image', key: `${image.src}-${index}` },
                      h('img', { src: image.getAttribute('src'), alt: '' }),
                      h(
                        'div',
                        null,
                        Field(
                          { label: `Imagen ${index + 1}` },
                          h('input', {
                            type: 'url',
                            value: image.getAttribute('src')?.startsWith('data:')
                              ? ''
                              : image.getAttribute('src') || '',
                            placeholder: 'URL de la imagen',
                            onInput: (event) =>
                              updateBlockImage(selectedId, index, event.target.value),
                          })
                        ),
                        h(
                          'button',
                          {
                            type: 'button',
                            class: 'hbg-secondary-button',
                            onClick: () => {
                              ui.imageIndex = index;
                              document.getElementById('hbg-block-image-input')?.click();
                            },
                          },
                          Icon({ name: 'upload', size: 15 }),
                          ' Sustituir imagen'
                        )
                      )
                    )
                  ),
                  h('input', {
                    id: 'hbg-block-image-input',
                    type: 'file',
                    accept: 'image/*',
                    class: 'hbg-hidden-input',
                    onChange: (event) => {
                      const file = event.target.files?.[0];
                      event.target.value = '';
                      uploadImage(file, ui.imageIndex || 0);
                    },
                  })
                )
              : null,
            isCustom
              ? h(
                  'div',
                  { class: 'hbg-html-editor' },
                  Field(
                    { label: 'HTML del bloque', hint: 'Aplica el código para actualizar el bloque.' },
                    h('textarea', {
                      value: ui.htmlDraft,
                      spellCheck: 'false',
                      rows: '7',
                      onInput: (event) => {
                        ui.htmlDraft = event.target.value;
                        refresh();
                      },
                    })
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      class: 'hbg-secondary-button',
                      onClick: () => {
                        updateCustomBlockHtml(selectedId, ui.htmlDraft);
                        notify('HTML del bloque actualizado');
                      },
                    },
                    Icon({ name: 'check', size: 15 }),
                    ' Aplicar HTML'
                  )
                )
              : null
          ),

          PanelSection(
            { title: 'Estilo del bloque' },
            ColorInput({
              label: 'Fondo',
              value: styles.backgroundColor || '#ffffff',
              onChange: (value) => updateBlockStyle(selectedId, { backgroundColor: value }),
              onReset: () => updateBlockStyle(selectedId, { backgroundColor: '' }),
            }),
            ColorInput({
              label: 'Texto',
              value: styles.color || state.store.settings.colors.ink,
              onChange: (value) => updateBlockStyle(selectedId, { color: value }),
              onReset: () => updateBlockStyle(selectedId, { color: '' }),
            }),
            Field(
              { label: 'Padding' },
              h('input', {
                type: 'text',
                value: styles.padding || '',
                placeholder: 'Ej. 2rem 0',
                onInput: (event) => updateBlockStyle(selectedId, { padding: event.target.value }),
              })
            ),
            Field(
              { label: 'Ancho máximo' },
              h('input', {
                type: 'text',
                value: styles.maxWidth || '',
                placeholder: 'Ej. 900px',
                onInput: (event) => updateBlockStyle(selectedId, { maxWidth: event.target.value }),
              })
            ),
            Field(
              { label: 'Radio de borde' },
              h('input', {
                type: 'text',
                value: styles.borderRadius || '',
                placeholder: 'Ej. 14px',
                onInput: (event) => updateBlockStyle(selectedId, { borderRadius: event.target.value }),
              })
            ),
            Field(
              { label: 'Alineación' },
              h(
                'select',
                {
                  value: styles.textAlign || '',
                  onChange: (event) => updateBlockStyle(selectedId, { textAlign: event.target.value }),
                },
                h('option', { value: '' }, 'Predeterminada'),
                h('option', { value: 'left' }, 'Izquierda'),
                h('option', { value: 'center' }, 'Centro'),
                h('option', { value: 'right' }, 'Derecha')
              )
            ),
            Field(
              { label: 'Sombra' },
              h(
                'select',
                {
                  value: styles.boxShadow ? 'custom' : '',
                  onChange: (event) => {
                    if (!event.target.value) updateBlockStyle(selectedId, { boxShadow: '' });
                    else updateBlockStyle(selectedId, { boxShadow: event.target.value });
                  },
                },
                h('option', { value: '' }, 'Sin sombra'),
                SHADOW_PRESETS.map((preset) =>
                  h('option', { key: preset.id, value: shadowValue(preset) }, preset.label)
                )
              )
            ),
            h(
              'button',
              { type: 'button', class: 'hbg-text-button', onClick: () => clearBlockStyle(selectedId) },
              Icon({ name: 'trash', size: 15 }),
              ' Quitar estilos del bloque'
            )
          ),

          PanelSection(
            { title: 'Acciones' },
            h(
              'button',
              { type: 'button', class: 'hbg-select-row', onClick: () => openPanel('library') },
              Icon({ name: 'plus' }),
              h('span', null, 'Añadir un bloque después'),
              Icon({ name: 'chevronRight', size: 16 })
            ),
            h(
              'button',
              { type: 'button', class: 'hbg-select-row', onClick: () => toggleHidden(selectedId) },
              Icon({ name: hidden ? 'eye' : 'eyeOff' }),
              h('span', null, hidden ? 'Mostrar este bloque' : 'Ocultar este bloque'),
              Icon({ name: 'chevronRight', size: 16 })
            ),
            h(
              'button',
              { type: 'button', class: 'hbg-select-row is-danger', onClick: () => deleteBlock(selectedId) },
              Icon({ name: 'trash' }),
              h('span', null, 'Eliminar este bloque'),
              Icon({ name: 'chevronRight', size: 16 })
            )
          ),
        ],
  ];
}

/**
 * Panel de biblioteca completa con buscador y cuadrícula de bloques.
 * @param {{ui: object, refresh: Function}} props
 * @returns {Array<Node>}
 */
function LibraryPanel({ ui, refresh }) {
  const filtered = blockDefinitions.filter((block) =>
    block.label.toLowerCase().includes(ui.librarySearch.toLowerCase())
  );

  return [
    PanelSection(
      { title: 'Biblioteca de bloques' },
      h(
        'label',
        { class: 'hbg-search-field' },
        Icon({ name: 'search', size: 16 }),
        h('input', {
          value: ui.librarySearch,
          placeholder: 'Buscar bloque…',
          autoFocus: true,
          onInput: (event) => {
            ui.librarySearch = event.target.value;
            refresh();
          },
        })
      ),
      h(
        'p',
        { class: 'hbg-help' },
        'Elige un bloque para insertarlo después de la sección seleccionada. Después podrás moverlo y editarlo.'
      )
    ),
    h(
      'div',
      { class: 'hbg-library-grid' },
      filtered.map((block) =>
        h(
          'button',
          {
            type: 'button',
            key: block.id,
            class: 'hbg-library-card',
            onClick: () => addBlock(block.id),
          },
          h('span', { class: 'hbg-library-card-icon' }, Icon({ name: block.icon, size: 22 })),
          h('span', null, block.label)
        )
      )
    ),
  ];
}

const PANEL_TITLES = {
  templates: 'Plantilla',
  styles: 'Estilos',
  block: 'Bloque',
  library: 'Añadir bloque',
};

/**
 * Renderiza el panel lateral activo (plantilla, estilos, bloque o biblioteca)
 * con su cabecera, pestañas y cuerpo.
 * @param {object} state Estado actual del editor.
 * @param {object} ui Estado de interfaz compartido.
 * @param {Function} refresh Fuerza el repintado de la UI.
 * @returns {HTMLElement|null}
 */
export function renderSidebar(state, ui, refresh) {
  if (!state.enabled || state.preview || !state.panel) return null;

  const page = state.store.pages[getRoute().pathname] || null;
  const selectedId = state.selectedId;
  const canGoBack = state.panel === 'styles' && state.panelView !== 'root';
  const showTabs = state.panel === 'templates' || state.panel === 'block';

  if (state.panel === 'templates' || state.panel === 'block') {
    ui.sidebarTab = state.panel;
  }

  const panelIcon =
    state.panel === 'styles'
      ? 'contrast'
      : state.panel === 'library'
        ? 'plus'
        : state.panel === 'block'
          ? 'blocks'
          : 'panel';

  let body;
  if (state.panel === 'templates') body = TemplatesPanel({ state });
  else if (state.panel === 'styles') body = StylesPanel({ state, ui, refresh });
  else if (state.panel === 'block') body = BlockPanel({ state, ui, refresh, page });
  else body = LibraryPanel({ ui, refresh });

  return h(
    'aside',
    { class: 'hbg-sidebar', 'data-hbg-ui': '', 'aria-label': PANEL_TITLES[state.panel] },
    h(
      'header',
      { class: 'hbg-sidebar-head' },
      h(
        'div',
        { class: 'hbg-sidebar-title' },
        canGoBack
          ? h(
              'button',
              { type: 'button', class: 'hbg-icon-button', 'aria-label': 'Volver', onClick: () => setPanelView('root') },
              Icon({ name: 'chevronLeft' })
            )
          : Icon({ name: panelIcon }),
        h(
          'div',
          null,
          h('h2', null, PANEL_TITLES[state.panel]),
          state.panel === 'styles' && state.panelView !== 'root'
            ? h('small', null, state.panelView)
            : null
        )
      ),
      h(
        'button',
        { type: 'button', class: 'hbg-icon-button', 'aria-label': 'Cerrar panel', onClick: closePanel },
        Icon({ name: 'close' })
      )
    ),
    showTabs
      ? h(
          'div',
          { class: 'hbg-sidebar-tabs' },
          h(
            'button',
            {
              type: 'button',
              class: ui.sidebarTab === 'templates' ? 'is-active' : '',
              onClick: () => {
                ui.sidebarTab = 'templates';
                openPanel('templates');
              },
            },
            'Plantilla'
          ),
          h(
            'button',
            {
              type: 'button',
              class: ui.sidebarTab === 'block' ? 'is-active' : '',
              disabled: !selectedId,
              onClick: () => {
                ui.sidebarTab = 'block';
                openPanel('block');
              },
            },
            'Bloque'
          )
        )
      : null,
    h('div', { class: 'hbg-sidebar-body' }, body)
  );
}

export { getEditorState };
