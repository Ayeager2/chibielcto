import { useEffect, useMemo, useState } from "react";

/**
 * Built-in checklist templates.
 * You can tweak wording or add more later.
 */
const CHECKLIST_TEMPLATES = [
    {
        id: "power",
        name: "Power-Up Checks",
        description:
      "Before you power a new board, walk through these to avoid magic smoke.",
        items: [
            "Visually inspect for obvious solder bridges or shorts.",
            "Confirm polarity of all electrolytic capacitors and diodes.",
            "Check IC orientation (pin 1, notch, dot) matches the silkscreen.",
            "Verify jumpers / switches are in a safe default state.",
            "With a multimeter, check continuity between main VCC and GND (no hard short).",
            "Verify expected input voltage and connector pinout on the power source.",
            "Power from a current-limited supply at a low limit for the first turn-on.",
            "After power-on, measure main rail voltage(s) at test points or regulator outputs.",
            "Touch test: lightly feel if any ICs or regulators are getting suspiciously hot.",
        ],
    },
    {
        id: "postSolder",
        name: "Post-Solder / Rework Checklist",
        description:
      "After soldering or rework, sanity-check your work before powering again.",
        items: [
            "Clean flux residues from the work area (especially around fine-pitch pins).",
            "Inspect all joints under good light or magnification.",
            "Look for solder bridges between neighboring pins or pads.",
            "Check that all intended pins are actually soldered (no lifted or dry joints).",
            "Confirm you didn’t accidentally knock off nearby tiny passives.",
            "Re-check polarity and orientation for any replaced components.",
            "Verify that reworked nets still have continuity where expected.",
        ],
    },
    {
        id: "boardDead",
        name: "Board Seems Dead / No Life",
        description:
      "Systematic steps when a board shows no LEDs, no boot, no obvious activity.",
        items: [
            "Confirm the power supply is actually on and at the correct voltage.",
            "Measure voltage at the board input connector.",
            "Measure voltage on each regulator output rail (e.g., 5 V, 3.3 V, 1.8 V).",
            "Check for a short between main VCC and GND (board unpowered).",
            "Verify reset line state (is the MCU being held in reset?).",
            "Check clock source (crystal or oscillator) is present and oscillating if possible.",
            "Look for any LEDs that should indicate power or status (maybe reversed?).",
            "Probe key signals with a scope or logic probe (UART TX, clock lines, etc.).",
            "Check programming / boot mode pins or jumpers for correct settings.",
        ],
    },
];

const STORAGE_KEY = "bench-checklist-v1";

export default function BenchChecklist() {
    const [selectedId, setSelectedId] = useState("power");
    const [itemsState, setItemsState] = useState(() => {
        try {
            const stored = window.localStorage.getItem(STORAGE_KEY);

            if (stored) {
                const parsed = JSON.parse(stored);

                if (parsed && typeof parsed === "object") {
                    return parsed;
                }
            }
        } catch {
            // ignore JSON/parse errors, start clean
        }

        return {};
    });

    // Save to localStorage whenever itemsState changes
    useEffect(() => {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(itemsState));
        } catch {
            // ignore storage errors
        }
    }, [itemsState]);

    const selectedTemplate = useMemo(
        () =>
            CHECKLIST_TEMPLATES.find((tpl) => tpl.id === selectedId) ||
      CHECKLIST_TEMPLATES[0],
        [selectedId],
    );

    // Get the current checklist (fall back to defaults if no state yet)
    const currentItems = useMemo(() => {
        const existing = itemsState[selectedTemplate.id];

        if (existing && Array.isArray(existing)) {
            return existing;
        }

        return selectedTemplate.items.map((text) => ({ text, done: false }));
    }, [itemsState, selectedTemplate]);

    const handleToggleItem = (index) => {
        setItemsState((prev) => {
            const prevTemplateItems = prev[selectedTemplate.id] || currentItems;
            const nextTemplateItems = prevTemplateItems.map((item, i) =>
                i === index ? { ...item, done: !item.done } : item,
            );
            return {
                ...prev,
                [selectedTemplate.id]: nextTemplateItems,
            };
        });
    };

    const handleResetCurrent = () => {
        setItemsState((prev) => ({
            ...prev,
            [selectedTemplate.id]: selectedTemplate.items.map((text) => ({
                text,
                done: false,
            })),
        }));
    };

    const completedCount = currentItems.filter((i) => i.done).length;

    return (
        <div className="card shadow p-3">
            <h3 className="mb-3">Bench Debugging Checklists</h3>
            <p className="text-muted">
        Use these checklists to keep your troubleshooting systematic instead of
        random poking. Each template saves its progress locally in your
        browser.
            </p>

            {/* Template selector + reset */}
            <div className="d-flex align-items-center gap-2 mb-3 flex-wrap">
                <div>
                    <label className="form-label mb-1" htmlFor="checklist-template-select">Checklist template</label>
                    <select
                        id="checklist-template-select"
                        className="form-select"
                        value={selectedId}
                        onChange={(e) => setSelectedId(e.target.value)}
                    >
                        {CHECKLIST_TEMPLATES.map((tpl) => (
                            <option key={tpl.id} value={tpl.id}>
                                {tpl.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="ms-auto">
                    <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm mt-4"
                        onClick={handleResetCurrent}
                    >
            Reset this checklist
                    </button>
                </div>
            </div>

            {/* Template description */}
            <div className="alert alert-info py-2 small mb-3">
                {selectedTemplate.description}
            </div>

            {/* Progress summary */}
            <div className="d-flex justify-content-between align-items-center mb-2">
                <div className="small text-muted">
                    {completedCount} / {currentItems.length} items completed
                </div>
                <div className="flex-grow-1 ms-3">
                    <div className="progress" style={{ height: 10 }}>
                        <div
                            className="progress-bar"
                            role="progressbar"
                            style={{
                                width:
                  currentItems.length === 0
                      ? "0%"
                      : `${(completedCount / currentItems.length) * 100}%`,
                            }}
                            aria-valuenow={completedCount}
                            aria-valuemin={0}
                            aria-valuemax={currentItems.length}
                        />
                    </div>
                </div>
            </div>

            {/* Checklist items */}
            <ul className="list-group">
                {currentItems.map((item, index) => (
                    <li
                        key={index}
                        className="list-group-item d-flex align-items-start"
                    >
                        <div className="form-check">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                id={`check-${selectedTemplate.id}-${index}`}
                                checked={item.done}
                                onChange={() => handleToggleItem(index)}
                            />
                        </div>
                        <label
                            className="ms-2 form-check-label"
                            htmlFor={`check-${selectedTemplate.id}-${index}`}
                            style={{
                                textDecoration: item.done ? "line-through" : "none",
                                opacity: item.done ? 0.65 : 1,
                            }}
                        >
                            {item.text}
                        </label>
                    </li>
                ))}
            </ul>

            <hr className="mt-3" />

            <p className="small text-muted mb-0">
                Tip: You can keep this open on a tablet or second monitor while you
                work on a board, and reset per project or per board spin.
            </p>
        </div>
    );
}
