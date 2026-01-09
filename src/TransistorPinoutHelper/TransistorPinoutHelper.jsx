import { useMemo, useState } from "react";

const TRANSISTORS = [
    {
        id: "2n3904",
        name: "2N3904 (NPN, TO-92)",
        family: "BJT",
        polarity: "NPN",
        package: "TO-92",
        orientationHint:
      "Flat side facing you, leads pointing down: left = Emitter, middle = Base, right = Collector.",
        pinout: [
            { pin: 1, label: "E", description: "Emitter" },
            { pin: 2, label: "B", description: "Base" },
            { pin: 3, label: "C", description: "Collector" },
        ],
        typicalUses: ["Low-signal switching", "Small-signal amplification"],
        notes: [
            "Very common general-purpose NPN transistor.",
            "Safe go-to for small low-voltage circuits (LED switching, small loads).",
        ],
    },
    {
        id: "2n3906",
        name: "2N3906 (PNP, TO-92)",
        family: "BJT",
        polarity: "PNP",
        package: "TO-92",
        orientationHint:
      "Flat side facing you, leads pointing down: left = Emitter, middle = Base, right = Collector.",
        pinout: [
            { pin: 1, label: "E", description: "Emitter" },
            { pin: 2, label: "B", description: "Base" },
            { pin: 3, label: "C", description: "Collector" },
        ],
        typicalUses: ["High-side switching (relative to NPN)", "Complement to 2N3904"],
        notes: [
            "PNP version of the 2N3904, used when you need a transistor that turns on when the base is pulled low.",
        ],
    },
    {
        id: "s8050",
        name: "S8050 (NPN, SOT-23/Through-hole variants)",
        family: "BJT",
        polarity: "NPN",
        package: "SOT-23 / TO-92-like",
        orientationHint:
      "SOT-23: flat top with text facing you, pins down: left = Base, middle (bottom) = Emitter, right = Collector. Always check the specific datasheet.",
        pinout: [
            { pin: 1, label: "B", description: "Base" },
            { pin: 2, label: "E", description: "Emitter" },
            { pin: 3, label: "C", description: "Collector" },
        ],
        typicalUses: ["Small NPN switch", "Driving LEDs or small loads from MCU pins"],
        notes: [
            "Very common in cheap boards and modules.",
            "Pinouts can vary by manufacturer/package, so always confirm with the PCB silkscreen or datasheet.",
        ],
    },
    {
        id: "irlz44n",
        name: "IRLZ44N (Logic-level N-channel MOSFET, TO-220)",
        family: "MOSFET",
        polarity: "N-channel",
        package: "TO-220",
        orientationHint:
      "Facing the front (text) of the TO-220 with leads downward: left = Gate, middle = Drain, right = Source.",
        pinout: [
            { pin: 1, label: "G", description: "Gate" },
            { pin: 2, label: "D", description: "Drain" },
            { pin: 3, label: "S", description: "Source" },
            { pin: "Tab", label: "D", description: "Tab is usually connected to Drain" },
        ],
        typicalUses: ["Logic-level load switching", "High-current DC load control"],
        notes: [
            "Logic-level N-MOSFET: gate can be driven directly from 5 V (and often 3.3 V) logic.",
            "Tab is electrically connected to Drain, so watch out for shorts to heatsinks or chassis.",
        ],
    },
    {
        id: "ao3407",
        name: "AO3407 (P-channel MOSFET, SOT-23)",
        family: "MOSFET",
        polarity: "P-channel",
        package: "SOT-23",
        orientationHint:
      "With the flat face and text towards you, pins downward: left = Gate, bottom = Source, right = Drain (typical). Check the datasheet for the exact variant.",
        pinout: [
            { pin: 1, label: "G", description: "Gate" },
            { pin: 2, label: "S", description: "Source" },
            { pin: 3, label: "D", description: "Drain" },
        ],
        typicalUses: ["High-side switching", "Reverse-polarity protection circuits"],
        notes: [
            "Common in laptop/phone/USB power paths.",
            "Used for ideal diode-like circuits and load switching where the source is tied to VIN.",
        ],
    },
    {
        id: "generic-npn",
        name: "Generic NPN BJT (TO-92 style)",
        family: "BJT",
        polarity: "NPN",
        package: "TO-92",
        orientationHint:
      "For many TO-92 NPNs: flat side facing you, leads down: E-B-C or C-B-E depending on part. Always confirm with the exact part number.",
        pinout: [
            {
                pin: 1,
                label: "?",
                description: "Check datasheet: could be E, C, or B depending on part.",
            },
            {
                pin: 2,
                label: "B",
                description: "Base is usually the middle lead, but not guaranteed.",
            },
            {
                pin: 3,
                label: "?",
                description: "Check datasheet: could be C or E.",
            },
        ],
        typicalUses: ["General small-signal switching", "Unknown TO-92 NPN on a board"],
        notes: [
            "When reverse-engineering, look at how the pins connect: emitter often goes to ground (NPN low-side switch).",
            "Use continuity mode and trace where each lead goes on the PCB.",
        ],
    },
];

export default function TransistorPinoutHelper() {
    const [selectedId, setSelectedId] = useState("2n3904");

    const selected = useMemo(
        () => TRANSISTORS.find((t) => t.id === selectedId) ?? TRANSISTORS[0],
        [selectedId],
    );

    return (
        <div className="tool-shell">
            <div className="card helper-card shadow p-3">
                <h3 className="helper-title mb-2">Transistor Pinout Helper</h3>
                <p className="helper-lead mb-3">
          Pick a common BJT or MOSFET to see its package, orientation hint, and
          pinout. Handy when you&apos;re staring at a tiny SOT-23 or TO-92 on a
          board.
                </p>

                {/* Selector */}
                <div className="mb-3">
                    <label className="form-label" htmlFor="transistor-select">
            Transistor
                    </label>
                    <select
                        id="transistor-select"
                        className="form-select"
                        value={selectedId}
                        onChange={(e) => setSelectedId(e.target.value)}
                    >
                        {TRANSISTORS.map((t) => (
                            <option key={t.id} value={t.id}>
                                {t.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="row g-3 mb-3">
                    {/* Summary */}
                    <div className="col-md-6">
                        <h6 className="mb-2">Summary</h6>
                        <ul className="list-unstyled small mb-2">
                            <li>
                                <strong>Family:</strong> {selected.family}
                            </li>
                            <li>
                                <strong>Polarity:</strong> {selected.polarity}
                            </li>
                            <li>
                                <strong>Package:</strong> {selected.package}
                            </li>
                        </ul>

                        {selected.typicalUses?.length > 0 && (
                            <>
                                <div className="small fw-semibold mb-1">Typical uses:</div>
                                <ul className="small mb-0">
                                    {selected.typicalUses.map((use, idx) => (
                                        <li key={idx}>{use}</li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </div>

                    {/* Orientation / pin graphic */}
                    <div className="col-md-6">
                        <h6 className="mb-2">Orientation &amp; Pinout</h6>

                        {/* was border rounded p-2 bg-body-secondary -> now helper-subpanel */}
                        <div className="helper-subpanel border mb-2">
                            <div className="small">{selected.orientationHint}</div>

                            <div
                                className="d-flex justify-content-center align-items-end mt-3"
                                style={{ minHeight: 80 }}
                            >
                                {selected.package === "TO-220"
                                    ? (
                                        <div className="text-center">
                                            <div
                                                className="bg-body border border-secondary rounded mb-2 mx-auto"
                                                style={{ width: 90, height: 40 }}
                                            >
                                                <div className="small mt-1">TO-220</div>
                                            </div>

                                            <div className="d-flex justify-content-between">
                                                {selected.pinout
                                                    .filter((p) => typeof p.pin === "number")
                                                    .map((p) => (
                                                        <div key={p.pin} className="text-center mx-1">
                                                            <div
                                                                className="bg-secondary mx-auto"
                                                                style={{ width: 4, height: 18 }}
                                                            />
                                                            <div style={{ fontSize: "0.7rem" }}>
                                                                {p.label}
                                                                <br />
                                                                <span className="text-body-secondary">
                                Pin {p.pin}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ))}
                                            </div>

                                            {selected.pinout.some((p) => p.pin === "Tab") && (
                                                <div className="small text-body-secondary mt-2">
                        Tab is connected to{" "}
                                                    {selected.pinout.find((p) => p.pin === "Tab")?.label}.
                                                </div>
                                            )}
                                        </div>
                                    )
                                    : (
                                        <div className="text-center">
                                            <div
                                                className="bg-body border border-secondary rounded-pill mb-2 mx-auto d-flex align-items-center justify-content-center"
                                                style={{ width: 90, height: 34 }}
                                            >
                                                <span className="small">{selected.package}</span>
                                            </div>
                                            <div className="d-flex justify-content-between">
                                                {selected.pinout
                                                    .filter((p) => typeof p.pin === "number")
                                                    .map((p) => (
                                                        <div key={p.pin} className="text-center mx-1">
                                                            <div
                                                                className="bg-secondary mx-auto"
                                                                style={{ width: 3, height: 16 }}
                                                            />
                                                            <div style={{ fontSize: "0.7rem" }}>
                                                                {p.label}
                                                                <br />
                                                                <span className="text-body-secondary">
                                Pin {p.pin}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ))}
                                            </div>
                                        </div>
                                    )}
                            </div>
                        </div>

                        {/* Pinout table */}
                        <table className="table table-sm helper-table mb-0">
                            <thead>
                                <tr>
                                    <th style={{ width: "20%" }}>Pin</th>
                                    <th style={{ width: "20%" }}>Label</th>
                                    <th>Notes</th>
                                </tr>
                            </thead>
                            <tbody>
                                {selected.pinout.map((p) => (
                                    <tr key={p.pin}>
                                        <td>{p.pin}</td>
                                        <td>{p.label}</td>
                                        <td className="small text-body-secondary">
                                            {p.description}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {selected.notes?.length > 0 && (
                    <>
                        <hr />
                        <h6>Tips</h6>
                        <ul className="small text-body-secondary mb-0">
                            {selected.notes.map((n, idx) => (
                                <li key={idx}>{n}</li>
                            ))}
                        </ul>
                    </>
                )}
            </div>
        </div>
    );
}
