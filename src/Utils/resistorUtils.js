// ===== Base mappings =====

// Digit → color name
export const DIGIT_COLOR = {
    0: 'black',
    1: 'brown',
    2: 'red',
    3: 'orange',
    4: 'yellow',
    5: 'green',
    6: 'blue',
    7: 'violet',
    8: 'gray',
    9: 'white',
};

// Color name → hex (for swatches / graphics)
export const COLOR_HEX = {
    black: '#000000',
    brown: '#8B4513',
    red: '#FF0000',
    orange: '#FF8C00',
    yellow: '#FFD700',
    green: '#008000',
    blue: '#0000CD',
    violet: '#9400D3',
    gray: '#808080',
    white: '#FFFFFF',
    gold: '#DAA520',
    silver: '#C0C0C0',
};

// Exponent → multiplier band color (10^n)
export const MULTIPLIER_COLOR_BY_EXP = {
    [-2]: 'silver', // ×0.01
    [-1]: 'gold', // ×0.1
    0: 'black', // ×1
    1: 'brown', // ×10
    2: 'red', // ×100
    3: 'orange', // ×1k
    4: 'yellow', // ×10k
    5: 'green', // ×100k
    6: 'blue', // ×1M
    7: 'violet', // ×10M
    8: 'gray', // ×100M
    9: 'white', // ×1G
};

// E12 base values (for nearest resistor, etc.)
export const E12_BASE_VALUES = [
    1.0, 1.2, 1.5, 1.8, 2.2, 2.7,
    3.3, 3.9, 4.7, 5.6, 6.8, 8.2,
];

// ===== Dropdown option arrays (for ResistorCalculator UI) =====

// 4/5-band digit bands (0–9)
export const DIGIT_COLOR_OPTIONS = [
    { name: 'black', label: 'Black (0)', value: 0 },
    { name: 'brown', label: 'Brown (1)', value: 1 },
    { name: 'red', label: 'Red (2)', value: 2 },
    { name: 'orange', label: 'Orange (3)', value: 3 },
    { name: 'yellow', label: 'Yellow (4)', value: 4 },
    { name: 'green', label: 'Green (5)', value: 5 },
    { name: 'blue', label: 'Blue (6)', value: 6 },
    { name: 'violet', label: 'Violet (7)', value: 7 },
    { name: 'gray', label: 'Gray (8)', value: 8 },
    { name: 'white', label: 'White (9)', value: 9 },
];

// Multiplier band options (×1, ×10, ×100, … including gold/silver)
export const MULTIPLIER_COLOR_OPTIONS = [
    { name: 'black', label: 'Black (×1)', value: 1 },
    { name: 'brown', label: 'Brown (×10)', value: 10 },
    { name: 'red', label: 'Red (×100)', value: 100 },
    { name: 'orange', label: 'Orange (×1k)', value: 1_000 },
    { name: 'yellow', label: 'Yellow (×10k)', value: 10_000 },
    { name: 'green', label: 'Green (×100k)', value: 100_000 },
    { name: 'blue', label: 'Blue (×1M)', value: 1_000_000 },
    { name: 'violet', label: 'Violet (×10M)', value: 10_000_000 },
    { name: 'gray', label: 'Gray (×100M)', value: 100_000_000 },
    { name: 'white', label: 'White (×1G)', value: 1_000_000_000 },
    { name: 'gold', label: 'Gold (×0.1)', value: 0.1 },
    { name: 'silver', label: 'Silver (×0.01)', value: 0.01 },
];

// Tolerance band options
export const TOLERANCE_COLOR_OPTIONS = [
    { name: 'brown', label: 'Brown (±1%)', value: 1 },
    { name: 'red', label: 'Red (±2%)', value: 2 },
    { name: 'green', label: 'Green (±0.5%)', value: 0.5 },
    { name: 'blue', label: 'Blue (±0.25%)', value: 0.25 },
    { name: 'violet', label: 'Violet (±0.1%)', value: 0.1 },
    { name: 'gray', label: 'Gray (±0.05%)', value: 0.05 },
    { name: 'gold', label: 'Gold (±5%)', value: 5 },
    { name: 'silver', label: 'Silver (±10%)', value: 10 },
];

// ===== Formatting helpers =====

export function formatOhms(value) {
    if (!Number.isFinite(value)) { return '-'; }

    if (value >= 1_000_000) { return (value / 1_000_000).toFixed(2).replace(/\.00$/, '') + ' MΩ'; }

    if (value >= 1_000) { return (value / 1_000).toFixed(2).replace(/\.00$/, '') + ' kΩ'; }

    return value.toFixed(1).replace(/\.0$/, '') + ' Ω';
}

export function formatPower(watts) {
    if (!Number.isFinite(watts)) { return '-'; }

    if (watts < 0.001) { return (watts * 1_000).toFixed(2) + ' mW'; }

    return watts.toFixed(3).replace(/\.000$/, '') + ' W';
}

export function formatCurrent(amps) {
    if (!Number.isFinite(amps)) { return '-'; }

    return (amps * 1_000).toFixed(2).replace(/\.00$/, '') + ' mA';
}

// ===== Core math/helpers =====

export function findNearestE12(targetOhms) {
    if (!Number.isFinite(targetOhms) || targetOhms <= 0) { return null; }

    let best = null;
    let bestError = Infinity;

    // Rough range: 0.1 Ω to 10 MΩ
    for (let decade = -1; decade <= 6; decade++) {
        const factor = Math.pow(10, decade);

        for (const base of E12_BASE_VALUES) {
            const candidate = base * factor;
            const error = Math.abs(candidate - targetOhms);

            if (error < bestError) {
                bestError = error;
                best = candidate;
            }
        }
    }

    return best;
}

/**
 * Convert an ohm value to 4-band resistor colors:
 *   band1 = first digit
 *   band2 = second digit
 *   band3 = multiplier
 *   band4 = tolerance (gold = 5%)
 */
export function ohmsTo4BandColors(ohms) {
    if (!Number.isFinite(ohms) || ohms <= 0) { return null; }

    const exponent = Math.floor(Math.log10(ohms));
    const scaled = ohms / Math.pow(10, exponent - 1); // ~10–99
    let twoDigits = Math.round(scaled);
    let expForDigits = exponent - 1;

    // Fix rounding edge case (e.g. 9.95 → 100)
    if (twoDigits === 100) {
        twoDigits = 10;
        expForDigits += 1;
    }

    if (twoDigits < 10 || twoDigits > 99) { return null; }

    const d1 = Math.floor(twoDigits / 10);
    const d2 = twoDigits % 10;

    const band1Color = DIGIT_COLOR[d1];
    const band2Color = DIGIT_COLOR[d2];
    const multiplierColor = MULTIPLIER_COLOR_BY_EXP[expForDigits];
    const toleranceColor = 'gold';

    if (!band1Color || !band2Color || !multiplierColor) { return null; }

    return [band1Color, band2Color, multiplierColor, toleranceColor];
}

export function formatVolts(v) {
    if (!Number.isFinite(v)) { return "-"; }

    return v.toFixed(3).replace(/\.000$/, "") + " V";
}
