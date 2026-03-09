import { createContext, useContext } from 'react';
import { AuthStore } from './AuthStore';
import { DashboardStore } from './DashboardStore';
import { TicketStore } from './TicketStore';
import { ContactStore } from './ContactStore';
import { CompanyStore } from './CompanyStore';
import { GroupStore } from './GroupStore';
import { SettingsStore } from './SettingsStore';
import { NotificationStore } from './NotificationStore';

export class RootStore {
    authStore = new AuthStore();
    dashboardStore = new DashboardStore();
    ticketStore = new TicketStore();
    contactStore = new ContactStore();
    companyStore = new CompanyStore();
    groupStore = new GroupStore();
    settingsStore = new SettingsStore();
    notificationStore = new NotificationStore();
}

// Singleton instance
const rootStore = new RootStore();

// React context
const StoreContext = createContext<RootStore>(rootStore);

export const StoreProvider = StoreContext.Provider;
export const rootStoreInstance = rootStore;

// Hook to access any store
export function useStore() {
    return useContext(StoreContext);
}

// Convenience hooks for individual stores
export function useAuthStore() { return useStore().authStore; }
export function useDashboardStore() { return useStore().dashboardStore; }
export function useTicketStore() { return useStore().ticketStore; }
export function useContactStore() { return useStore().contactStore; }
export function useCompanyStore() { return useStore().companyStore; }
export function useGroupStore() { return useStore().groupStore; }
export function useSettingsStore() { return useStore().settingsStore; }
export function useNotificationStore() { return useStore().notificationStore; }
