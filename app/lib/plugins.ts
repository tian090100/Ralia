export const pluginCodes = ['member', 'online', 'pos', 'whatsapp'] as const;
export function subscriptionStatus(s: {
    starts: string;
    ends: string;
}, now = Date.now()): 'ACTIVE' | 'EXPIRED' | 'SCHEDULED' { return now >= Date.parse(s.ends) ? 'EXPIRED' : now < Date.parse(s.starts) ? 'SCHEDULED' : 'ACTIVE'; }
