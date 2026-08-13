import { useState, useEffect } from "react"
import storage from "../utils/localStorage"

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [state, setState] = useState<T>(() => {
    const fromStorage = storage.get<T>(key)
    return fromStorage ?? initialValue
  })

  useEffect(() => {
    try {
      storage.set<T>(key, state)
    } catch (e) {
      console.error("useLocalStorage effect error:", e)
    }
  }, [key, state])

  const remove = () => {
    storage.remove(key)
    setState(initialValue)
  }

  return [state, setState, remove] as const
}

export default useLocalStorage
