// src/App.jsx
import { useState } from "react";
import { ThemeProvider } from "@/Theme/ThemeProvider";

import MainNavbar from "@/Layout/MainNavbar";
import ToolSidebar from "@/Layout/ToolSidebar";

import ResistorCalculator from "@/Resistor/ResistorCalculator";
import LedSeriesResistorCalculator from "@/Resistor/LedSeriesResistorCalculator";
import SeriesParallelResistorHelper from "@/Resistor/SeriesParallelResistorHelper";
import VoltageDividerVisualizer from "@/VoltageDividerVisualizer/VoltageDividerVisualizer";
import OhmsLawWheel from "@/OhmsLawWheel/OhmsLawWheel";
import RCExplorer from "@/RCExplorer/RCExplorer";
import BenchChecklist from "@/BenchChecklist/BenchChecklist";
import DiodeLedHelper from "@/DiodeLedHelper/DiodeLedHelper";
import TransistorPinoutHelper from "@/TransistorPinoutHelper/TransistorPinoutHelper";
import PlaceholderTool from "./Common/PlaceholderTool";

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
            return <PlaceholderTool label="Logic Level Converter Helper" />;

        case "decouplingPlanner":
            return <PlaceholderTool label="Decoupling Capacitor Planner" />;
        case "pullupCalculator":
            return (
                <PlaceholderTool label="Pull-Up / Pull-Down Resistor Calculator" />
            );
        case "debounceHelper":
            return <PlaceholderTool label="Switch Debounce Helper" />;

        case "thermalChecklist":
            return <PlaceholderTool label="“What's Getting Hot?” Thermal Helper" />;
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
