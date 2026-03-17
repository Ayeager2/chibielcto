import { useEffect, useMemo, useState } from "react";
import { loadChecklistState, saveChecklistState } from "./checklistModels";

const STORAGE_KEY = "bench-thermal-helper-v1";

const TIMING_OPTIONS = [
    { id: "instant", label: "Instant (≤1–2 seconds)" },
    { id: "slow", label: "Slow (5–30 seconds)" },
    { id: "load", label: "Only under load" },
    { id: "unsure", label: "Not sure" },
];

const COMPONENT_TYPES = [
    { id: "ldo", label: "Linear Regulator (LDO)" },
    { id: "buck", label: "Switching Regulator (Buck/Boost)" },
    { id: "mcu", label: "MCU / Digital IC" },
    { id: "analog", label: "Op-Amp / Analog IC" },
    { id: "mosfet", label: "MOSFET / BJT" },
    { id: "diode", label: "Diode / LED" },
    { id: "resistor", label: "Resistor" },
    { id: "inductor", label: "Inductor" },
    { id: "trace", label: "Connector / Trace / Plane" },
    { id: "multi", label: "Not sure / Multiple parts" },
];

const SAFETY_ITEMS = [
    { id: "currentLimit", text: "Powered from a current-limited supply (or fused) for testing", required: true },
    { id: "limitLow", text: "Current limit set at/under expected draw for first power-up", required: true },
    { id: "noSmoke", text: "No visible smoke/sparks; power removed immediately if seen", required: true },
    { id: "briefTouch", text: "Touch test done with brief contact only (no long holds)", required: false },
    { id: "powerOffOhms", text: "Resistance/continuity checks are done with power OFF", required: false },
];

function buildCauseItems(timingId, componentId) {
    const base = [];

    if (timingId === "instant") {
        base.push(
            "Hard short on a rail (VCC ↔ GND) or a downstream load short",
            "Reversed polarity component (diode/electrolytic/IC)",
            "Wrong pinout/orientation (regulator pins swapped, IC rotated)",
        );
    } else if (timingId === "slow") {
        base.push(
            "Overcurrent (load is heavier than expected)",
            "Part dissipating heat as designed but beyond what the package can handle",
            "Thermal path/layout insufficient (no copper pour, no airflow)",
        );
    } else if (timingId === "load") {
        base.push(
            "Undersized part for the real load (current/thermal)",
            "Transient spikes (inrush, motors, LEDs, heaters) causing bursts of dissipation",
            "Control loop or switching losses rising under load",
        );
    }

    const byType = {
        ldo: [
            "Input voltage much higher than output (linear dissipation = (Vin−Vout)×I)",
            "Load shorted or drawing too much current",
            "Wrong pinout (VIN/GND/VOUT swapped) or wrong footprint",
            "Missing/incorrect output capacitor (stability issues)",
            "Reverse current from output into input (back-powering)",
            "Regulator is in thermal shutdown / current limit cycling",
        ],
        buck: [
            "Inductor/diode/MOSFET orientation or value is wrong",
            "Feedback divider wrong → output too high / unstable",
            "Layout issues (grounding, switching loop too large) causing losses",
            "Output short or heavy load beyond rating",
            "Input voltage outside recommended range",
            "Missing/incorrect input/output capacitors",
        ],
        mcu: [
            "Overvoltage on any IO pin (including external connectors)",
            "Pin driven above VCC when MCU unpowered (back-power through protection diodes)",
            "Wrong supply voltage (e.g., 5 V into 3.3 V MCU)",
            "Short on VCC rail near MCU",
            "Missing/bad decoupling near VCC pins",
            "ESD damage or latch-up event",
        ],
        analog: [
            "Input/output driven beyond rails (clamp currents heating the IC)",
            "Wrong supply voltage or polarity",
            "Load too heavy on output (driving low impedance)",
            "Oscillation (missing compensation / bad layout) causing heat",
            "Shorted output pin / miswired feedback",
        ],
        mosfet: [
            "MOSFET in linear region (gate not fully driven / wrong gate voltage)",
            "No/insufficient gate resistor or poor drive → switching losses",
            "Body diode conducting unexpectedly (orientation issue)",
            "Shorted load or inrush too high",
            "Wrong part (Rds(on) too high) or overheating from poor copper",
        ],
        diode: [
            "Reverse polarity / wrong orientation (conducting when it shouldn’t)",
            "Overcurrent (no/too small series resistor)",
            "Using a diode not rated for the current or frequency",
            "LED forward voltage mismatch + too much current",
        ],
        resistor: [
            "Power rating exceeded",
            "Wrong resistor value installed",
            "Resistor is acting as an unintended load to ground",
            "Resistor is in series with a shorted rail",
        ],
        inductor: [
            "Inductor saturation (too much current) → heat",
            "Wrong inductance/value for converter design",
            "High ripple current / poor core losses at frequency",
            "Short downstream causing high current",
        ],
        trace: [
            "Trace/plane carrying more current than intended",
            "Short between planes/traces near the hot spot",
            "Connector pinout mismatch (feeding power into signal pin)",
            "Underrated connector or loose contact causing I²R heating",
        ],
        multi: [
            "Start with rails: check VCC↔GND resistance and current draw",
            "Find the first rail in the chain that collapses or draws excessive current",
            "Use IPA/freeze spray/thermal cam trick (if available) to locate the hot spot",
        ],
    };

    return [...base, ...(byType[componentId] || [])];
}

function computePowerFromInputs({ vAcross, current, resistance }) {
    const V = parseFloat(vAcross);
    const I = parseFloat(current);
    const R = parseFloat(resistance);

    const hasV = Number.isFinite(V);
    const hasI = Number.isFinite(I);
    const hasR = Number.isFinite(R);

    if (hasV && hasI) { return { watts: V * I, note: "P = V × I" }; }

    if (hasV && hasR && R > 0) { return { watts: (V * V) / R, note: "P = V² / R" }; }

    if (hasI && hasR) { return { watts: I * I * R, note: "P = I² × R" }; }

    return null;
}

function rankLikelyCauses({ timingId, componentId, checkedCauseTexts, safetyOk }) {
    const ranked = [];
    const checked = new Set(checkedCauseTexts);

    if (!safetyOk) {
        ranked.push({
            title: "No current limiting / safety gate not satisfied",
            why: "If a part is hot and you aren’t current-limited, you can destroy parts fast.",
            next: ["Power off now", "Use a bench supply with current limit (start low)", "Re-test for shorts before powering again"],
        });
        return ranked;
    }

    if (timingId === "instant") {
        ranked.push({
            title: "Hard short or reversed/pinout error",
            why: "Instant heat strongly correlates with a short or a wrong orientation/pinout.",
            next: [
                "Power off → measure resistance VCC↔GND (and each rail↔GND)",
                "Inspect polarity/orientation (electrolytics, diodes, IC pin 1)",
                "If possible, isolate loads (lift regulator output or remove suspect IC)",
            ],
        });
    } else if (timingId === "slow") {
        ranked.push({
            title: "Over-dissipation (load too high or Vin−Vout too large)",
            why: "Slow warm-up often means the part is dissipating real power as heat.",
            next: ["Measure current draw vs expectation", "Reduce input voltage (if safe) and see if heat drops", "Disconnect load and compare behavior"],
        });
    } else if (timingId === "load") {
        ranked.push({
            title: "Undersized part / switching losses / inrush spikes",
            why: "Heat under load points to stress conditions: current, ripple, or drive losses.",
            next: ["Measure temperature vs load steps", "Check inrush or transient spikes (scope if available)", "Verify component ratings and drive"],
        });
    }

    if (componentId === "ldo") {
        ranked.unshift({
            title: "Linear regulator dissipating too much power",
            why: "LDOs burn (Vin−Vout)×I as heat. It adds up fast.",
            next: ["Measure Vin, Vout, and Iout", "Check for downstream short on Vout", "If Vin is high, consider a buck pre-regulator"],
        });
    }

    if (componentId === "mcu") {
        ranked.unshift({
            title: "MCU latch-up / back-powering through IO",
            why: "Hot MCU is usually power/IO abuse, not firmware.",
            next: ["Check IO connected to higher-voltage domains", "Ensure no pin is driven when VCC is off", "Add series resistors / clamp strategy where needed"],
        });
    }

    if (componentId === "mosfet") {
        ranked.unshift({
            title: "MOSFET not fully enhanced / switching losses",
            why: "Partial gate drive turns MOSFETs into heaters.",
            next: ["Confirm gate voltage relative to source", "Check driver strength and switching frequency", "Verify part choice (Rds(on)) and copper/thermal"],
        });
    }

    if (checked.size > 0) {
        ranked.push({
            title: "Items you checked are good suspects",
            why: "Turn each checkmark into a measurement or isolation test.",
            next: ["Validate each checked cause with a measurement (ohms, voltage, current)", "Change one variable at a time and observe heat"],
        });
    }

    // de-dupe
    const seen = new Set();
    return ranked.filter((x) => (seen.has(x.title) ? false : (seen.add(x.title), true)));
}

export default function ThermalHelper() {
    // Load once
    const initial = useMemo(() => loadChecklistState(STORAGE_KEY), []);
    const [safety, setSafety] = useState(() => initial.safety || {});
    const [timingId, setTimingId] = useState(() => initial.timingId || "instant");
    const [componentId, setComponentId] = useState(() => initial.componentId || "ldo");
    const [causeState, setCauseState] = useState(() => initial.causeState || {});
    const [vAcross, setVAcross] = useState(() => initial.vAcross ?? "");
    const [current, setCurrent] = useState(() => initial.current ?? "");
    const [resistance, setResistance] = useState(() => initial.resistance ?? "");

    // Save to localStorage when state changes (NO setState here)
    useEffect(() => {
        saveChecklistState(STORAGE_KEY, {
            safety,
            timingId,
            componentId,
            causeState,
            vAcross,
            current,
            resistance,
        });
    }, [safety, timingId, componentId, causeState, vAcross, current, resistance]);

    const causeItems = useMemo(() => buildCauseItems(timingId, componentId), [timingId, componentId]);

    const safetyOk = useMemo(() => {
        const required = SAFETY_ITEMS.filter((x) => x.required);
        return required.every((x) => !!safety[x.id]);
    }, [safety]);

    const checkedCauseTexts = useMemo(() => causeItems.filter((t) => !!causeState[t]), [causeItems, causeState]);

    const progress = useMemo(() => {
        const total = causeItems.length;
        const done = checkedCauseTexts.length;
        const pct = total === 0 ? 0 : Math.round((done / total) * 100);
        return { total, done, pct };
    }, [causeItems.length, checkedCauseTexts.length]);

    const power = useMemo(() => computePowerFromInputs({ vAcross, current, resistance }), [vAcross, current, resistance]);

    const ranked = useMemo(
        () => rankLikelyCauses({ timingId, componentId, checkedCauseTexts, safetyOk }),
        [timingId, componentId, checkedCauseTexts, safetyOk],
    );

    const handleToggleSafety = (id) => setSafety((prev) => ({ ...(prev || {}), [id]: !prev?.[id] }));
    const handleToggleCause = (text) => setCauseState((prev) => ({ ...(prev || {}), [text]: !prev?.[text] }));

    const resetAll = () => {
        setSafety({});
        setTimingId("instant");
        setComponentId("ldo");
        setCauseState({});
        setVAcross("");
        setCurrent("");
        setResistance("");
    };

    return (
        <div className="card shadow p-3">
            <div className="d-flex align-items-start justify-content-between gap-2 flex-wrap">
                <div>
                    <h3 className="mb-1">Thermal Helper: “What’s Getting Hot?”</h3>
                    <div className="text-muted small">A guided flow to diagnose unexpected heat without making the problem worse.</div>
                </div>
                <div>
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={resetAll}>
            Reset
                    </button>
                </div>
            </div>

            <hr />

            {/* Safety Gate */}
            <div className={`alert ${safetyOk ? "alert-success" : "alert-warning"} py-2`}>
                <div className="fw-semibold mb-1">Safety Gate</div>
                <div className="small mb-2">If you’re not current-limited, a “hot part” can become “dead board” fast.</div>
                <div className="row g-2">
                    {SAFETY_ITEMS.map((item) => (
                        <div className="col-md-6" key={item.id}>
                            <div className="form-check">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id={`safety-${item.id}`}
                                    checked={!!safety[item.id]}
                                    onChange={() => handleToggleSafety(item.id)}
                                />
                                <label className="form-check-label small" htmlFor={`safety-${item.id}`}>
                                    {item.text} {item.required && <span className="badge text-bg-danger ms-1">required</span>}
                                </label>
                            </div>
                        </div>
                    ))}
                </div>
                {!safetyOk && (
                    <div className="small mt-2">
                        <strong>Stop point:</strong> satisfy the required items before continuing diagnosis.
                    </div>
                )}
            </div>

            {/* Timing + Component */}
            <div className="row g-3 mb-3">
                <div className="col-md-6">
                    <div className="form-label fw-semibold">How fast does it get hot?</div>
                    <div className="border rounded p-2">
                        {TIMING_OPTIONS.map((opt) => (
                            <div className="form-check" key={opt.id}>
                                <input
                                    className="form-check-input"
                                    type="radio"
                                    name="timing"
                                    id={`timing-${opt.id}`}
                                    checked={timingId === opt.id}
                                    onChange={() => setTimingId(opt.id)}
                                />
                                <label className="form-check-label" htmlFor={`timing-${opt.id}`}>
                                    {opt.label}
                                </label>
                            </div>
                        ))}
                    </div>
                    <div className="small text-muted mt-2">
            Instant heat usually screams <em>short/polarity/pinout</em>. Slow heat usually screams <em>dissipation</em>.
                    </div>
                </div>

                <div className="col-md-6">
                    <label className="form-label fw-semibold" htmlFor="thermal-component-type">
            What is getting hot?
                    </label>
                    <select
                        id="thermal-component-type"
                        className="form-select"
                        value={componentId}
                        onChange={(e) => setComponentId(e.target.value)}
                    >
                        {COMPONENT_TYPES.map((x) => (
                            <option key={x.id} value={x.id}>
                                {x.label}
                            </option>
                        ))}
                    </select>
                    <div className="small text-muted mt-2">This changes the checklist to match the failure modes of that part class.</div>
                </div>
            </div>

            {/* Cause Checklist */}
            <div className="d-flex justify-content-between align-items-center mb-2">
                <div className="fw-semibold">Thermal Cause Checklist</div>
                <div className="small text-muted">
                    {progress.done} / {progress.total} checked
                </div>
            </div>

            <div className="progress mb-2" style={{ height: 10 }}>
                <div className="progress-bar" role="progressbar" style={{ width: `${progress.pct}%` }} />
            </div>

            <ul className="list-group mb-3">
                {causeItems.map((text) => {
                    const safeId = `cause-${btoa(unescape(encodeURIComponent(text))).slice(0, 12)}`;
                    return (
                        <li key={text} className="list-group-item d-flex align-items-start">
                            <div className="form-check">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id={safeId}
                                    checked={!!causeState[text]}
                                    onChange={() => handleToggleCause(text)}
                                />
                            </div>
                            <label
                                className="ms-2 form-check-label"
                                htmlFor={safeId}
                                style={{
                                    textDecoration: causeState[text] ? "line-through" : "none",
                                    opacity: causeState[text] ? 0.65 : 1,
                                }}
                            >
                                {text}
                            </label>
                        </li>
                    );
                })}
            </ul>

            {/* Optional quick power math */}
            <div className="border rounded p-2 mb-3">
                <div className="fw-semibold mb-1">Quick Power Math (optional)</div>
                <div className="small text-muted mb-2">Enter any two that make sense. This estimates dissipation.</div>

                <div className="row g-2">
                    <div className="col-md-4">
                        <label className="form-label small" htmlFor="thermal-vAcross">
              Voltage across part (V)
                        </label>
                        <input
                            id="thermal-vAcross"
                            type="number"
                            className="form-control"
                            value={vAcross}
                            onChange={(e) => setVAcross(e.target.value)}
                            step="0.01"
                            placeholder="e.g. 7"
                        />
                    </div>
                    <div className="col-md-4">
                        <label className="form-label small" htmlFor="thermal-current">
              Current through part (A)
                        </label>
                        <input
                            id="thermal-current"
                            type="number"
                            className="form-control"
                            value={current}
                            onChange={(e) => setCurrent(e.target.value)}
                            step="0.001"
                            placeholder="e.g. 0.2"
                        />
                    </div>
                    <div className="col-md-4">
                        <label className="form-label small" htmlFor="thermal-resistance">
              Resistance (Ω) (if relevant)
                        </label>
                        <input
                            id="thermal-resistance"
                            type="number"
                            className="form-control"
                            value={resistance}
                            onChange={(e) => setResistance(e.target.value)}
                            step="0.1"
                            placeholder="e.g. 33"
                        />
                    </div>
                </div>

                <div className="mt-2">
                    {power
                        ? (
                            <div className="alert alert-secondary py-2 mb-0 small">
              Estimated dissipation: <strong>{power.watts.toFixed(3)} W</strong>{" "}
                                <span className="text-muted">({power.note})</span>
                                <div className="text-muted mt-1">If that’s high for the package, heat is expected.</div>
                            </div>
                        )
                        : (
                            <div className="small text-muted">Tip: easiest combo is <strong>V</strong> + <strong>I</strong> → P.</div>
                        )}
                </div>
            </div>

            {/* Output */}
            <div className="fw-semibold mb-2">Likely Causes & Next Steps</div>
            {!safetyOk
                ? (
                    <div className="alert alert-danger py-2">
                        <strong>Stop:</strong> satisfy the required Safety Gate items before continuing diagnosis.
                    </div>
                )
                : (
                    ranked.map((item) => (
                        <div key={item.title} className="border rounded p-2 mb-2">
                            <div className="fw-semibold">{item.title}</div>
                            <div className="small text-muted">{item.why}</div>
                            <ul className="small mb-0 mt-2">
                                {item.next.map((n) => (
                                    <li key={n}>{n}</li>
                                ))}
                            </ul>
                        </div>
                    ))
                )}

            <hr />
            <div className="small text-muted mb-0">
        Tip: IPA + airflow (or freeze spray) can reveal the hot spot quickly — but do it safely and don’t power a hard short for long.
            </div>
        </div>
    );
}
