import { create } from 'zustand'
import type { Plan, UserProfile } from '@/lib/types/user'

interface UserState {
  profile: UserProfile | null
  isLoading: boolean
  setProfile: (profile: UserProfile | null) => void
  setLoading: (v: boolean) => void
  isPro: () => boolean
}

export const useUserStore = create<UserState>((set, get) => ({
  profile: null,
  isLoading: true,

  setProfile: (profile) => set({ profile, isLoading: false }),
  setLoading: (v) => set({ isLoading: v }),

  isPro: () => {
    const p = get().profile
    if (!p) return false
    if (p.plan !== 'pro') return false
    if (p.planExpiresAt && new Date(p.planExpiresAt) < new Date()) return false
    return true
  },
}))
