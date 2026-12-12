export async function manage(payload: unknown) { const r = await fetch('/api/manage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); const d = await r.json() as {
    error?: string;
}; if (!r.ok)
    throw Error(d.error); return d; }
