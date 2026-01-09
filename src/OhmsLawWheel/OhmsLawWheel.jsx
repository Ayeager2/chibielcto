import { useMemo, useState } from "react";
import { formatOhms, formatCurrent, formatPower } from "../Utils/resistorUtils";

function formatVolts(v) {
    if (!Number.isFinite(v)) { return "-"; }

    if (Math.abs(v) < 0.001) { return (v * 1000).toFixed(2) + " mV"; }

    return v.toFixed(3).replace(/\.000$/, "") + " V";
}

export default function OhmsLawWheel() {
    const [vInput, setVInput] = useState(""); // volts
    const [iInput, setIInput] = useState(""); // amps
    const [rInput, setRInput] = useState(""); // ohms
    const [pInput, setPInput] = useState(""); // watts

    const result = useMemo(() => {
        const v = vInput === "" ? null : parseFloat(vInput);
        const i = iInput === "" ? null : parseFloat(iInput);
        const r = rInput === "" ? null : parseFloat(rInput);
        const p = pInput === "" ? null : parseFloat(pInput);

        const known = { v, i, r, p };
        const knownCount = Object.values(known).filter(
            (x) => x !== null && Number.isFinite(x),
        ).length;

        if (knownCount < 2) {
            return {
                error: "Enter at least two known values (e.g., V and R, or V and I).",
            };
        }

        let V = v;
        let I = i;
        let R = r;
        let P = p;
        let used = "";

        // Priority: use pairs that are “clean” Ohm's law relationships

        // 1) V and R
        if (V != null && R != null && Number.isFinite(V) && Number.isFinite(R)) {
            if (R === 0) {
                return { error: "R cannot be zero ohms." };
            }

            I = V / R;
            P = V * I;
            used = "Using V and R: I = V / R, P = V × I.";
        }
        // 2) V and I
        else if (
            V != null &&
      I != null &&
      Number.isFinite(V) &&
      Number.isFinite(I)
        ) {
            R = V / I;
            P = V * I;
            used = "Using V and I: R = V / I, P = V × I.";
        }
        // 3) I and R
        else if (
            I != null &&
      R != null &&
      Number.isFinite(I) &&
      Number.isFinite(R)
        ) {
            V = I * R;
            P = V * I;
            used = "Using I and R: V = I × R, P = V × I.";
        }
        // 4) V and P
        else if (
            V != null &&
      P != null &&
      Number.isFinite(V) &&
      Number.isFinite(P)
        ) {
            if (V === 0) {
                return { error: "V cannot be zero when using V and P." };
            }

            I = P / V;
            R = V / I;
            used = "Using V and P: I = P / V, R = V / I.";
        }
        // 5) I and P
        else if (
            I != null &&
      P != null &&
      Number.isFinite(I) &&
      Number.isFinite(P)
        ) {
            if (I === 0) {
                return { error: "I cannot be zero when using I and P." };
            }

            V = P / I;
            R = V / I;
            used = "Using I and P: V = P / I, R = V / I.";
        }
        // 6) R and P
        else if (
            R != null &&
      P != null &&
      Number.isFinite(R) &&
      Number.isFinite(P)
        ) {
            if (R === 0) {
                return { error: "R cannot be zero when using R and P." };
            }

            I = Math.sqrt(P / R);
            V = I * R;
            used = "Using R and P: I = √(P / R), V = I × R.";
        } else {
            return {
                error:
          "Could not find a stable combination of two values. Try entering a different pair (e.g., V and R, or V and I).",
            };
        }

        if (!Number.isFinite(V) || !Number.isFinite(I) || !Number.isFinite(R)) {
            return {
                error:
          "Calculation overflow/invalid result. Check that your values are realistic.",
            };
        }

        // P can legitimately be zero (e.g., V=0 or I=0), but we already guard above
        if (!Number.isFinite(P)) {
            P = V * I;
        }

        return {
            V,
            I,
            R,
            P,
            note: used,
        };
    }, [vInput, iInput, rInput, pInput]);

    const hasError = !!result.error;

    return (
        <div className="card shadow p-3">
            <h3 className="mb-3">Ohm&apos;s Law Wheel</h3>
            <p className="text-muted mb-3">
        Type any two of Voltage (V), Current (I), Resistance (R), or Power (P).
        The other two will be calculated from Ohm&apos;s law relationships.
            </p>

            <div className="row g-3 mb-3">
                <div className="col-md-3">
                    <label htmlFor="voltage-input" className="form-label">Voltage V (volts)</label>
                    <input
                        id="voltage-input"
                        type="number"
                        className="form-control"
                        value={vInput}
                        onChange={(e) => setVInput(e.target.value)}
                        placeholder="e.g. 5"
                        step="0.01"
                    />
                </div>
                <div className="col-md-3">
                    <label htmlFor="current-input" className="form-label">Current I (amps)</label>
                    <input
                        id="current-input"
                        type="number"
                        className="form-control"
                        value={iInput}
                        onChange={(e) => setIInput(e.target.value)}
                        placeholder="e.g. 0.02"
                        step="0.001"
                    />
                </div>
                <div className="col-md-3">
                    <label htmlFor="resistance-input" className="form-label">Resistance R (ohms)</label>
                    <input
                        id="resistance-input"
                        type="number"
                        className="form-control"
                        value={rInput}
                        onChange={(e) => setRInput(e.target.value)}
                        placeholder="e.g. 220"
                        step="0.1"
                    />
                </div>
                <div className="col-md-3">
                    <label htmlFor="power-input" className="form-label">Power P (watts)</label>
                    <input
                        id="power-input"
                        type="number"
                        className="form-control"
                        value={pInput}
                        onChange={(e) => setPInput(e.target.value)}
                        placeholder="e.g. 0.25"
                        step="0.001"
                    />
                </div>
            </div>

            {/* Simple "wheel" visual */}
            <div className="mb-3 text-center">
                <div
                    style={{
                        display: "inline-grid",
                        gridTemplateColumns: "auto auto",
                        gap: "0.25rem 1.75rem",
                        fontSize: "0.85rem",
                        textAlign: "left",
                    }}
                >
                    <div>
                        <strong>V</strong> = I × R
                    </div>
                    <div>
                        <strong>P</strong> = V × I
                    </div>
                    <div>
                        <strong>I</strong> = V / R
                    </div>
                    <div>
                        <strong>P</strong> = I² × R
                    </div>
                    <div>
                        <strong>R</strong> = V / I
                    </div>
                    <div>
                        <strong>P</strong> = V² / R
                    </div>
                </div>
                <div className="small text-muted mt-2">
          These are all the same relationships rearranged. The tool chooses a
          pair and fills in the rest.
                </div>
            </div>

            <hr />

            {hasError
                ? (
                    <div className="alert alert-warning mt-2">{result.error}</div>
                )
                : (
                    result && (
                        <>
                            <h5>Calculated Values</h5>
                            <ul className="list-unstyled mb-2">
                                <li>
                                    <strong>V:</strong> {formatVolts(result.V)}
                                </li>
                                <li>
                                    <strong>I:</strong> {formatCurrent(result.I)}
                                </li>
                                <li>
                                    <strong>R:</strong> {formatOhms(result.R)}
                                </li>
                                <li>
                                    <strong>P:</strong> {formatPower(result.P)}
                                </li>
                            </ul>
                            {result.note && (
                                <p className="small text-muted mb-0">{result.note}</p>
                            )}
                        </>
                    )
                )}
        </div>
    );
}
