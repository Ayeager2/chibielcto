import { useMemo, useState } from 'react';
import '@/Styles/resistor.css';
import { DIGIT_COLOR_OPTIONS, MULTIPLIER_COLOR_OPTIONS, TOLERANCE_COLOR_OPTIONS } from '@/Utils/resistorUtils';

export default function ResistorCalculator() {
    const [bandCount, setBandCount] = useState(4);
    const [bands, setBands] = useState(Array(5).fill(''));

    const selectColor = (index, value) => {
        setBands((prev) => {
            const next = [...prev];
            next[index] = value;
            return next;
        });
    };

    const result = useMemo(() => {
        const [b1, b2, b3, b4, b5] = bands;

        if (bandCount === 4) {
            if (!b1 || !b2 || !b3 || !b4) { return null; }

            const d1 = DIGIT_COLOR_OPTIONS.find((c) => c.name === b1)?.value;
            const d2 = DIGIT_COLOR_OPTIONS.find((c) => c.name === b2)?.value;
            const mult = MULTIPLIER_COLOR_OPTIONS.find((c) => c.name === b3)?.value;
            const tol = TOLERANCE_COLOR_OPTIONS.find((c) => c.name === b4)?.value;
            const base = (d1 * 10 + d2) * mult;
            return { base, tol };
        }

        if (bandCount === 5) {
            if (!b1 || !b2 || !b3 || !b4 || !b5) { return null; }

            const d1 = DIGIT_COLOR_OPTIONS.find((c) => c.name === b1)?.value;
            const d2 = DIGIT_COLOR_OPTIONS.find((c) => c.name === b2)?.value;
            const d3 = DIGIT_COLOR_OPTIONS.find((c) => c.name === b3)?.value;
            const mult = MULTIPLIER_COLOR_OPTIONS.find((c) => c.name === b4)?.value;
            const tol = TOLERANCE_COLOR_OPTIONS.find((c) => c.name === b5)?.value;
            const base = (d1 * 100 + d2 * 10 + d3) * mult;
            return { base, tol };
        }

        return null;
    }, [bandCount, bands]);

    const bandConfig = bandCount === 4
        ? ['digit', 'digit', 'multiplier', 'tolerance']
        : ['digit', 'digit', 'digit', 'multiplier', 'tolerance'];

    return (
        <div className="card shadow p-3">
            <h3>Resistor Color Code Helper</h3>

            <div className="mb-3">
                <label htmlFor="band-count" className="form-label">Number of bands</label>
                <select
                    id="band-count"
                    className="form-select"
                    value={bandCount}
                    onChange={(e) => setBandCount(parseInt(e.target.value))}
                >
                    <option value={4}>4 Bands</option>
                    <option value={5}>5 Bands</option>
                </select>
            </div>

            {bandConfig.map((type, i) => (
                <div className="mb-3" key={i}>
                    <label className="form-label">
            Band {i + 1} ({type})
                    </label>
                    <select
                        className="form-select"
                        value={bands[i]}
                        onChange={(e) => selectColor(i, e.target.value)}
                    >
                        <option value="">Choose...</option>
                        {(type === 'digit'
                            ? DIGIT_COLOR_OPTIONS
                            : type === 'multiplier'
                                ? MULTIPLIER_COLOR_OPTIONS
                                : TOLERANCE_COLOR_OPTIONS)
                            .map((c) => (
                                <option key={c.name} value={c.name}>
                                    {c.label}
                                </option>
                            ))}
                    </select>
                </div>
            ))}

            {/* VISUAL RESISTOR */}
            <div className="resistor-body mt-4">
                {bandConfig.map((_, index) => (
                    <div
                        key={index}
                        className="resistor-band"
                        style={{ backgroundColor: bands[index] || 'transparent' }}
                    ></div>
                ))}
            </div>

            <hr />

            {result
                ? (
                    <div>
                        <p>
                            <strong>Value:</strong> {result.base} Ω
                        </p>
                        <p>
                            <strong>Tolerance:</strong> ±{result.tol}%
                        </p>
                    </div>
                )
                : (
                    <p className="text-muted fst-italic">Select all band colors...</p>
                )}
        </div>
    );
}
