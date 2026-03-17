export default function PlaceholderTool({ label }) {
    return (
        <div className="card helper-card shadow p-3">
            <h3 className="mb-2">{label}</h3>
            <p className="text-body-secondary mb-0">
                This tool is planned but not implemented yet.
            </p>
        </div>
    );
}
