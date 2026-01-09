// src/layout/ToolSidebar.jsx
export default function ToolSidebar({ activeTool, onSelectTool }) {
    const makeItem = (key, label) => (
        <button
            key={key}
            className={`list-group-item list-group-item-action ${
                activeTool === key ? "active" : ""
            }`}
            onClick={() => onSelectTool(key)}
            data-bs-dismiss="offcanvas"
        >
            {label}
        </button>
    );

    return (
        <div
            className="offcanvas offcanvas-start"
            tabIndex="-1"
            id="sidebarOffcanvas"
            aria-labelledby="sidebarOffcanvasLabel"
        >
            <div className="offcanvas-header">
                <h5 className="offcanvas-title" id="sidebarOffcanvasLabel">
          Tools
                </h5>
                <button
                    type="button"
                    className="btn-close text-reset"
                    data-bs-dismiss="offcanvas"
                    aria-label="Close"
                ></button>
            </div>

            <div className="offcanvas-body p-0">
                <div className="list-group list-group-flush">
                    <div className="list-group-item small fw-bold text-muted">
                        Core Helpers
                    </div>
                    {makeItem("resistorColor", "Resistor Color Code Helper")}
                    {makeItem("ledSeries", "LED Series Resistor Calculator")}
                    {makeItem("seriesParallel", "Series / Parallel Resistor Helper")}
                    {makeItem("voltageDivider", "Voltage Divider Visualizer")}
                    {makeItem("ohmsWheel", "Ohm's Law Wheel")}
                    {makeItem("rcTime", "RC Time Constant Explorer")}

                    <div className="list-group-item small fw-bold text-muted">
                        Device Helpers
                    </div>
                    {makeItem("diodeLed", "Diode / LED Polarity Helper")}
                    {makeItem("transistorPinout", "Transistor Pinout Helper")}
                    {makeItem("logicLevel", "Logic Level Converter Helper")}

                    <div className="list-group-item small fw-bold text-muted">
                        Design Helpers
                    </div>
                    {makeItem("decouplingPlanner", "Decoupling Capacitor Planner")}
                    {makeItem("pullupCalculator", "Pull-Up / Pull-Down Calculator")}
                    {makeItem("debounceHelper", "Switch Debounce Helper")}

                    <div className="list-group-item small fw-bold text-muted">
                        Debug / Repair
                    </div>
                    {makeItem("benchChecklist", "Bench Checklist Helper")}
                    {makeItem("thermalChecklist", "Thermal “What's Hot?” Helper")}
                    {makeItem("continuityMap", "Continuity Map Helper")}
                    {makeItem("railTree", "Voltage Rail Tree Helper")}

                    <div className="list-group-item small fw-bold text-muted">
                        PCB Design
                    </div>
                    {makeItem("traceWidth", "PCB Trace Width Calculator")}
                    {makeItem("ledPattern", "LED Pattern / Blinker Designer")}
                    {makeItem("regulatorPlanner", "Voltage Regulator Planner")}

                    <div className="list-group-item small fw-bold text-muted">
                        Reference
                    </div>
                    {makeItem("smdViewer", "SMD Package Viewer")}
                    {makeItem("cheatCards", "Cheat Cards / Quick Reference")}
                </div>
            </div>
        </div>
    );
}
