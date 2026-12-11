import { useEffect, useState } from 'react';
import { useEditor } from '../../context/EditorContext';
import Icon from './Icon';
import { getBlockElement } from '../../editor/dom';

function Action({ label, icon, onClick, danger = false, draggable = false }) {
  return (
    <button
      type="button"
      className={`hbg-block-action ${danger ? 'is-danger' : ''}`.trim()}
      title={label}
      aria-label={label}
      draggable={draggable || undefined}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      <Icon name={icon} size={17} />
    </button>
  );
}

export default function BlockToolbar() {
  const {
    enabled,
    preview,
    selectedId,
    setSelectedId,
    moveBlockBy,
    duplicateBlock,
    toggleHidden,
    deleteBlock,
    openPanel,
    page,
    notify,
  } = useEditor();
  const [position, setPosition] = useState(null);
  const [label, setLabel] = useState('Bloque');
  const [isCustom, setIsCustom] = useState(false);
  const [isTemplate, setIsTemplate] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!enabled || preview || !selectedId) {
      setPosition(null);
      return undefined;
    }
    let frame = 0;
    const update = () => {
      const node = getBlockElement(selectedId);
      if (!node) {
        setPosition(null);
        return;
      }
      const rect = node.getBoundingClientRect();
      const width = 318;
      const left = Math.max(8, Math.min(rect.left + 8, window.innerWidth - width - 8));
      const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom || 0;
      const minTop = Math.max(146, headerBottom + 10);
      const desiredTop = rect.top > minTop + 45 ? rect.top - 45 : minTop;
      const top = Math.max(8, Math.min(desiredTop, window.innerHeight - 60));
      setPosition({ top, left });
      setLabel(node.dataset.editorBlockLabel || 'Bloque');
      setIsCustom(node.dataset.hbgCustom === 'true');
      setIsTemplate(Boolean(node.dataset.hbgTemplate));
      setHidden(page?.hidden?.includes(selectedId) || false);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener('scroll', schedule, true);
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
    };
  }, [enabled, page?.hidden, preview, selectedId]);

  if (!enabled || preview || !selectedId || !position) return null;

  return (
    <div
      className="hbg-block-toolbar"
      style={{ top: position.top, left: position.left }}
      data-hbg-ui
      role="toolbar"
      aria-label={`Herramientas del bloque ${label}`}
    >
      {!isTemplate && (
        <button
          type="button"
          className="hbg-block-drag"
          title="Arrastrar para mover el bloque"
          aria-label="Arrastrar para mover el bloque"
          draggable="true"
          onDragStart={(event) => {
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('application/x-hbg-block', selectedId);
            event.dataTransfer.setData('text/plain', selectedId);
            document.body.classList.add('hbg-dragging-block');
          }}
          onDragEnd={() => {
            document.body.classList.remove('hbg-dragging-block');
            document.querySelectorAll('.hbg-drop-before, .hbg-drop-after').forEach((node) => {
              node.classList.remove('hbg-drop-before', 'hbg-drop-after');
            });
          }}
        >
          <Icon name="drag" size={17} />
        </button>
      )}
      <span className="hbg-block-label">{isTemplate ? label : isCustom ? 'Personalizado' : label}</span>
      {!isTemplate && (
        <>
          <Action label="Mover arriba" icon="arrowUp" onClick={() => moveBlockBy(selectedId, -1)} />
          <Action label="Mover abajo" icon="arrowDown" onClick={() => moveBlockBy(selectedId, 1)} />
          <Action label="Duplicar bloque" icon="duplicate" onClick={() => duplicateBlock(selectedId)} />
          <Action label={hidden ? 'Mostrar bloque' : 'Ocultar bloque'} icon={hidden ? 'eyeOff' : 'eye'} onClick={() => toggleHidden(selectedId)} />
        </>
      )}
      <Action label="Estilo del bloque" icon="settings" onClick={() => openPanel('block')} />
      {!isTemplate && <Action label="Eliminar bloque" icon="trash" danger onClick={() => deleteBlock(selectedId)} />}
      <button
        type="button"
        className="hbg-block-close"
        title="Cerrar herramientas"
        aria-label="Cerrar herramientas"
        onClick={() => {
          setSelectedId(null);
          notify('');
        }}
      >
        <Icon name="close" size={15} />
      </button>
    </div>
  );
}
