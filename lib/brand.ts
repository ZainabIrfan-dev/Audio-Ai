/**
 * Brand mark geometry, shared by the navbar logo and the generated
 * icon / Open Graph images.
 *
 * The generated images are produced by Satori (next/og), which renders a
 * subset of CSS and does not support SVG paths, filters or gradient fills.
 * So the mark is described here as plain data — position, size, and a solid
 * colour sampled from the wordmark's gradient — and each surface draws it
 * with whatever primitives it has.
 *
 * ---------------------------------------------------------------------------
 * The mark changed with the rename to Audio AI.
 *
 * It was a 60-dot halftone waveform. Dots that small turn to mush below about
 * 32px, which is exactly the size a favicon is used at, and nothing in the
 * shape said anything about AI. It is now five equaliser bars with a spark
 * cluster above the tail — solid geometry that survives a 16px tab, and a
 * shape that reads as "sound, plus something generative".
 *
 * Both primitives are deliberately rectangles: Satori can draw a rounded,
 * rotated rect, so the favicon and the navbar render the SAME mark rather
 * than an SVG original and a lossy approximation of it.
 */

/** The mark's intrinsic coordinate space. */
export const MARK_WIDTH = 100;
export const MARK_HEIGHT = 100;

/** One equaliser bar. Bars are centred on the mark's horizontal midline. */
export interface MarkBar {
    /** Left edge, in mark coordinates. */
    x: number;
    width: number;
    height: number;
}

/**
 * The equaliser: rises to a peak just left of centre, then falls away.
 *
 * Asymmetric on purpose — a symmetric bar chart reads as a logo for a
 * spreadsheet. The fall-off is faster than the rise, which is what an actual
 * transient looks like.
 */
export const MARK_BARS: MarkBar[] = [
    { x: 4, width: 12, height: 30 },
    { x: 22, width: 12, height: 56 },
    { x: 40, width: 12, height: 84 },
    { x: 58, width: 12, height: 44 },
    { x: 76, width: 12, height: 22 },
];

/** A diamond in the spark cluster: a square rotated 45°, given by its centre. */
export interface MarkSpark {
    /** Centre, in mark coordinates. */
    cx: number;
    cy: number;
    /** Side length BEFORE rotation — the diagonal is this times ~1.41. */
    size: number;
    /** Corner rounding, so the diamond reads as a spark rather than a pixel. */
    radius: number;
}

/**
 * The spark cluster, floating above the decaying tail.
 *
 * Two diamonds rather than a literal four-point star: Satori has no path
 * support, and a rotated rounded square is the one shape both renderers draw
 * identically. Sized and placed to clear the tallest bar beneath them.
 */
export const MARK_SPARKS: MarkSpark[] = [
    { cx: 84, cy: 15, size: 17, radius: 3.5 },
    { cx: 66, cy: 7, size: 9, radius: 2 },
];

/** The wordmark gradient, as [offset 0-1, #rrggbb] stops. */
const GRADIENT_STOPS: [number, string][] = [
    [0, "#9BD00B"],
    [0.27, "#C4F14F"],
    [0.52, "#DFFF6B"],
    [0.73, "#7FE7C4"],
    [1, "#3DD6F5"],
];

function hexToRgb(hex: string): [number, number, number] {
    const value = parseInt(hex.slice(1), 16);

    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/**
 * Sample the brand gradient at a horizontal position.
 *
 * `position` is 0 at the left edge of the mark and 1 at the right.
 */
export function gradientColorAt(position: number): string {
    const clamped = Math.min(1, Math.max(0, position));

    let lower = GRADIENT_STOPS[0] as [number, string];
    let upper = GRADIENT_STOPS[GRADIENT_STOPS.length - 1] as [number, string];

    for (let index = 0; index < GRADIENT_STOPS.length - 1; index += 1) {
        const current = GRADIENT_STOPS[index] as [number, string];
        const next = GRADIENT_STOPS[index + 1] as [number, string];

        if (clamped >= current[0] && clamped <= next[0]) {
            lower = current;
            upper = next;
            break;
        }
    }

    const span = upper[0] - lower[0];
    const ratio = span === 0 ? 0 : (clamped - lower[0]) / span;

    const from = hexToRgb(lower[1]);
    const to = hexToRgb(upper[1]);

    const channel = (index: 0 | 1 | 2) =>
        Math.round(from[index] + (to[index] - from[index]) * ratio);

    return `rgb(${channel(0)}, ${channel(1)}, ${channel(2)})`;
}
