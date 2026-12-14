import { createMount, h } from '../../lib/ui.js';
import { getEditorState, subscribeEditor } from '../../editor/state.js';

function shapeStyle(shape) {
  const base = {
    left: `${shape.x}%`,
    top: `${shape.y}%`,
    width: `${shape.size}px`,
    height: shape.type === 'line' ? `${Math.max(2, shape.size / 28)}px` : `${shape.size}px`,
    background: shape.color,
    opacity: shape.opacity,
    transform: `translate(-50%, -50%) rotate(${shape.rotation || 0}deg)`,
  };
  if (shape.type === 'circle') return { ...base, borderRadius: '50%' };
  if (shape.type === 'blob') return { ...base, borderRadius: '42% 58% 63% 37% / 41% 44% 56% 59%' };
  if (shape.type === 'arch') return { ...base, borderRadius: '999px 999px 0 0' };
  if (shape.type === 'line') return { ...base, borderRadius: '999px' };
  return { ...base, borderRadius: '4px' };
}

export function createPageBackdrop(container) {
  const mount = createMount(container);

  function render() {
    const shapes = getEditorState().store.settings.background.shapes || [];
    mount.update(
      shapes.length
        ? h(
            'div',
            { class: 'hbg-page-shapes', 'aria-hidden': 'true', 'data-hbg-ui': '' },
            shapes.map((shape) =>
              h('span', {
                key: shape.id,
                class: `hbg-page-shape hbg-page-shape--${shape.type}`,
                style: shapeStyle(shape),
              })
            )
          )
        : null
    );
  }

  render();
  const unsubscribe = subscribeEditor(render);

  return {
    render,
    destroy() {
      unsubscribe();
      mount.clear();
    },
  };
}
