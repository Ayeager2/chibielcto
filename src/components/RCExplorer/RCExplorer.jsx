import { useState, useMemo } from "react";

export default function RCExplorer() {
    const [rInput, setRInput] = useState("10000"); // 10k
    const [cInput, setCInput] = useState("0.000001"); // 1 µF

    const calc = useMemo(() => {
        const R = parseFloat(rInput);
        const C = parseFloat(cInput);

        if (!Number.isFinite(R) || !Number.isFinite(C) || R <= 0 || C <= 0) {
            return { error: "Enter valid numeric R and C values greater than 0." };
        }

        const tau = R * C; // seconds
        const t63 = tau; // 1τ ≈ 63.2%
        const t95 = tau * 3; // 3τ ≈ 95%
        const t99 = tau * 5; // 5τ ≈ 99%

        const percent = Math.min(100, (1 - Math.exp(-1)) * 100);

        return { R, C, tau, t63, t95, t99, percent };
    }, [rInput, cInput]);

    const hasError = !!calc.error;

    return (
        <div className="card shadow p-3">
            <h3 className="mb-3">RC Time Constant Explorer</h3>
            <p className="text-muted">
        Enter a resistor and capacitor value to see how long it takes a
        capacitor to charge through a resistor.
            </p>

            {/* Inputs */}
            <div className="row g-3 mb-3">
                <div className="col-md-6">
                    <label htmlFor="resistance-input" className="form-label">Resistance R (ohms)</label>
                    <input
                        id="resistance-input"
                        type="number"
                        className="form-control"
                        value={rInput}
                        onChange={(e) => setRInput(e.target.value)}
                        step="1"
                    />
                </div>

                <div className="col-md-6">
                    <label htmlFor="capacitance-input" className="form-label">Capacitance C (farads)</label>
                    <input
                        id="capacitance-input"
                        type="number"
                        className="form-control"
                        value={cInput}
                        onChange={(e) => setCInput(e.target.value)}
                        step="0.000000001"
                    />
                    <div className="form-text">
            Example values: 0.000001 = 1 µF, 0.0000001 = 0.1 µF, 0.00001 = 10 µF
                    </div>
                </div>
            </div>

            <hr />

            {hasError
                ? (<div className="alert alert-warning">{calc.error}</div>)
                : (
                    <>
                        <h5>Results</h5>

                        <ul className="list-unstyled mb-3">
                            <li>
                                <strong>τ (time constant):</strong> {calc.tau.toFixed(6)} seconds
                            </li>
                            <li>
                                <strong>63% voltage reached at:</strong> {calc.t63.toFixed(6)} s
                            </li>
                            <li>
                                <strong>95% voltage reached at:</strong> {calc.t95.toFixed(6)} s
                            </li>
                            <li>
                                <strong>99% voltage reached at:</strong> {calc.t99.toFixed(6)} s
                            </li>
                        </ul>

                        {/* Visual charge curve approximation */}
                        <div className="mb-2 small text-muted">Charge progress (1τ):</div>
                        <div className="progress" style={{ height: 18 }}>
                            <div
                                className="progress-bar bg-success"
                                style={{ width: "63%" }}
                            >
                            ~63%
                            </div>
                        </div>

                        <div className="form-text mt-2">
                            At 1τ the capacitor is at ~63% of its final voltage. At 5τ it’s
                            effectively fully charged (~99%).
                        </div>

                        <hr />

                        <p className="small text-muted mb-0">
                            Formula: τ = R × C
                            • Charging V(t) = V<sub>in</sub> (1 − e<sup>−t/RC</sup>)
                        </p>
                    </>
                )}
        </div>
    );
}
