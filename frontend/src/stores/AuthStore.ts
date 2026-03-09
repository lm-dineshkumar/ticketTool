import { makeAutoObservable, runInAction } from 'mobx';
import type { User, Tenant } from '../types';
import { authApi, tenantApi } from '../api/services';

export class AuthStore {
    user: User | null = null;
    tenants: Tenant[] = [];
    currentTenant: Tenant | null = null;
    isLoading = true;

    constructor() {
        makeAutoObservable(this);
        this.hydrate();
    }

    // ── Hydrate from localStorage on startup ──────────────────────────────
    private async hydrate() {
        const stored = localStorage.getItem('auth_tokens');
        if (stored) {
            try {
                const { user } = JSON.parse(stored);
                runInAction(() => { this.user = user; });
                await this.loadTenants();
            } catch { /* ignore corrupt data */ }
        }
        runInAction(() => { this.isLoading = false; });
    }

    // ── Auth Actions ──────────────────────────────────────────────────────
    async login(email: string, password: string) {
        const { data } = await authApi.login(email, password);
        const tokens = data.data;
        localStorage.setItem('auth_tokens', JSON.stringify(tokens));
        runInAction(() => { this.user = tokens.user; });
        await this.loadTenants();
    }

    async register(name: string, email: string, password: string) {
        const { data } = await authApi.register(name, email, password);
        const tokens = data.data;
        localStorage.setItem('auth_tokens', JSON.stringify(tokens));
        runInAction(() => { this.user = tokens.user; });
        await this.loadTenants();
    }

    logout() {
        localStorage.removeItem('auth_tokens');
        localStorage.removeItem('current_tenant');
        this.user = null;
        this.tenants = [];
        this.currentTenant = null;
    }

    // ── Tenant Management ─────────────────────────────────────────────────
    async loadTenants() {
        try {
            const { data } = await tenantApi.list();
            const list = data.data;
            const savedId = localStorage.getItem('current_tenant');
            runInAction(() => {
                this.tenants = list;
                const found = list.find((t) => t.id === savedId);
                if (found) this.currentTenant = found;
                else if (list.length > 0) this.setCurrentTenant(list[0]);
            });
        } catch { /* ignore */ }
    }

    setCurrentTenant(t: Tenant) {
        this.currentTenant = t;
        localStorage.setItem('current_tenant', t.id);
    }

    // ── Computed ──────────────────────────────────────────────────────────
    get isAuthenticated() { return !!this.user; }
    get tenantId() { return this.currentTenant?.id ?? ''; }
}
