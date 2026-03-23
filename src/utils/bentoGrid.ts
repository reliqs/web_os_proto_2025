/**
 * Bento Grid System
 *
 * Provides grid-based layout functionality for windows.
 * Windows snap to grid cells and can span multiple cells.
 */

export interface GridConfig {
  columns: number;      // Number of columns in the grid
  rows: number;         // Number of rows in the grid
  gap: number;          // Gap between grid cells in pixels
  padding: number;      // Padding from screen edges in pixels
  taskbarHeight: number; // Height of taskbar to account for
}

export interface GridCell {
  col: number;    // Column index (0-based)
  row: number;    // Row index (0-based)
  width: number;  // Width in grid units
  height: number; // Height in grid units
}

export interface GridPosition {
  x: number;      // Pixel X position
  y: number;      // Pixel Y position
  width: number;  // Pixel width
  height: number; // Pixel height
}

// Default grid configuration (12x8 grid)
export const DEFAULT_GRID_CONFIG: GridConfig = {
  columns: 12,
  rows: 8,
  gap: 16,
  padding: 16,
  taskbarHeight: 48,
};

/**
 * Calculate the size of a single grid cell
 */
export const calculateCellSize = (config: GridConfig = DEFAULT_GRID_CONFIG): { width: number; height: number } => {
  const screenWidth = window.innerWidth;
  const screenHeight = window.innerHeight;

  const availableWidth = screenWidth - (config.padding * 2) - (config.gap * (config.columns - 1));
  const availableHeight = screenHeight - config.taskbarHeight - (config.padding * 2) - (config.gap * (config.rows - 1));

  return {
    width: availableWidth / config.columns,
    height: availableHeight / config.rows,
  };
};

/**
 * Convert pixel position to grid cell
 */
export const pixelToGrid = (
  x: number,
  y: number,
  config: GridConfig = DEFAULT_GRID_CONFIG
): { col: number; row: number } => {
  const cellSize = calculateCellSize(config);

  // Account for padding and gaps
  const gridX = x - config.padding;
  const gridY = y - config.padding;

  // Calculate which cell this falls into
  let col = 0;
  let row = 0;
  let accumulatedX = 0;
  let accumulatedY = 0;

  // Find column
  for (let c = 0; c < config.columns; c++) {
    const cellEnd = accumulatedX + cellSize.width;
    if (gridX < cellEnd) {
      col = c;
      break;
    }
    accumulatedX = cellEnd + config.gap;
    col = c + 1;
  }

  // Find row
  for (let r = 0; r < config.rows; r++) {
    const cellEnd = accumulatedY + cellSize.height;
    if (gridY < cellEnd) {
      row = r;
      break;
    }
    accumulatedY = cellEnd + config.gap;
    row = r + 1;
  }

  // Clamp to grid bounds
  col = Math.max(0, Math.min(config.columns - 1, col));
  row = Math.max(0, Math.min(config.rows - 1, row));

  return { col, row };
};

/**
 * Convert pixel size to grid units
 */
export const pixelSizeToGridUnits = (
  width: number,
  height: number,
  config: GridConfig = DEFAULT_GRID_CONFIG
): { width: number; height: number } => {
  const cellSize = calculateCellSize(config);

  // Calculate how many cells this size would span
  const gridWidth = Math.round((width + config.gap) / (cellSize.width + config.gap));
  const gridHeight = Math.round((height + config.gap) / (cellSize.height + config.gap));

  // Minimum 1 cell, maximum full grid
  return {
    width: Math.max(1, Math.min(config.columns, gridWidth)),
    height: Math.max(1, Math.min(config.rows, gridHeight)),
  };
};

/**
 * Convert grid cell to pixel position
 */
export const gridToPixel = (
  cell: GridCell,
  config: GridConfig = DEFAULT_GRID_CONFIG
): GridPosition => {
  const cellSize = calculateCellSize(config);

  // Calculate pixel position
  const x = config.padding + (cell.col * (cellSize.width + config.gap));
  const y = config.padding + (cell.row * (cellSize.height + config.gap));

  // Calculate pixel size (accounting for gaps between spanned cells)
  const width = (cell.width * cellSize.width) + ((cell.width - 1) * config.gap);
  const height = (cell.height * cellSize.height) + ((cell.height - 1) * config.gap);

  return { x, y, width, height };
};

/**
 * Snap pixel position and size to nearest grid cell
 */
export const snapToGrid = (
  x: number,
  y: number,
  width: number,
  height: number,
  config: GridConfig = DEFAULT_GRID_CONFIG
): GridPosition => {
  // Convert to grid coordinates
  const { col, row } = pixelToGrid(x, y, config);
  const gridSize = pixelSizeToGridUnits(width, height, config);

  // Ensure window doesn't overflow grid
  const maxCol = Math.max(0, config.columns - gridSize.width);
  const maxRow = Math.max(0, config.rows - gridSize.height);

  const snappedCell: GridCell = {
    col: Math.min(col, maxCol),
    row: Math.min(row, maxRow),
    width: gridSize.width,
    height: gridSize.height,
  };

  // Convert back to pixels
  return gridToPixel(snappedCell, config);
};

/**
 * Check if a grid cell is occupied
 */
export const isGridCellOccupied = (
  cell: GridCell,
  occupiedCells: GridCell[]
): boolean => {
  for (const occupied of occupiedCells) {
    // Check if cells overlap
    const xOverlap =
      cell.col < occupied.col + occupied.width &&
      cell.col + cell.width > occupied.col;

    const yOverlap =
      cell.row < occupied.row + occupied.height &&
      cell.row + cell.height > occupied.row;

    if (xOverlap && yOverlap) {
      return true;
    }
  }
  return false;
};

/**
 * Find the nearest available grid position
 */
export const findNearestAvailableCell = (
  preferredCell: GridCell,
  occupiedCells: GridCell[],
  config: GridConfig = DEFAULT_GRID_CONFIG
): GridCell => {
  // If preferred cell is available, use it
  if (!isGridCellOccupied(preferredCell, occupiedCells)) {
    return preferredCell;
  }

  // Search in expanding squares around the preferred position
  const maxSearchDistance = Math.max(config.columns, config.rows);

  for (let distance = 1; distance <= maxSearchDistance; distance++) {
    // Check all cells at this distance
    for (let col = Math.max(0, preferredCell.col - distance);
         col <= Math.min(config.columns - preferredCell.width, preferredCell.col + distance);
         col++) {
      for (let row = Math.max(0, preferredCell.row - distance);
           row <= Math.min(config.rows - preferredCell.height, preferredCell.row + distance);
           row++) {
        const testCell: GridCell = {
          col,
          row,
          width: preferredCell.width,
          height: preferredCell.height,
        };

        if (!isGridCellOccupied(testCell, occupiedCells)) {
          return testCell;
        }
      }
    }
  }

  // Fallback to top-left
  return { col: 0, row: 0, width: preferredCell.width, height: preferredCell.height };
};

/**
 * Get all grid lines for visual debugging
 */
export const getGridLines = (config: GridConfig = DEFAULT_GRID_CONFIG): {
  vertical: number[];
  horizontal: number[];
} => {
  const cellSize = calculateCellSize(config);
  const vertical: number[] = [];
  const horizontal: number[] = [];

  // Vertical lines (columns)
  for (let i = 0; i <= config.columns; i++) {
    const x = config.padding + (i * (cellSize.width + config.gap)) - (i > 0 ? config.gap / 2 : 0);
    vertical.push(x);
  }

  // Horizontal lines (rows)
  for (let i = 0; i <= config.rows; i++) {
    const y = config.padding + (i * (cellSize.height + config.gap)) - (i > 0 ? config.gap / 2 : 0);
    horizontal.push(y);
  }

  return { vertical, horizontal };
};
