// src/App.jsx

import { useState } from "react";
import ThermalHelper from "./components/Bench/ThermalHelper";
import BenchChecklist from "./components/BenchChecklist/BenchChecklist";
import PlaceholderTool from "./components/Common/PlaceholderTool";
import DiodeLedHelper from "./components/DiodeLedHelper/DiodeLedHelper";
import OhmsLawWheel from "./components/OhmsLawWheel/OhmsLawWheel";
import RCExplorer from "./components/RCExplorer/RCExplorer";
import LedSeriesResistorCalculator from "./components/Resistor/LedSeriesResistorCalculator";
import ResistorCalculator from "./components/Resistor/ResistorCalculator";
import SeriesParallelResistorHelper from "./components/Resistor/SeriesParallelResistorHelper";
import TransistorPinoutHelper from "./components/TransistorPinoutHelper/TransistorPinoutHelper";
import VoltageDividerVisualizer from "./components/VoltageDividerVisualizer/VoltageDividerVisualizer";
import { ThemeProvider } from "./Theme/ThemeProvider";
import MainNavbar from "./components/Layout/MainNavbar";
import ToolSidebar from "./components/Layout/ToolSidebar";
import LogicLevelHelper from "./components/Bench/LogicLevelHelper";

function renderTool(activeTool) {
    switch (activeTool) {
        case "resistorColor":
            return <ResistorCalculator />;
        case "ledSeries":
            return <LedSeriesResistorCalculator />;
        case "seriesParallel":
            return <SeriesParallelResistorHelper />;
        case "voltageDivider":
            return <VoltageDividerVisualizer />;
        case "ohmsWheel":
            return <OhmsLawWheel />;
        case "rcTime":
            return <RCExplorer />;
        case "benchChecklist":
            return <BenchChecklist />;

        case "diodeLed":
            return <DiodeLedHelper />;
        case "transistorPinout":
            return <TransistorPinoutHelper />;
        case "logicLevel":
            return <LogicLevelHelper />;

        case "decouplingPlanner":
            return <PlaceholderTool label="Decoupling Capacitor Planner" />;
        case "pullupCalculator":
            return (
                <PlaceholderTool label="Pull-Up / Pull-Down Resistor Calculator" />
            );
        case "debounceHelper":
            return <PlaceholderTool label="Switch Debounce Helper" />;

        case "thermalChecklist":
            return <ThermalHelper />;
        case "continuityMap":
            return <PlaceholderTool label="Continuity Map Helper" />;
        case "railTree":
            return <PlaceholderTool label="Voltage Rail Tree Helper" />;

        case "traceWidth":
            return <PlaceholderTool label="PCB Trace Width Calculator" />;
        case "ledPattern":
            return <PlaceholderTool label="LED Pattern / Blinker Designer" />;
        case "regulatorPlanner":
            return <PlaceholderTool label="Voltage Regulator Planner" />;

        case "smdViewer":
            return <PlaceholderTool label="SMD Package Viewer" />;
        case "cheatCards":
            return <PlaceholderTool label="Quick-Reference Cheat Cards" />;

        default:
            return <ResistorCalculator />;
    }
}

export default function App() {
    const [activeTool, setActiveTool] = useState("resistorColor");

    return (
        <ThemeProvider>
            <div className="min-vh-100">
                <MainNavbar />
                <ToolSidebar activeTool={activeTool} onSelectTool={setActiveTool} />
                <main className="container py-4">{renderTool(activeTool)}</main>
            </div>
        </ThemeProvider>
    );
}
