import { useMemo, useState } from "react";
import { formatOhms } from "../Utils/resistorUtils";

export default function SeriesParallelResistorHelper() {
    const [mode, setMode] = useState("series"); // 'series' | 'parallel'
    const [r1, setR1] = useState("220");
    const [r2, setR2] = useState("220");

    const result = useMemo(() => {
        const R1 = parseFloat(r1);
        const R2 = parseFloat(r2);

        if (!Number.isFinite(R1) || !Number.isFinite(R2)) {
            return { error: "Enter numeric values for both resistors." };
        }

        if (R1 <= 0 || R2 <= 0) {
            return { error: "Resistors must be greater than 0 Ω." };
        }

        if (mode === "series") {
            const total = R1 + R2;
            const note =
        "Series adds directly. The total is always larger than each individual resistor.";
            return { total, note, R1, R2 };
        }

        // parallel
        const inv = 1 / R1 + 1 / R2;

        if (inv === 0) {
            return { error: "Parallel calculation failed (check values)." };
        }

        const total = 1 / inv;
        const note =
      "Parallel reduces the effective resistance. The total is always smaller than each individual resistor.";
        return { total, note, R1, R2 };
    }, [mode, r1, r2]);

    const hasError = !!result.error;

    const renderDiagram = () => {
        const boxStyle = {
            width: 40,
            height: 16,
            borderRadius: 8,
            border: "2px solid #555",
            background: "#d8c39f",
            margin: "0 6px",
        };

        if (mode === "series") {
            return (
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: "0.75rem",
                    }}
                >
                    <div style={{ width: 20, height: 2, background: "#555" }} />
                    <div style={boxStyle} />
                    <div style={{ width: 20, height: 2, background: "#555" }} />
                    <div style={boxStyle} />
                    <div style={{ width: 20, height: 2, background: "#555" }} />
                </div>
            );
        }

        // parallel
        return (
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 24,
                    marginBottom: "0.75rem",
                }}
            >
                {/* left vertical bus */}
                <div
                    style={{
                        width: 2,
                        height: 60,
                        background: "#555",
                    }}
                />
                {/* two parallel branches */}
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                        <div style={{ width: 20, height: 2, background: "#555" }} />
                        <div style={boxStyle} />
                        <div style={{ width: 20, height: 2, background: "#555" }} />
                    </div>
                    <div style={{ display: "flex", alignItems: "center" }}>
                        <div style={{ width: 20, height: 2, background: "#555" }} />
                        <div style={boxStyle} />
                        <div style={{ width: 20, height: 2, background: "#555" }} />
                    </div>
                </div>
                {/* right vertical bus */}
                <div
                    style={{
                        width: 2,
                        height: 60,
                        background: "#555",
                    }}
                />
            </div>
        );
    };

    return (
        <div className="card shadow p-3">
            <h3 className="mb-3">Series / Parallel Resistor Helper</h3>
            <p className="text-muted">
        Use this to build intuition: series makes the total resistance bigger;
        parallel makes it smaller.
            </p>

            <div className="row g-3 mb-2">
                <div className="col-md-4">
                    <label htmlFor="mode-select" className="form-label">Mode</label>
                    <select
                        id="mode-select"
                        className="form-select"
                        value={mode}
                        onChange={(e) => setMode(e.target.value)}
                    >
                        <option value="series">Series</option>
                        <option value="parallel">Parallel</option>
                    </select>
                </div>

                <div className="col-md-4">
                    <label htmlFor="r1-input" className="form-label">R₁ (Ω)</label>
                    <input
                        id="r1-input"
                        type="number"
                        className="form-control"
                        value={r1}
                        onChange={(e) => setR1(e.target.value)}
                        step="1"
                    />
                </div>

                <div className="col-md-4">
                    <label htmlFor="r2-input" className="form-label">R₂ (Ω)</label>
                    <input
                        id="r2-input"
                        type="number"
                        className="form-control"
                        value={r2}
                        onChange={(e) => setR2(e.target.value)}
                        step="1"
                    />
                </div>
            </div>

            {renderDiagram()}

            <hr />

            {hasError
                ? (
                    <div className="alert alert-warning mt-2">{result.error}</div>
                )
                : (
                    <>
                        <h5>Result</h5>
                        <p className="mb-1">
                            <strong>R₁:</strong> {formatOhms(result.R1)} &nbsp;•&nbsp;{" "}
                            <strong>R₂:</strong> {formatOhms(result.R2)}
                        </p>
                        <p className="mb-1">
                            <strong>Equivalent resistance:</strong>{" "}
                            {formatOhms(result.total)}
                        </p>
                        <p className="text-muted small mb-1">{result.note}</p>

                        <p className="text-muted small mb-0">
            Series: R<sub>total</sub> = R₁ + R₂ &nbsp;•&nbsp; Parallel:
            1/R<sub>total</sub> = 1/R₁ + 1/R₂
                        </p>
                    </>
                )}
        </div>
    );
}
