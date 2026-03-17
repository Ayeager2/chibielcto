/**
 * Shared checklist data model + helpers
 *
 * ChecklistTemplate
 * - id: string (stable key used for storage + routing)
 * - name: string
 * - description?: string
 * - items: string[] (default item text)
 *
 * ChecklistItemState
 * - text: string
 * - done: boolean
 *
 * ChecklistStateByTemplate
 * - { [templateId: string]: ChecklistItemState[] }
 */

export function buildDefaultItemState(items) {
    return (items || []).map((text) => ({ text, done: false }));
}

export function safeJsonParse(str, fallback) {
    try {
        const parsed = JSON.parse(str);
        return parsed ?? fallback;
    } catch {
        return fallback;
    }
}

export function loadChecklistState(storageKey) {
    if (typeof window === "undefined") { return {}; }

    const raw = window.localStorage.getItem(storageKey);
    return raw ? safeJsonParse(raw, {}) : {};
}

export function saveChecklistState(storageKey, state) {
    if (typeof window === "undefined") { return; }

    try {
        window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
    // ignore storage errors
    }
}

export function getTemplateItems(stateByTemplate, template) {
    const existing = stateByTemplate?.[template.id];

    if (existing && Array.isArray(existing)) { return existing; }

    return buildDefaultItemState(template.items);
}

export function toggleChecklistItem(stateByTemplate, templateId, index) {
    const current = stateByTemplate?.[templateId] || [];
    const next = current.map((item, i) =>
        i === index ? { ...item, done: !item.done } : item,
    );

    return {
        ...(stateByTemplate || {}),
        [templateId]: next,
    };
}

export function resetChecklistTemplate(stateByTemplate, template) {
    return {
        ...(stateByTemplate || {}),
        [template.id]: buildDefaultItemState(template.items),
    };
}

export function getChecklistProgress(itemsState) {
    const total = (itemsState || []).length;
    const done = (itemsState || []).filter((x) => x.done).length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    return { total, done, pct };
}
