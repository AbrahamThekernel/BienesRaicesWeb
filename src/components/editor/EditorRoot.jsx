import { useEffect, useRef, useState } from 'react';
import { useEditor } from '../../context/EditorContext';
import { getBlockElement, getEditableTarget } from '../../editor/dom';
import BlockToolbar from './BlockToolbar';
import EditorSidebar from './EditorSidebar';
import EditorToolbar from './EditorToolbar';
import Icon from './Icon';
import PreviewOverlay from './PreviewOverlay';

export default function EditorRoot() {
  const {
    enabled,
    preview,
    selectedId,
    setSelectedId,
    moveBlock,
    markDirty,
    toast,
  } = useEditor();
  const [showHint, setShowHint] = useState(true);
  const editingElement = useRef(null);
  const draggedBlock = useRef(null);

  useEffect(() => {
    document.body.dataset.hbgSelected = selectedId || '';
    document.querySelectorAll('.hbg-selected').forEach((node) => node.classList.remove('hbg-selected'));
    const node = getBlockElement(selectedId);
    if (node) node.classList.add('hbg-selected');
  }, [selectedId, enabled]);

  useEffect(() => {
    if (!enabled || preview) return undefined;

    const clearDropMarkers = () => {
      document.querySelectorAll('.hbg-drop-before, .hbg-drop-after').forEach((node) => {
        node.classList.remove('hbg-drop-before', 'hbg-drop-after');
      });
    };

    const onClick = (event) => {
      if (!(event.target instanceof Element)) return;
      if (event.target.closest('[data-hbg-ui]')) return;
      const block = event.target.closest('[data-editor-block-id]');
      if (!block) {
        setSelectedId(null);
        return;
      }

      const interactive = event.target.closest('a, button, input, select, textarea, label, summary, [role="button"]');
      if (interactive) event.preventDefault();
      setSelectedId(block.dataset.editorBlockId);

      if (event.target.closest('input, select, textarea, iframe, video, audio')) return;
      if (event.target.closest('[data-hbg-no-edit]')) return;

      const editable = getEditableTarget(event.target);
      if (!editable) return;

      if (editingElement.current && editingElement.current !== editable) {
        editingElement.current.removeAttribute('contenteditable');
        editingElement.current.removeAttribute('spellcheck');
        editingElement.current.removeAttribute('data-hbg-text-editing');
        editingElement.current.classList.remove('hbg-text-editing');
      }
      editable.setAttribute('contenteditable', 'true');
      editable.setAttribute('spellcheck', 'true');
      editable.setAttribute('data-hbg-text-editing', 'true');
      editable.classList.add('hbg-text-editing');
      editingElement.current = editable;
      editable.focus({ preventScroll: true });
    };

    const onInput = (event) => {
      if (event.target instanceof Element && event.target.isContentEditable) markDirty();
    };

    const onFocusOut = (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement) || !target.isContentEditable) return;
      target.removeAttribute('contenteditable');
      target.removeAttribute('spellcheck');
      target.removeAttribute('data-hbg-text-editing');
      target.classList.remove('hbg-text-editing');
      if (editingElement.current === target) editingElement.current = null;
    };

    const onPaste = (event) => {
      if (!(event.target instanceof Element) || !event.target.isContentEditable) return;
      event.preventDefault();
      const text = event.clipboardData?.getData('text/plain') || '';
      document.execCommand('insertText', false, text);
      markDirty();
    };

    const onDragStart = (event) => {
      if (event.target instanceof Element && event.target.closest('[data-hbg-ui]')) {
        if (event.target.closest('.hbg-block-drag')) return;
        event.preventDefault();
        return;
      }
      event.preventDefault();
    };

    const onDragOver = (event) => {
      if (!event.dataTransfer?.types) return;
      const types = Array.from(event.dataTransfer.types);
      if (!types.includes('application/x-hbg-block') && !types.includes('text/plain')) return;
      if (!(event.target instanceof Element)) return;
      const block = event.target.closest('[data-editor-block-id]');
      const main = document.querySelector('main');
      if (!block || block.parentElement !== main) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      clearDropMarkers();
      const rect = block.getBoundingClientRect();
      block.classList.add(event.clientY < rect.top + rect.height / 2 ? 'hbg-drop-before' : 'hbg-drop-after');
      draggedBlock.current = block;
    };

    const onDrop = (event) => {
      event.preventDefault();
      const source = event.dataTransfer?.getData('application/x-hbg-block') || event.dataTransfer?.getData('text/plain');
      const target = draggedBlock.current;
      if (!source || !target || !event.dataTransfer) {
        clearDropMarkers();
        draggedBlock.current = null;
        return;
      }
      const rect = target.getBoundingClientRect();
      const placement = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
      moveBlock(source, target.dataset.editorBlockId, placement);
      clearDropMarkers();
      draggedBlock.current = null;
      document.body.classList.remove('hbg-dragging-block');
    };

    const onDragEnd = () => {
      clearDropMarkers();
      draggedBlock.current = null;
      document.body.classList.remove('hbg-dragging-block');
    };

    document.addEventListener('click', onClick, true);
    document.addEventListener('input', onInput, true);
    document.addEventListener('focusout', onFocusOut, true);
    document.addEventListener('paste', onPaste, true);
    document.addEventListener('dragstart', onDragStart, true);
    document.addEventListener('dragover', onDragOver, true);
    document.addEventListener('drop', onDrop, true);
    document.addEventListener('dragend', onDragEnd, true);

    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('input', onInput, true);
      document.removeEventListener('focusout', onFocusOut, true);
      document.removeEventListener('paste', onPaste, true);
      document.removeEventListener('dragstart', onDragStart, true);
      document.removeEventListener('dragover', onDragOver, true);
      document.removeEventListener('drop', onDrop, true);
      document.removeEventListener('dragend', onDragEnd, true);
      document.body.classList.remove('hbg-dragging-block');
    };
  }, [enabled, markDirty, moveBlock, preview, setSelectedId]);

  useEffect(() => {
    if (!enabled) setShowHint(true);
  }, [enabled]);

  if (!enabled && !preview) return null;

  return (
    <>
      <EditorToolbar />
      <EditorSidebar />
      <BlockToolbar />
      <PreviewOverlay />

      {enabled && !preview && showHint && (
        <div className="hbg-editor-hint" data-hbg-ui>
          <Icon name="code" size={18} />
          <p>
            <strong>Modo edición</strong>
            Haz clic en un texto para escribir, elige un bloque para moverlo y usa los paneles de la derecha para cambiar el estilo.
          </p>
          <button type="button" className="hbg-mini-icon" aria-label="Cerrar ayuda" onClick={() => setShowHint(false)}>
            <Icon name="close" size={15} />
          </button>
        </div>
      )}

      {toast && (
        <div className="hbg-toast" data-hbg-ui role="status">
          <Icon name="check" size={16} /> {toast}
        </div>
      )}
    </>
  );
}
