export function fitDailyCards(grid, width, height) {
  const count = grid.children.length;
  if (!count || width <= 0 || height <= 0) return;
  // Commitments use content-sized CSS rows so controls below them cannot overlap.
  if (grid.classList?.contains('commitments-list')) return;
  const maxColumns = Math.max(1, Math.floor((width + 4) / 110));
  const rowsAtComfortableSize = Math.max(1, Math.floor((height + 4) / 40));
  const columns = Math.min(maxColumns, Math.max(1, Math.ceil(count / rowsAtComfortableSize)));
  const rows = Math.ceil(count / columns);
  const rowHeight = Math.min(36, Math.max(0, (height - (rows - 1) * 4) / rows));
  grid.style.gridTemplateColumns = `repeat(${columns}, minmax(0, 1fr))`;
  grid.style.gridAutoRows = rowHeight + 'px';
}

export function setupDailyCardFit(root) {
  if (!globalThis.ResizeObserver || !globalThis.MutationObserver) return;
  let frame;
  const resize = new ResizeObserver(schedule);
  const observed = new Set();
  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }
  function update() {
    for (const grid of observed) {
      if (!grid.isConnected) {
        resize.unobserve(grid);
        observed.delete(grid);
      }
    }
    for (const grid of root.querySelectorAll('#daily-card-list .planner-card-list')) {
      if (!observed.has(grid)) {
        observed.add(grid);
        resize.observe(grid);
      }
      const panel = grid.closest('.daily-page-section');
      if (panel.hasAttribute('data-expanded')) {
        grid.style.removeProperty('grid-template-columns');
        grid.style.removeProperty('grid-auto-rows');
      } else fitDailyCards(grid, grid.clientWidth, grid.clientHeight);
    }
  }
  const mutations = new MutationObserver(schedule);
  mutations.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-expanded'],
  });
  schedule();
}
