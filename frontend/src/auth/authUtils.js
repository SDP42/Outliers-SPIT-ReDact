export function getCurrentUser() {
  const token = localStorage.getItem('cf_token')
  if (!token) return null
  try {
    const decoded = JSON.parse(atob(token))
    if (decoded && typeof decoded === 'object') {
      return decoded
    }
  } catch (e) {
    return null
  }
  return null
}

export function getUserRole() {
  const user = getCurrentUser()
  return user?.role || null
}
