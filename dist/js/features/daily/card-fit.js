export function fitDailyCards(grid, width, height) {
  const count = grid.children.length;
  if (!count || width <= 0 || height <= 0) return;
  const commitmentCards = grid.classList?.contains('commitments-list');
  const targetHeight = commitmentCards ? 44 : 36;
  const minWidth = commitmentCards ? 150 : 110;
  const maxColumns = Math.max(1, Math.floor((width + 4) / minWidth));
  const rowsAtComfortableSize = Math.max(1, Math.floor((height + 4) / (targetHeight + 4)));
  const columns = Math.min(maxColumns, Math.max(1, Math.ceil(count / rowsAtComfortableSize)));
  const rows = Math.ceil(count / columns);
  const available = Math.max(0, (height - (rows - 1) * 4) / rows);
  const rowHeight = commitmentCards
    ? Math.max(44, Math.min(56, available))
    : Math.min(36, available);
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
    for (const grid of root.querySelectorAll(
      '#daily-card-list .planner-card-list, #daily-commitments .commitments-list',
    )) {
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
