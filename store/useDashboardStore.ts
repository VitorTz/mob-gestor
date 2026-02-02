import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Interface for Dashboard visibility states with persistence
 */
interface DashboardState {
  showSensitiveData: boolean;
  isExpanded: boolean;
  toggleSensitiveData: () => void;
  toggleExpanded: () => void;
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set) => ({
      showSensitiveData: false, // Security first: default to hidden
      isExpanded: true,        // Focus on workflow: default to expanded
      
      toggleSensitiveData: () => 
        set((state) => ({ showSensitiveData: !state.showSensitiveData })),
        
      toggleExpanded: () => 
        set((state) => ({ isExpanded: !state.isExpanded })),
    }),
    {
      name: 'dashboard-storage', // Unique name for AsyncStorage key
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);