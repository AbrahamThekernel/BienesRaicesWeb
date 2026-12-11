import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocation } from 'react-router-dom';
import { useLang } from './LanguageContext';
import {
  applyEditorSettings,
  applyPageToDom,
  capturePageFromDom,
  cleanBlockHtml,
  getBlockElement,
  getBlockLabel,
  readBlockOrder,
  sanitizeBlockHtml,
} from '../editor/dom';
import { createPageState, createTemplateState } from '../editor/defaults';
import { getBlockDefinition } from '../editor/blocks';
import { clearStore, downloadStore, loadStore, normalizeStore, persistStore } from '../editor/storage';

const EditorContext = createContext(null);

function withPage(store, pathname) {
  if (!store.pages[pathname]) {
    store.pages[pathname] = createPageState();
  }
  return store.pages[pathname];
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function EditorProvider({ children }) {
  const { pathname } = useLocation();
  const { lang } = useLang();
  const [store, setStore] = useState(() => loadStore());
  const storeRef = useRef(store);
  const [enabled, setEnabled] = useState(false);
  const [preview, setPreview] = useState(false);
  const [panel, setPanel] = useState(null);
  const [panelView, setPanelView] = useState('root');
  const [selectedId, setSelectedId] = useState(null);
  const [zoom, setZoom] = useState(100);
  const [dirty, setDirty] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [toast, setToast] = useState('');
  const history = useRef({ past: [], future: [] });
  const toastTimer = useRef(null);

  const page = useMemo(() => store.pages[pathname] || null, [store.pages, pathname]);
  const selectedTemplate = selectedId === 'header' || selectedId === 'footer' ? selectedId : null;

  const notify = useCallback((message) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2600);
  }, []);

  useEffect(() => {
    storeRef.current = store;
  }, [store]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => applyEditorSettings(store.settings));
    return () => window.cancelAnimationFrame(frame);
  }, [store.settings]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      applyPageToDom(store, pathname, lang);
      setSelectedId((current) => (getBlockElement(current) ? current : null));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [store, pathname, lang]);

  useEffect(() => {
    document.body.classList.toggle('hbg-editing', enabled);
    document.body.classList.toggle('hbg-previewing', preview);
    document.body.classList.toggle('hbg-sidebar-open', Boolean(panel) && enabled && !preview);
    document.body.style.setProperty('--hbg-zoom', String(zoom / 100));
    if (!enabled) {
      setPreview(false);
      setPanel(null);
      setSelectedId(null);
    }
  }, [enabled, panel, preview, zoom]);

  useEffect(() => {
    if (!enabled) return undefined;
    const onBeforeUnload = (event) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty, enabled]);

  const commit = useCallback((next, { record = true } = {}) => {
    if (record) {
      history.current.past.push(storeRef.current);
      if (history.current.past.length > 60) history.current.past.shift();
      history.current.future = [];
    }
    storeRef.current = next;
    setStore(next);
    setDirty(true);
  }, []);

  const save = useCallback(
    ({ silent = false } = {}) => {
      const captured = enabled
        ? capturePageFromDom(storeRef.current, pathname, lang)
        : storeRef.current;
      const result = persistStore(captured);
      storeRef.current = captured;
      setStore(captured);
      setDirty(false);
      if (result.ok) {
        setSavedAt(Date.now());
        if (!silent) notify('Cambios guardados');
      } else {
        notify('No se pudo guardar. Revisa el espacio del navegador.');
      }
      return result.ok;
    },
    [enabled, lang, notify, pathname]
  );

  const undo = useCallback(() => {
    if (document.activeElement?.isContentEditable) {
      document.execCommand('undo');
      return;
    }
    const previous = history.current.past.pop();
    if (!previous) return;
    history.current.future.push(storeRef.current);
    storeRef.current = previous;
    setStore(previous);
    setDirty(true);
  }, []);

  const redo = useCallback(() => {
    if (document.activeElement?.isContentEditable) {
      document.execCommand('redo');
      return;
    }
    const next = history.current.future.pop();
    if (!next) return;
    history.current.past.push(storeRef.current);
    storeRef.current = next;
    setStore(next);
    setDirty(true);
  }, []);

  const toggleEditor = useCallback(() => {
    if (enabled) {
      save({ silent: true });
      setEnabled(false);
    } else {
      setEnabled(true);
      setSelectedId(null);
    }
  }, [enabled, save]);

  const openPanel = useCallback((name, view = 'root') => {
    setPanel(name);
    setPanelView(view);
  }, []);

  const togglePanel = useCallback((name, view = 'root') => {
    setPanel((current) => (current === name ? null : name));
    setPanelView(view);
  }, []);

  const closePanel = useCallback(() => setPanel(null), []);

  const updateSettings = useCallback(
    (section, patch) => {
      const next = structuredClone(storeRef.current);
      next.settings[section] = { ...next.settings[section], ...patch };
      commit(next);
    },
    [commit]
  );

  const updatePage = useCallback(
    (updater) => {
      const next = structuredClone(storeRef.current);
      const target = withPage(next, pathname);
      updater(target, next);
      commit(next);
    },
    [commit, pathname]
  );

  const updateTemplate = useCallback(
    (name, updater) => {
      const next = structuredClone(storeRef.current);
      if (!next[name]) next[name] = createTemplateState();
      updater(next[name], next);
      commit(next);
    },
    [commit]
  );

  const updateBlockStyle = useCallback(
    (id, patch) => {
      if (id === 'header' || id === 'footer') {
        updateTemplate(id, (template) => {
          template.styles = { ...template.styles, ...patch };
        });
        return;
      }
      updatePage((target) => {
        target.blockStyles = {
          ...target.blockStyles,
          [id]: { ...(target.blockStyles?.[id] || {}), ...patch },
        };
      });
    },
    [updatePage, updateTemplate]
  );

  const updateBlockImage = useCallback(
    (id, index, src) => {
      if (!id || id === 'header' || id === 'footer') return;
      updatePage((target) => {
        target.media = { ...(target.media || {}), [id]: { ...(target.media?.[id] || {}), [index]: src } };
      });
    },
    [updatePage]
  );

  const updateCustomBlockHtml = useCallback(
    (id, html) => {
      if (!id) return;
      updatePage((target) => {
        target.customBlocks = (target.customBlocks || []).map((block) =>
          block.id === id ? { ...block, html: sanitizeBlockHtml(html) } : block
        );
      });
    },
    [updatePage]
  );

  const clearBlockStyle = useCallback(
    (id) => {
      if (id === 'header' || id === 'footer') {
        updateTemplate(id, (template) => {
          template.styles = {};
        });
        return;
      }
      updatePage((target) => {
        if (target.blockStyles) delete target.blockStyles[id];
      });
    },
    [updatePage, updateTemplate]
  );

  const moveBlock = useCallback(
    (sourceId, targetId, placement = 'after') => {
      if (!sourceId || !targetId || sourceId === targetId) return;
      updatePage((target) => {
        const current = target.order?.length ? [...target.order] : readBlockOrder();
        if (!current.includes(sourceId)) current.push(sourceId);
        if (!current.includes(targetId)) current.push(targetId);
        const filtered = current.filter((id) => id !== sourceId);
        const targetIndex = filtered.indexOf(targetId);
        if (targetIndex === -1) return;
        filtered.splice(placement === 'before' ? targetIndex : targetIndex + 1, 0, sourceId);
        target.order = filtered;
      });
    },
    [updatePage]
  );

  const moveBlockBy = useCallback(
    (id, delta) => {
      updatePage((target) => {
        const order = target.order?.length ? [...target.order] : readBlockOrder();
        const index = order.indexOf(id);
        const nextIndex = index + delta;
        if (index === -1 || nextIndex < 0 || nextIndex >= order.length) return;
        [order[index], order[nextIndex]] = [order[nextIndex], order[index]];
        target.order = order;
      });
    },
    [updatePage]
  );

  const toggleHidden = useCallback(
    (id) => {
      if (id === 'header' || id === 'footer') return;
      updatePage((target) => {
        const hidden = new Set(target.hidden || []);
        if (hidden.has(id)) hidden.delete(id);
        else hidden.add(id);
        target.hidden = [...hidden];
      });
    },
    [updatePage]
  );

  const addBlock = useCallback(
    (definitionId, customHtml = null, label = 'Bloque', afterId = selectedId) => {
      const definition = definitionId ? getBlockDefinition(definitionId) : null;
      const html = sanitizeBlockHtml(customHtml || definition?.html || '');
      if (!html) return;
      const id = `hbg-custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      updatePage((target) => {
        const order = target.order?.length ? [...target.order] : readBlockOrder();
        const insertAfter = afterId && order.includes(afterId) ? order.indexOf(afterId) : order.length - 1;
        const insertAt = clamp(insertAfter + 1, 0, order.length);
        target.customBlocks = [
          ...(target.customBlocks || []),
          { id, label: label || definition?.label || 'Bloque', html },
        ];
        order.splice(insertAt, 0, id);
        target.order = order;
      });
      setSelectedId(id);
      setPanel((current) => (current === 'library' ? null : current));
      notify('Bloque añadido');
      window.setTimeout(() => {
        getBlockElement(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 140);
    },
    [notify, selectedId, updatePage]
  );

  const insertCustomHtml = useCallback(
    (html) => addBlock(null, html, 'HTML personalizado'),
    [addBlock]
  );

  const duplicateBlock = useCallback(
    (id) => {
      const node = getBlockElement(id);
      if (!node || id === 'header' || id === 'footer') return;
      addBlock(null, cleanBlockHtml(node), getBlockLabel(node), id);
    },
    [addBlock]
  );

  const deleteBlock = useCallback(
    (id) => {
      if (!id || id === 'header' || id === 'footer') return;
      const node = getBlockElement(id);
      if (!node) return;
      if (node.dataset.hbgCustom === 'true') {
        updatePage((target) => {
          target.customBlocks = (target.customBlocks || []).filter((block) => block.id !== id);
          target.order = (target.order || []).filter((blockId) => blockId !== id);
          if (target.blockStyles) delete target.blockStyles[id];
          target.hidden = (target.hidden || []).filter((blockId) => blockId !== id);
        });
        notify('Bloque eliminado');
      } else {
        updatePage((target) => {
          if (!target.hidden.includes(id)) target.hidden.push(id);
        });
        notify('Bloque oculto. Puedes recuperarlo restableciendo la página.');
      }
      setSelectedId(null);
    },
    [notify, updatePage]
  );

  const resetPage = useCallback(() => {
    const next = structuredClone(storeRef.current);
    delete next.pages[pathname];
    persistStore(next);
    window.location.reload();
  }, [pathname]);

  const resetAll = useCallback(() => {
    clearStore();
    window.location.reload();
  }, []);

  const exportJson = useCallback(() => {
    downloadStore(storeRef.current);
    notify('Archivo JSON exportado');
  }, [notify]);

  const importJson = useCallback(
    (file) => {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = normalizeStore(JSON.parse(String(reader.result)));
          persistStore(parsed);
          window.location.reload();
        } catch (error) {
          console.error(error);
          notify('El archivo no contiene una configuración válida');
        }
      };
      reader.readAsText(file);
    },
    [notify]
  );

  const setZoomSafe = useCallback((value) => setZoom(clamp(value, 50, 150)), []);

  const openPreview = useCallback(() => {
    save({ silent: true });
    setPreview(true);
    setPanel(null);
  }, [save]);

  const closePreview = useCallback(() => setPreview(false), []);

  useEffect(() => {
    if (!enabled) return undefined;
    const onKeyDown = (event) => {
      const active = document.activeElement;
      const typing =
        active &&
        (active.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName));
      const command = event.ctrlKey || event.metaKey;

      if (command && event.key.toLowerCase() === 's') {
        event.preventDefault();
        save();
        return;
      }
      if (command && event.key.toLowerCase() === 'z') {
        if (typing) return;
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
        return;
      }
      if (event.key === 'Escape') {
        if (typing) {
          active.blur();
          return;
        }
        if (preview) closePreview();
        else if (panel) closePanel();
        else setSelectedId(null);
        return;
      }
      if (!typing && selectedId && (event.key === 'Delete' || event.key === 'Backspace')) {
        event.preventDefault();
        deleteBlock(selectedId);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [closePanel, closePreview, deleteBlock, enabled, panel, preview, redo, save, selectedId, undo]);

  const value = useMemo(
    () => ({
      store,
      page,
      lang,
      pathname,
      enabled,
      preview,
      panel,
      panelView,
      selectedId,
      selectedTemplate,
      zoom,
      dirty,
      savedAt,
      toast,
      notify,
      setPanelView,
      setSelectedId,
      setZoom: setZoomSafe,
      markDirty: () => setDirty(true),
      toggleEditor,
      openPanel,
      togglePanel,
      closePanel,
      updateSettings,
      updatePage,
      updateTemplate,
      updateBlockStyle,
      clearBlockStyle,
      updateBlockImage,
      updateCustomBlockHtml,
      moveBlock,
      moveBlockBy,
      toggleHidden,
      addBlock,
      insertCustomHtml,
      duplicateBlock,
      deleteBlock,
      save,
      undo,
      redo,
      resetPage,
      resetAll,
      exportJson,
      importJson,
      openPreview,
      closePreview,
    }),
    [
      addBlock,
      clearBlockStyle,
      closePanel,
      closePreview,
      deleteBlock,
      dirty,
      duplicateBlock,
      enabled,
      exportJson,
      importJson,
      lang,
      moveBlock,
      moveBlockBy,
      notify,
      openPanel,
      openPreview,
      page,
      panel,
      panelView,
      pathname,
      preview,
      redo,
      resetAll,
      resetPage,
      save,
      savedAt,
      selectedId,
      selectedTemplate,
      setZoomSafe,
      store,
      toast,
      toggleEditor,
      toggleHidden,
      togglePanel,
      undo,
      updateBlockImage,
      updateBlockStyle,
      updateCustomBlockHtml,
      updatePage,
      updateSettings,
      updateTemplate,
      zoom,
    ]
  );

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
}

export function useEditor() {
  const context = useContext(EditorContext);
  if (!context) throw new Error('useEditor must be used inside an EditorProvider');
  return context;
}
