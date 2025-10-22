import { create } from 'zustand'

interface QueueState {
  position: number | null
  isInQueue: boolean
  isConnecting: boolean
  setPosition: (position: number | null) => void
  setInQueue: (inQueue: boolean) => void
  setConnecting: (connecting: boolean) => void
  reset: () => void
}

export const useQueueStore = create<QueueState>((set) => ({
  position: null,
  isInQueue: false,
  isConnecting: false,
  
  setPosition: (position) => set({ position }),
  setInQueue: (inQueue) => set({ isInQueue: inQueue }),
  setConnecting: (connecting) => set({ isConnecting: connecting }),
  reset: () => set({ position: null, isInQueue: false, isConnecting: false }),
}))
