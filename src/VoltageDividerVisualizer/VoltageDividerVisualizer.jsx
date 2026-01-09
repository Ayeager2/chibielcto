import { useMemo, useState } from "react";
import { formatOhms } from "../Utils/resistorUtils";

function formatVolts(v) {
    if (!Number.isFinite(v)) { return "-"; }

    if (Math.abs(v) < 0.001) { return (v * 1000).toFixed(2) + " mV"; }

    return v.toFixed(3).replace(/\.000$/, "") + " V";
}

export default function VoltageDividerVisualizer() {
    const [vin, setVin] = useState("5"); // input voltage
    const [r1, setR1] = useState("1000"); // top resistor
    const [r2, setR2] = useState("1000"); // bottom resistor
    const [targetVout, setTargetVout] = useState(""); // optional helper

    const calc = useMemo(() => {
        const Vin = parseFloat(vin);
        const R1 = parseFloat(r1);
        const R2 = parseFloat(r2);

        if (!Number.isFinite(Vin) || !Number.isFinite(R1) || !Number.isFinite(R2)) {
            return { error: "Enter numeric values for Vin, R1, and R2." };
        }

        if (R1 <= 0 || R2 <= 0) {
            return { error: "R1 and R2 must be greater than 0 Ω." };
        }

        const totalR = R1 + R2;
        const I = Vin / totalR; // current through divider
        const Vout = Vin * (R2 / totalR); // classic divider formula

        const P1 = I * I * R1; // power in R1
        const P2 = I * I * R2; // power in R2
        const ratio = R2 / totalR; // Vout / Vin

        return {
            Vin,
            R1,
            R2,
            totalR,
            I,
            Vout,
            P1,
            P2,
            ratio,
        };
    }, [vin, r1, r2]);

    // Optional helper: given Vin, R1, and target Vout ⇒ solve for R2
    const targetHelper = useMemo(() => {
        const Vin = parseFloat(vin);
        const R1 = parseFloat(r1);
        const Vt = parseFloat(targetVout);

        if (!Number.isFinite(Vin) || !Number.isFinite(R1) || !Number.isFinite(Vt)) {
            return null;
        }

        if (Vin <= 0 || R1 <= 0 || Vt <= 0 || Vt >= Vin) {
            return {
                error:
          "For target helper: Vin > 0, R1 > 0, and target Vout must be between 0 and Vin.",
            };
        }

        // Vout = Vin * (R2 / (R1 + R2))  ⇒  R2 = (Vout * R1) / (Vin - Vout)
        const R2req = (Vt * R1) / (Vin - Vt);

        return {
            R2req,
            Vin,
            R1,
            Vt,
        };
    }, [vin, r1, targetVout]);

    const hasError = !!calc.error;

    return (
        <div className="card shadow p-3">
            <h3 className="mb-3">Voltage Divider Visualizer</h3>
            <p className="text-muted">
        Classic two-resistor divider. Adjust Vin, R1, and R2 to see Vout, current,
        and power. Great for designing sensor inputs and level shifting.
            </p>

            {/* Inputs */}
            <div className="row g-3 mb-3">
                <div className="col-md-3">
                    <label htmlFor="input-vin" className="form-label">Input Voltage (V<sub>in</sub>)</label>
                    <input
                        id="input-vin"
                        type="number"
                        className="form-control"
                        value={vin}
                        onChange={(e) => setVin(e.target.value)}
                        step="0.1"
                    />
                </div>
                <div className="col-md-3">
                    <label htmlFor="input-r1" className="form-label">R₁ (top, Ω)</label>
                    <input
                        id="input-r1"
                        type="number"
                        className="form-control"
                        value={r1}
                        onChange={(e) => setR1(e.target.value)}
                        step="1"
                    />
                </div>
                <div className="col-md-3">
                    <label htmlFor="input-r2" className="form-label">R₂ (bottom, Ω)</label>
                    <input
                        id="input-r2"
                        type="number"
                        className="form-control"
                        value={r2}
                        onChange={(e) => setR2(e.target.value)}
                        step="1"
                    />
                </div>
                <div className="col-md-3">
                    <label htmlFor="input-target-vout" className="form-label">
            Target V<sub>out</sub> (optional)
                    </label>
                    <input
                        id="input-target-vout"
                        type="number"
                        className="form-control"
                        value={targetVout}
                        onChange={(e) => setTargetVout(e.target.value)}
                        step="0.1"
                        placeholder="e.g. 3.3"
                    />
                </div>
            </div>

            {/* Schematic-style divider visual */}
            <div className="mb-3 text-center">
                <div
                    style={{
                        display: "inline-flex",
                        alignItems: "center",
                        fontSize: "0.9rem",
                        gap: "0.35rem",
                        whiteSpace: "nowrap",
                    }}
                >
                    <span>V<sub>in</sub></span>
                    <span>●</span>
                    <span>───[ R₁ ]───</span>
                    <span>●</span>
                    <span>───[ R₂ ]───</span>
                    <span>⏚</span>
                </div>
                <div style={{ marginTop: "0.35rem", fontSize: "0.85rem" }}>
          V<sub>out</sub> is the node between R₁ and R₂:
                    <br />
                    <span>V<sub>out</sub> = V<sub>in</sub> · (R₂ / (R₁ + R₂))</span>
                </div>
            </div>

            {/* Vout as % of Vin */}
            {!hasError && (
                <div className="mb-3">
                    <div className="mb-1 small text-muted">
            V<sub>out</sub> as a percentage of V<sub>in</sub>
                    </div>
                    <div className="progress" style={{ height: 18 }}>
                        <div
                            className="progress-bar"
                            role="progressbar"
                            style={{ width: `${(calc.ratio || 0) * 100}%` }}
                            aria-valuenow={(calc.ratio || 0) * 100}
                            aria-valuemin="0"
                            aria-valuemax="100"
                        >
                            {calc.ratio
                                ? `${(calc.ratio * 100).toFixed(1)}%`
                                : "0%"}
                        </div>
                    </div>
                    <div className="small text-muted mt-1">
            Example: for a 5 V input and 50% ratio, V<sub>out</sub> ≈ 2.5 V.
                    </div>
                </div>
            )}

            <hr />

            {/* Results */}
            {hasError
                ? (
                    <div className="alert alert-warning mt-2">{calc.error}</div>
                )
                : (
                    <>
                        <h5>Results</h5>
                        <p className="mb-1">
                            <strong>V<sub>out</sub>:</strong> {formatVolts(calc.Vout)} (
                            {calc.ratio ? (calc.ratio * 100).toFixed(1) : "-"}% of V
                            <sub>in</sub>)
                        </p>
                        <p className="mb-1">
                            <strong>Current through divider:</strong>{" "}
                            {Number.isFinite(calc.I)
                                ? (calc.I * 1000).toFixed(2).replace(/\.00$/, "") + " mA"
                                : "-"}
                        </p>
                        <p className="mb-1">
                            <strong>Total resistance:</strong> {formatOhms(calc.totalR)}
                        </p>
                        <p className="mb-1">
                            <strong>Power in R₁:</strong>{" "}
                            {Number.isFinite(calc.P1)
                                ? (calc.P1 * 1000).toFixed(3) + " mW"
                                : "-"}
                            {"  "}
            •{" "}
                            <strong>Power in R₂:</strong>{" "}
                            {Number.isFinite(calc.P2)
                                ? (calc.P2 * 1000).toFixed(3) + " mW"
                                : "-"}
                        </p>
                        <p className="text-muted small mb-0">
            V<sub>out</sub> = V<sub>in</sub> · (R₂ / (R₁ + R₂)) &nbsp;•&nbsp; I
            = V<sub>in</sub> / (R₁ + R₂)
                        </p>
                    </>
                )}

            {targetVout && (
                <>
                    <hr />
                    <h6>Target Vout Helper</h6>
                    {targetHelper?.error
                        ? (
                            <div className="alert alert-info mb-0 small">
                                {targetHelper.error}
                            </div>
                        )
                        : targetHelper
                            ? (
                                <p className="small mb-0">
              For V<sub>in</sub> = {formatVolts(targetHelper.Vin)}, R₁ ={" "}
                                    {formatOhms(targetHelper.R1)}, and target V<sub>out</sub> ={" "}
                                    {formatVolts(targetHelper.Vt)}, you would choose R₂ ≈{" "}
                                    {formatOhms(targetHelper.R2req)}.
                                </p>
                            )
                            : null}
                </>
            )}
        </div>
    );
}
