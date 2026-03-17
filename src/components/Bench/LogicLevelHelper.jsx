import { approxRiseTimeSeconds, dividerFromTotal, dividerVout } from "@/Utils/electronicsUtils";
import { formatHz, formatOhms, formatVolts, num } from "@/Utils/resistorUtils";
import { useMemo, useState } from "react";

export default function LogicLevelHelper() {
    // “What are we shifting?”
    const [direction, setDirection] = useState("oneWay"); // oneWay | biDir
    const [signalType, setSignalType] = useState("pushPull"); // pushPull | openDrain | analog
    const [needLevelUp, setNeedLevelUp] = useState(false);

    // Voltages
    const [vHighDomain, setVHighDomain] = useState("5"); // e.g. 5V side
    const [vLowDomain, setVLowDomain] = useState("3.3"); // e.g. 3.3V side

    // Logic thresholds (optional)
    const [vihMin, setVihMin] = useState(""); // receiving high threshold
    const [vilMax, setVilMax] = useState(""); // receiving low threshold

    // Divider calculator inputs
    const [dividerTargetVout, setDividerTargetVout] = useState("3.3");
    const [dividerRtotal, setDividerRtotal] = useState("10000"); // 10k default
    const [dividerR1, setDividerR1] = useState("");
    const [dividerR2, setDividerR2] = useState("");

    // Pull-up guidance (for open-drain / MOSFET shifter)
    const [pullupOhms, setPullupOhms] = useState("4700");
    const [busCapPf, setBusCapPf] = useState("100"); // pF
    const [busSpeedHz, setBusSpeedHz] = useState("100000"); // 100kHz typical I2C

    const VH = num(vHighDomain);
    const VL = num(vLowDomain);

    const recommended = useMemo(() => {
        const tips = [];
        const warnings = [];

        const isI2C = signalType === "openDrain" && direction === "biDir";
        const isOpenDrain = signalType === "openDrain";
        const isPushPull = signalType === "pushPull";
        const isAnalog = signalType === "analog";

        if (isAnalog) {
            tips.push({
                title: "Analog signals aren’t logic-level shifted the same way",
                body:
          "If this is truly analog (ADC input, audio, sensor output), use an op-amp level shifter, attenuator + buffer, or a proper translator designed for analog range. Resistor dividers can work for attenuation, but watch source impedance and ADC sampling.",
            });
            return { primary: "analog", tips, warnings };
        }

        if (isI2C) {
            tips.push({
                title: "Use a MOSFET-based bidirectional level shifter (BSS138-style)",
                body:
          "For I²C / open-drain bidirectional lines, the classic N-MOSFET + pull-ups on each side works well. Pick pull-ups based on bus speed + capacitance.",
            });
            tips.push({
                title: "Or use a dedicated I²C level translator IC",
                body:
          "For higher speed, heavy capacitance, or long wires, use a dedicated IC. It’s more reliable than the discrete MOSFET circuit.",
            });
            return { primary: "mosfet_or_ic", tips, warnings };
        }

        if (direction === "biDir" && isPushPull) {
            warnings.push(
                "Bidirectional push-pull shifting is not a resistor-divider problem. Use a proper bidirectional level translator/buffer IC.",
            );
            tips.push({
                title: "Use a translator IC (directionless or auto-direction)",
                body:
          "For true bidirectional push-pull GPIO (not open-drain), use a level translator IC designed for it. Discrete MOSFET shifters are mainly for open-drain.",
            });
            return { primary: "ic", tips, warnings };
        }

        // one-way cases
        if (direction === "oneWay" && isPushPull) {
            if (!needLevelUp) {
                tips.push({
                    title: "One-way high→low (e.g., 5V logic into 3.3V input)",
                    body:
            "A resistor divider is often fine for slow/medium GPIO and SPI MOSI/SCK (one direction). For fast edges/high speed, a buffer/translator is safer.",
                });
                return { primary: "divider_or_ic", tips, warnings };
            } else {
                tips.push({
                    title: "One-way low→high (e.g., 3.3V into 5V input)",
                    body:
            "First check if you even need shifting: many 5V parts accept 3.3V as HIGH. If not, use a buffer/translator IC. A divider cannot level-up.",
                });
                return { primary: "ic_or_none", tips, warnings };
            }
        }

        if (direction === "oneWay" && isOpenDrain) {
            tips.push({
                title: "Open-drain one-way can often be solved with a pull-up to the target voltage",
                body:
          "If the driver is open-drain/open-collector, you can pull up the line to the receiving domain voltage directly (within driver specs).",
            });
            return { primary: "pullup", tips, warnings };
        }

        tips.push({
            title: "Use a translator IC when in doubt",
            body:
        "When you’re uncertain about speed, thresholds, or directionality, a purpose-built translator avoids edge cases.",
        });
        return { primary: "ic", tips, warnings };
    }, [direction, signalType, needLevelUp]);

    // Divider: auto-solve from total resistance
    const dividerAuto = useMemo(() => {
        const Vin = needLevelUp ? VL : VH; // If level-up, divider doesn't apply; still show based on domains
        const Vout = num(dividerTargetVout);
        const Rtot = num(dividerRtotal);

        if (!Number.isFinite(Vin) || !Number.isFinite(Vout) || !Number.isFinite(Rtot)) { return null; }

        return dividerFromTotal(Vin, Vout, Rtot);
    }, [needLevelUp, VH, VL, dividerTargetVout, dividerRtotal]);

    const dividerManual = useMemo(() => {
        const Vin = needLevelUp ? VL : VH;
        const R1 = num(dividerR1);
        const R2 = num(dividerR2);

        if (!Number.isFinite(Vin) || !Number.isFinite(R1) || !Number.isFinite(R2)) { return null; }

        const Vout = dividerVout(Vin, R1, R2);
        return Vout == null ? null : { Vin, Vout, R1, R2 };
    }, [needLevelUp, VH, VL, dividerR1, dividerR2]);

    const thresholdCheck = useMemo(() => {
        const VIH = num(vihMin);
        const VIL = num(vilMax);

        if (!Number.isFinite(VIH) && !Number.isFinite(VIL)) { return null; }

        const lowDomainHigh = VL; // typical “HIGH” swing on low domain
        const lowDomainLow = 0;

        const notes = [];

        if (Number.isFinite(VIH)) {
            if (lowDomainHigh >= VIH) { notes.push(`✅ ${formatVolts(VL)} meets VIH(min) ${formatVolts(VIH)} (likely no level-up needed).`); }
            else { notes.push(`⚠️ ${formatVolts(VL)} is below VIH(min) ${formatVolts(VIH)} (may need level-up/translator).`); }
        }

        if (Number.isFinite(VIL)) {
            if (lowDomainLow <= VIL) { notes.push(`✅ 0 V meets VIL(max) ${formatVolts(VIL)}.`); }
            else { notes.push(`⚠️ 0 V does NOT meet VIL(max) ${formatVolts(VIL)} (rare; check assumptions).`); }
        }

        return notes;
    }, [VL, vihMin, vilMax]);

    const pullupAnalysis = useMemo(() => {
        const R = num(pullupOhms);
        const Cpf = num(busCapPf);
        const f = num(busSpeedHz);

        if (!Number.isFinite(R) || !Number.isFinite(Cpf) || !Number.isFinite(f) || R <= 0 || Cpf <= 0 || f <= 0) { return null; }

        const tr = approxRiseTimeSeconds(R, Cpf); // ~10-90%
        const bitT = 1 / f;

        // rule-of-thumb: rise time should be comfortably smaller than bit period
        const ratio = tr / bitT;

        let verdict = "OK";

        if (ratio > 0.3) { verdict = "Slow"; }

        if (ratio > 0.6) { verdict = "Very slow"; }

        return { tr, bitT, ratio, verdict };
    }, [pullupOhms, busCapPf, busSpeedHz]);

    const canUseDivider = useMemo(() => {
    // Divider is only meaningful for one-way high->low (push-pull) signals
        return direction === "oneWay" && signalType === "pushPull" && !needLevelUp;
    }, [direction, signalType, needLevelUp]);

    return (
        <div className="card shadow p-3">
            <h3 className="mb-2">Logic Level Converter Helper</h3>
            <p className="text-muted mb-3">
        Pick your signal type and direction, then choose a safe level shifting method (divider vs MOSFET vs translator IC).
            </p>

            {/* Basic configuration */}
            <div className="row g-3 mb-3">
                <div className="col-md-4">
                    <label className="form-label" htmlFor="llc-dir">Direction</label>
                    <select
                        id="llc-dir"
                        className="form-select"
                        value={direction}
                        onChange={(e) => setDirection(e.target.value)}
                    >
                        <option value="oneWay">One-way</option>
                        <option value="biDir">Bidirectional</option>
                    </select>
                </div>

                <div className="col-md-4">
                    <label className="form-label" htmlFor="llc-type">Signal type</label>
                    <select
                        id="llc-type"
                        className="form-select"
                        value={signalType}
                        onChange={(e) => setSignalType(e.target.value)}
                    >
                        <option value="pushPull">Push-pull (GPIO, SPI, UART TX)</option>
                        <option value="openDrain">Open-drain (I²C, wired-AND)</option>
                        <option value="analog">Analog-ish (ADC, sensor, audio)</option>
                    </select>
                </div>

                <div className="col-md-4">
                    <label className="form-label" htmlFor="llc-up">Need to level-up?</label>
                    <select
                        id="llc-up"
                        className="form-select"
                        value={needLevelUp ? "yes" : "no"}
                        onChange={(e) => setNeedLevelUp(e.target.value === "yes")}
                    >
                        <option value="no">High → Low (e.g. 5V → 3.3V)</option>
                        <option value="yes">Low → High (e.g. 3.3V → 5V)</option>
                    </select>
                </div>
            </div>

            {/* Domain voltages */}
            <div className="row g-3 mb-3">
                <div className="col-md-6">
                    <label className="form-label" htmlFor="llc-vhigh">High-voltage domain (V)</label>
                    <input
                        id="llc-vhigh"
                        type="number"
                        className="form-control"
                        value={vHighDomain}
                        onChange={(e) => setVHighDomain(e.target.value)}
                        step="0.1"
                    />
                </div>
                <div className="col-md-6">
                    <label className="form-label" htmlFor="llc-vlow">Low-voltage domain (V)</label>
                    <input
                        id="llc-vlow"
                        type="number"
                        className="form-control"
                        value={vLowDomain}
                        onChange={(e) => setVLowDomain(e.target.value)}
                        step="0.1"
                    />
                </div>
            </div>

            {/* Recommendations */}
            <div className="alert alert-info py-2 mb-3">
                <div className="fw-semibold mb-1">Recommendation</div>
                {recommended.warnings.length > 0 && (
                    <ul className="mb-2">
                        {recommended.warnings.map((w) => (
                            <li key={w}>{w}</li>
                        ))}
                    </ul>
                )}
                <ul className="mb-0">
                    {recommended.tips.map((t) => (
                        <li key={t.title}>
                            <strong>{t.title}:</strong> {t.body}
                        </li>
                    ))}
                </ul>
            </div>

            {/* Threshold checker (optional) */}
            <div className="border rounded p-2 mb-3">
                <div className="fw-semibold mb-1">Optional threshold check (helps decide if level-up is needed)</div>
                <div className="small text-muted mb-2">
          If you know the receiving device’s VIH(min) / VIL(max), plug them in. Otherwise skip.
                </div>

                <div className="row g-2">
                    <div className="col-md-6">
                        <label className="form-label small" htmlFor="llc-vih">Receiving VIH(min) (V)</label>
                        <input
                            id="llc-vih"
                            type="number"
                            className="form-control"
                            value={vihMin}
                            onChange={(e) => setVihMin(e.target.value)}
                            step="0.01"
                            placeholder="e.g. 2.0"
                        />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label small" htmlFor="llc-vil">Receiving VIL(max) (V)</label>
                        <input
                            id="llc-vil"
                            type="number"
                            className="form-control"
                            value={vilMax}
                            onChange={(e) => setVilMax(e.target.value)}
                            step="0.01"
                            placeholder="e.g. 0.8"
                        />
                    </div>
                </div>

                {thresholdCheck && (
                    <div className="alert alert-secondary py-2 mt-2 mb-0 small">
                        {thresholdCheck.map((n) => (
                            <div key={n}>{n}</div>
                        ))}
                    </div>
                )}
            </div>

            {/* Divider calculator */}
            <div className={`border rounded p-2 mb-3 ${canUseDivider ? "" : "opacity-75"}`}>
                <div className="fw-semibold mb-1">Resistor Divider Helper (one-way high → low)</div>
                {!canUseDivider && (
                    <div className="small text-muted mb-2">
            Divider is mainly for <strong>one-way push-pull</strong> high→low signals. For bidirectional or open-drain, use MOSFET/IC methods.
                    </div>
                )}

                <div className="row g-2">
                    <div className="col-md-4">
                        <label className="form-label small" htmlFor="llc-div-vout">Target Vout (V)</label>
                        <input
                            id="llc-div-vout"
                            type="number"
                            className="form-control"
                            value={dividerTargetVout}
                            onChange={(e) => setDividerTargetVout(e.target.value)}
                            step="0.01"
                            disabled={!canUseDivider}
                        />
                    </div>
                    <div className="col-md-4">
                        <label className="form-label small" htmlFor="llc-div-rtotal">R1 + R2 target (Ω)</label>
                        <input
                            id="llc-div-rtotal"
                            type="number"
                            className="form-control"
                            value={dividerRtotal}
                            onChange={(e) => setDividerRtotal(e.target.value)}
                            step="100"
                            disabled={!canUseDivider}
                        />
                        <div className="small text-muted mt-1">10k–100k is a typical range.</div>
                    </div>
                    <div className="col-md-4">
                        <div className="small text-muted mt-4">
              Vin assumed: <strong>{formatVolts(VH ?? NaN)}</strong> → Vout target
                        </div>
                    </div>
                </div>

                {canUseDivider && dividerAuto && (
                    <div className="alert alert-secondary py-2 mt-2 mb-0 small">
            Suggested divider: <strong>R1 ≈ {formatOhms(dividerAuto.R1)}</strong>,{" "}
                        <strong>R2 ≈ {formatOhms(dividerAuto.R2)}</strong> (Vout/Vin ≈ {(dividerAuto.ratio * 100).toFixed(1)}%)
                        <div className="text-muted mt-1">
              Wiring: Vin → <strong>R1</strong> → node(Vout) → <strong>R2</strong> → GND.
                        </div>
                    </div>
                )}

                <hr />

                <div className="fw-semibold mb-1">Manual check (enter R1/R2)</div>
                <div className="row g-2">
                    <div className="col-md-6">
                        <label className="form-label small" htmlFor="llc-r1">R1 (top, Ω)</label>
                        <input
                            id="llc-r1"
                            type="number"
                            className="form-control"
                            value={dividerR1}
                            onChange={(e) => setDividerR1(e.target.value)}
                            step="1"
                            disabled={!canUseDivider}
                            placeholder="e.g. 6800"
                        />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label small" htmlFor="llc-r2">R2 (bottom, Ω)</label>
                        <input
                            id="llc-r2"
                            type="number"
                            className="form-control"
                            value={dividerR2}
                            onChange={(e) => setDividerR2(e.target.value)}
                            step="1"
                            disabled={!canUseDivider}
                            placeholder="e.g. 10000"
                        />
                    </div>
                </div>

                {canUseDivider && dividerManual && (
                    <div className="alert alert-secondary py-2 mt-2 mb-0 small">
            Divider result: Vin {formatVolts(dividerManual.Vin)} → Vout {formatVolts(dividerManual.Vout)}
                    </div>
                )}
            </div>

            {/* MOSFET / I2C pull-up guidance */}
            <div className="border rounded p-2">
                <div className="fw-semibold mb-1">MOSFET / Open-Drain Pull-up Sizing (I²C-style)</div>
                <div className="small text-muted mb-2">
          Pull-ups control rise time. Too weak → slow edges. Too strong → more current when low.
                </div>

                <div className="row g-2">
                    <div className="col-md-4">
                        <label className="form-label small" htmlFor="llc-pullup">Pull-up (Ω)</label>
                        <input
                            id="llc-pullup"
                            type="number"
                            className="form-control"
                            value={pullupOhms}
                            onChange={(e) => setPullupOhms(e.target.value)}
                            step="100"
                            placeholder="e.g. 4700"
                        />
                    </div>
                    <div className="col-md-4">
                        <label className="form-label small" htmlFor="llc-cap">Estimated bus capacitance (pF)</label>
                        <input
                            id="llc-cap"
                            type="number"
                            className="form-control"
                            value={busCapPf}
                            onChange={(e) => setBusCapPf(e.target.value)}
                            step="10"
                            placeholder="e.g. 100"
                        />
                    </div>
                    <div className="col-md-4">
                        <label className="form-label small" htmlFor="llc-speed">Bus speed (Hz)</label>
                        <input
                            id="llc-speed"
                            type="number"
                            className="form-control"
                            value={busSpeedHz}
                            onChange={(e) => setBusSpeedHz(e.target.value)}
                            step="1000"
                            placeholder="e.g. 100000"
                        />
                    </div>
                </div>

                {pullupAnalysis && (
                    <div className="alert alert-secondary py-2 mt-2 mb-0 small">
            Estimated 10–90% rise time ≈ <strong>{(pullupAnalysis.tr * 1e6).toFixed(1)} µs</strong> (rough RC)
                        <div className="text-muted">
              Bit period at {formatHz(num(busSpeedHz) ?? NaN)} ≈ {(pullupAnalysis.bitT * 1e6).toFixed(1)} µs → ratio {pullupAnalysis.ratio.toFixed(2)} (
                            <strong>{pullupAnalysis.verdict}</strong>)
                        </div>
                        {pullupAnalysis.verdict !== "OK" && (
                            <div className="mt-1">
                Suggestion: lower pull-ups (e.g., 4.7k → 2.2k) or reduce capacitance / speed.
                            </div>
                        )}
                    </div>
                )}

                <div className="small text-muted mt-2">
          Classic MOSFET shifter checklist: N-MOSFET (e.g., BSS138), <strong>gate to low-voltage side</strong>, pull-ups on both sides, only for open-drain style signaling.
                </div>
            </div>
        </div>
    );
}
