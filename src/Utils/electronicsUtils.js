// src/utils/electronicsUtils.js

export function formatVolts(v) {
    if (!Number.isFinite(v)) { return "-"; }

    return v.toFixed(3).replace(/\.000$/, "") + " V";
}

export function formatHz(hz) {
    if (!Number.isFinite(hz)) { return "-"; }

    if (hz >= 1e6) { return (hz / 1e6).toFixed(2).replace(/\.00$/, "") + " MHz"; }

    if (hz >= 1e3) { return (hz / 1e3).toFixed(2).replace(/\.00$/, "") + " kHz"; }

    return hz.toFixed(0) + " Hz";
}

export function dividerVout(Vin, R1, R2) {
    if (!(Vin > 0 && R1 > 0 && R2 > 0)) { return null; }

    return (Vin * R2) / (R1 + R2);
}

/**
 * Solve divider from a chosen total resistance:
 * Vout = Vin * R2/(R1+R2)
 * with Rtotal = R1+R2
 */
export function dividerFromTotal(Vin, Vout, Rtotal) {
    if (!(Vin > 0 && Vout > 0 && Rtotal > 0)) { return null; }

    if (Vout >= Vin) { return null; }

    const ratio = Vout / Vin;
    const R2 = Rtotal * ratio;
    const R1 = Rtotal - R2;

    if (!(R1 > 0 && R2 > 0)) { return null; }

    return { R1, R2, ratio };
}

/**
 * Rough RC 10–90% rise time estimate ~ 2.2 * R * C
 * Cpf is capacitance in picoFarads.
 */
export function approxRiseTimeSeconds(Rpull, Cpf) {
    if (!(Rpull > 0 && Cpf > 0)) { return null; }

    const C = Cpf * 1e-12;
    return 2.2 * Rpull * C;
}

export function parseNumberOrNull(v) {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : null;
}

