export type SlotGrid = {
  /** Columns to draw; more for bigger Tables, so a large Table shrinks its dots instead of scrolling. */
  columns: number;
  /** One entry per Slot: the index of the Placement in it, or -1 when free. */
  cells: number[];
  used: number;
  free: number;
  /** Plants beyond the Table's Slots (after a Table was made smaller); 0 normally. */
  over: number;
};

const MIN_COLUMNS = 10;
const MAX_COLUMNS = 40;

/** A Table's Slots filled in order by its Placements. Never more cells than Slots. */
export function slotGrid(slotCount: number, placements: { plants: number }[]): SlotGrid {
  const slots = Math.max(0, Math.floor(slotCount));
  const cells: number[] = [];
  placements.forEach((p, i) => {
    for (let n = 0; n < Math.max(0, p.plants) && cells.length < slots; n++) cells.push(i);
  });
  const used = placements.reduce((sum, p) => sum + Math.max(0, p.plants), 0);
  while (cells.length < slots) cells.push(-1);
  const columns = slots === 0 ? 0 : Math.min(slots, Math.max(MIN_COLUMNS, Math.min(MAX_COLUMNS, Math.ceil(Math.sqrt(slots * 2.5)))));
  return { columns, cells, used, free: Math.max(0, slots - used), over: Math.max(0, used - slots) };
}
