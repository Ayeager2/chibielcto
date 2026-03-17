import { useMemo, useState } from "react";

const DEVICES = [
    {
        id: "signal-diode",
        type: "Diode",
        name: "Small Signal Diode (1N4148)",
        vfTypical: 0.7,
        vfRange: "0.6–0.9 V",
        testCurrentmA: 1,
        notes: [
            "Fast switching diode, used for logic-level signals and small currents.",
            "Forward drop around 0.6–0.8 V at a few mA.",
            "Cathode is usually marked with a stripe on the package.",
        ],
    },
    {
        id: "rectifier-diode",
        type: "Diode",
        name: "Rectifier Diode (1N400x family)",
        vfTypical: 0.8,
        vfRange: "0.7–1.1 V",
        testCurrentmA: 1,
        notes: [
            "General-purpose rectifier for mains/low-frequency power.",
            "Forward drop higher at rated currents (often near 1 V).",
            "Cathode end has the stripe; goes toward the more positive side in a clamp.",
        ],
    },
    {
        id: "schottky-diode",
        type: "Diode",
        name: "Schottky Diode",
        vfTypical: 0.3,
        vfRange: "0.2–0.4 V",
        testCurrentmA: 1,
        notes: [
            "Very low forward voltage, used for low-drop rectifiers and clamping.",
            "Great for protecting inputs and doing ORing of supplies.",
            "Still has a cathode stripe; don’t confuse low Vf with a short.",
        ],
    },
    {
        id: "led-red",
        type: "LED",
        name: "Red LED",
        vfTypical: 1.9,
        vfRange: "1.6–2.2 V",
        testCurrentmA: 5,
        notes: [
            "Classic red indicator LED.",
            "Anode is the longer lead; cathode often has a flat edge on the body.",
            "Too little current → very dim; too much → dead quickly.",
        ],
    },
    {
        id: "led-green",
        type: "LED",
        name: "Green LED",
        vfTypical: 2.1,
        vfRange: "1.8–2.4 V",
        testCurrentmA: 5,
        notes: [
            "Standard green indicator LED.",
            "Forward voltage a bit higher than red, similar polarity marking.",
        ],
    },
    {
        id: "led-blue",
        type: "LED",
        name: "Blue / White LED",
        vfTypical: 3.0,
        vfRange: "2.8–3.3 V",
        testCurrentmA: 5,
        notes: [
            "High Vf indicator LEDs (blue, white).",
            "Often won’t light at all from cheap DMM diode mode because the meter voltage is too low.",
            "Still follow the same polarity (long lead = anode, flat side = cathode).",
        ],
    },
];

function formatVolts(v) {
    if (!Number.isFinite(v)) { return "-"; }

    return v.toFixed(2).replace(/\.00$/, "") + " V";
}

function formatCurrent(mA) {
    if (!Number.isFinite(mA)) { return "-"; }

    return mA.toFixed(1).replace(/\.0$/, "") + " mA";
}

export default function DiodeLedHelper() {
    const [selectedId, setSelectedId] = useState("led-red");
    const [supplyVoltage, setSupplyVoltage] = useState("5");
    const [seriesResistor, setSeriesResistor] = useState("330");

    const selected = useMemo(
        () => DEVICES.find((d) => d.id === selectedId) ?? DEVICES[0],
        [selectedId],
    );

    const testCalc = useMemo(() => {
        const Vs = parseFloat(supplyVoltage);
        const R = parseFloat(seriesResistor);

        if (!Number.isFinite(Vs) || !Number.isFinite(R) || R <= 0) {
            return null;
        }

        const Vf = selected.vfTypical;
        const headroom = Vs - Vf;

        if (headroom <= 0) {
            return {
                warning:
                    "Supply voltage is not higher than the typical forward voltage. Current will be very small or zero.",
            };
        }

        const I = headroom / R; // amps
        return {
            Vs,
            R,
            Vf,
            I,
        };
    }, [selected, supplyVoltage, seriesResistor]);

    const isLed = selected.type === "LED";

    const directionLabel = isLed
        ? "Anode → Cathode (LED lights when forward biased)"
        : "Anode → Cathode (current flows when forward biased)";

    return (
        <div className="card shadow p-3">
            <h3 className="mb-3">Diode & LED Polarity Helper</h3>
            <p className="text-muted">
                Choose a diode or LED type to see its typical forward drop,
                polarity, and a safe way to test it without frying anything.
            </p>

            {/* Device selector */}
            <div className="mb-3">
                <label htmlFor="device-select" className="form-label">Device</label>
                <select
                    id="device-select"
                    className="form-select"
                    value={selectedId}
                    onChange={(e) => setSelectedId(e.target.value)}
                >
                    {DEVICES.map((d) => (
                        <option key={d.id} value={d.id}>
                            {d.name}
                        </option>
                    ))}
                </select>
            </div>

            {/* Symbol + polarity */}
            <div className="row g-3 mb-3">
                <div className="col-md-6">
                    <h6 className="mb-2">Symbol & Orientation</h6>
                    <div className="border rounded p-2 text-center">
                        {isLed
                            ? (
                                <div style={{ fontSize: "1.1rem", lineHeight: 1.6 }}>
                                    <div>
                                        <span style={{ fontWeight: "bold" }}>A</span>{" "}
                                    ─▶││─{" "}
                                        <span style={{ fontWeight: "bold" }}>K</span>
                                    </div>
                                    <div style={{ fontSize: "0.85rem" }}>
                                    A = Anode (positive) &nbsp;•&nbsp; K = Cathode
                                    (stripe / flat side)
                                    </div>
                                    <div style={{ marginTop: "0.4rem" }}>
                                        <span role="img" aria-label="led">
                                        💡
                                        </span>{" "}
                                    LED lights when A is more positive than K.
                                    </div>
                                </div>
                            )
                            : (
                                <div style={{ fontSize: "1.1rem", lineHeight: 1.6 }}>
                                    <div>
                                        <span style={{ fontWeight: "bold" }}>A</span>{" "}
                                    ─▶││─{" "}
                                        <span style={{ fontWeight: "bold" }}>K</span>
                                    </div>
                                    <div style={{ fontSize: "0.85rem" }}>
                                    Stripe on the package marks the{" "}
                                        <strong>cathode (K)</strong>.
                                    </div>
                                    <div style={{ marginTop: "0.4rem" }}>
                                    Current flows A → K when forward biased.
                                    </div>
                                </div>
                            )}
                    </div>
                    <div className="small text-muted mt-2">
                        {directionLabel}. In packages, the cathode is usually
                        marked with a stripe; for LEDs, the flat side and shorter
                        lead indicate cathode.
                    </div>
                </div>

                {/* Specs */}
                <div className="col-md-6">
                    <h6 className="mb-2">Typical Specs</h6>
                    <ul className="list-unstyled mb-2 small">
                        <li>
                            <strong>Type:</strong> {selected.type}
                        </li>
                        <li>
                            <strong>Typical V<sub>f</sub>:</strong>{" "}
                            {formatVolts(selected.vfTypical)}
                        </li>
                        <li>
                            <strong>Common V<sub>f</sub> range:</strong>{" "}
                            {selected.vfRange}
                        </li>
                        <li>
                            <strong>Gentle test current:</strong>{" "}
                            {formatCurrent(selected.testCurrentmA)}
                        </li>
                    </ul>
                    <ul className="small text-muted mb-0">
                        {selected.notes.map((line, idx) => (
                            <li key={idx}>{line}</li>
                        ))}
                    </ul>
                </div>
            </div>

            <hr />

            {/* Simple bench test helper */}
            <h5 className="mb-2">Bench Test Setup</h5>
            <p className="small text-muted">
                Use a bench supply and a series resistor to safely test an
                unknown diode/LED. Connect supply + → resistor →{" "}
                {isLed ? "LED anode" : "diode anode"} → device cathode → supply −.
            </p>

            <div className="row g-3 mb-3">
                <div className="col-md-4">
                    <label htmlFor="supply-voltage" className="form-label">Supply Voltage (V)</label>
                    <input
                        id="supply-voltage"
                        type="number"
                        className="form-control"
                        value={supplyVoltage}
                        onChange={(e) => setSupplyVoltage(e.target.value)}
                        step="0.1"
                    />
                </div>
                <div className="col-md-4">
                    <label htmlFor="series-resistor" className="form-label">Series Resistor (Ω)</label>
                    <input
                        id="series-resistor"
                        type="number"
                        className="form-control"
                        value={seriesResistor}
                        onChange={(e) => setSeriesResistor(e.target.value)}
                        step="1"
                    />
                </div>
            </div>

            {testCalc && testCalc.warning && (
                <div className="alert alert-warning py-1 small mb-3">
                    {testCalc.warning}
                </div>
            )}

            {testCalc && !testCalc.warning && (
                <div className="alert alert-secondary py-2 small mb-3">
                    With Vs = {formatVolts(testCalc.Vs)}, R = {testCalc.R} Ω,
                    and V<sub>f</sub> ≈ {formatVolts(testCalc.Vf)}, the test
                    current will be about{" "}
                    {formatCurrent(testCalc.I * 1000)}. That is a gentle test for
                    this device.
                </div>
            )}

            <hr />

            <p className="small text-muted mb-0">
                Tip: Many multimeters have a diode mode that can light red/green
                LEDs and show V<sub>f</sub>. Blue/white LEDs often need a bench
                supply because the diode-test voltage is too low.
            </p>
        </div>
    );
}
