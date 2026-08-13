export const storage = {
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key)
      if (raw === null) return null
      return JSON.parse(raw) as T
    } catch (e) {
      console.error("storage.get error:", e)
      return null
    }
  },
  set<T>(key: string, value: T) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (e) {
      console.error("storage.set error:", e)
    }
  },
  remove(key: string) {
    try {
      localStorage.removeItem(key)
    } catch (e) {
      console.error("storage.remove error:", e)
    }
  },
}

export default storage
