import { useState } from 'react';
import '@/Styles/led-graphic.css';

import {
    COLOR_HEX,
    formatOhms,
    formatPower,
    formatCurrent,
    ohmsTo4BandColors,
    findNearestE12,
} from '../Utils/resistorUtils';

export default function LedSeriesResistorCalculator() {
    const [vs, setVs] = useState(5); // Supply voltage (V)
    const [vf, setVf] = useState(2); // LED forward voltage (V)
    const [currentmA, setCurrentmA] = useState(20); // Desired current (mA)

    const Vs = parseFloat(vs);
    const Vf = parseFloat(vf);
    const iMa = parseFloat(currentmA);

    let result;

    if (!Number.isFinite(Vs) || !Number.isFinite(Vf) || !Number.isFinite(iMa)) {
        result = { error: 'Enter numeric values for all fields.' };
    } else if (iMa <= 0) {
        result = { error: 'Desired current must be greater than 0 mA.' };
    } else if (Vs <= Vf) {
        result = { error: 'Supply voltage must be greater than LED forward voltage.' };
    } else {
        const I = iMa / 1000; // to amps
        const exactR = (Vs - Vf) / I; // ohms
        const exactP = I * I * exactR; // watts

        const nearestE12 = findNearestE12(exactR);
        let nearestCurrent = null;
        let nearestPower = null;

        if (nearestE12 != null) {
            nearestCurrent = (Vs - Vf) / nearestE12;
            nearestPower = nearestCurrent * nearestCurrent * nearestE12;
        }

        result = {
            Vs,
            Vf,
            I,
            exactR,
            exactP,
            nearestE12,
            nearestCurrent,
            nearestPower,
        };
    }

    const hasError = !!result.error;

    // Compute band colors for the mini resistor graphic
    const bandColors = result.nearestE12
        ? ohmsTo4BandColors(result.nearestE12)
        : null;

    return (
        <div className="card shadow p-3">
            <h3 className="mb-3">LED Series Resistor Calculator</h3>
            <p className="text-muted">
        Choose supply voltage, LED forward voltage, and desired LED current.
        This will compute the ideal series resistor and a nearest E12 resistor value.
            </p>

            <div className="row g-3">
                <div className="col-md-4">
                    <label className="form-label" htmlFor="supply-voltage">Supply Voltage (V<sub>s</sub>)</label>
                    <input
                        id="supply-voltage"
                        type="number"
                        className="form-control"
                        value={vs}
                        onChange={(e) => setVs(e.target.value)}
                        step="0.1"
                    />
                </div>
                <div className="col-md-4">
                    <label className="form-label" htmlFor="forward-voltage">LED Forward Voltage (V<sub>f</sub>)</label>
                    <input
                        id="forward-voltage"
                        type="number"
                        className="form-control"
                        value={vf}
                        onChange={(e) => setVf(e.target.value)}
                        step="0.1"
                    />
                </div>
                <div className="col-md-4">
                    <label className="form-label" htmlFor="desired-current">Desired Current (mA)</label>
                    <input
                        id="desired-current"
                        type="number"
                        className="form-control"
                        value={currentmA}
                        onChange={(e) => setCurrentmA(e.target.value)}
                        step="0.1"
                    />
                </div>
            </div>

            {/* Cute LED + resistor demo, now dynamic */}
            <div className="led-demo">
                <div className="led-bulb"></div>
                <div className="led-leg"></div>

                <div className="resistor-body-small">
                    {bandColors &&
            bandColors.map((colorName, idx) => (
                <div
                    key={idx}
                    className="resistor-band-small"
                    style={{
                        backgroundColor: COLOR_HEX[colorName] || 'transparent',
                    }}
                ></div>
            ))}
                    {!bandColors && (
                        <>
                            {/* fallback stripes if we don't have a value yet */}
                            <div
                                className="resistor-band-small"
                                style={{ backgroundColor: '#ff0000' }}
                            ></div>
                            <div
                                className="resistor-band-small"
                                style={{ backgroundColor: '#aa6600' }}
                            ></div>
                            <div
                                className="resistor-band-small"
                                style={{ backgroundColor: '#ffaa00' }}
                            ></div>
                            <div
                                className="resistor-band-small"
                                style={{ backgroundColor: '#DAA520' }}
                            ></div>
                        </>
                    )}
                </div>

                <div className="led-leg"></div>
            </div>

            <hr />

            {hasError
                ? (
                    <div className="alert alert-warning mt-2">{result.error}</div>
                )
                : (
                    <>
                        <h5>Results</h5>
                        <ul className="list-unstyled mb-3">
                            <li>
                                <strong>Exact series resistor:</strong>{' '}
                                {formatOhms(result.exactR)}
                            </li>
                            <li>
                                <strong>Power in resistor (ideal):</strong>{' '}
                                {formatPower(result.exactP)}
                            </li>
                        </ul>

                        {result.nearestE12 != null && (
                            <>
                                <h6>Nearest E12 value</h6>
                                <ul className="list-unstyled mb-0">
                                    <li>
                                        <strong>Suggested standard resistor:</strong>{' '}
                                        {formatOhms(result.nearestE12)}
                                    </li>
                                    <li>
                                        <strong>Current with this resistor:</strong>{' '}
                                        {formatCurrent(result.nearestCurrent)}
                                    </li>
                                    <li>
                                        <strong>Power in this resistor:</strong>{' '}
                                        {formatPower(result.nearestPower)}
                                    </li>
                                </ul>
                            </>
                        )}
                    </>
                )}

            <hr />
            <p className="text-muted small mb-0">
        Formula: R = (V<sub>s</sub> − V<sub>f</sub>) / I &nbsp;&nbsp;•&nbsp;&nbsp;
        P = I² · R
            </p>
        </div>
    );
}
