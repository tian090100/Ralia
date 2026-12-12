export type Role = 'OWNER' | 'STAFF';
export function canMutate(role: Role, action: string, kind?: string) {
    if (role === 'OWNER')
        return true;
    return ['book', 'reschedule', 'complete', 'complete_order'].includes(action) || (action === 'payment' && kind === 'PAYMENT');
}
export function canManage(role: Role) { return role === 'OWNER'; }
