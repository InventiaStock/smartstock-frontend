export function iamInterceptor(config) {
  try {
    const session = JSON.parse(localStorage.getItem('smartstock.session'))
    if (session?.token) config.headers.Authorization = `Bearer ${session.token}`
  } catch {
    // Continue without a saved session.
  }

  return config
}

export function iamSessionExpiredInterceptor(error) {
  const response = error?.response

  if (response?.status === 401 && response.data?.code === 'UNAUTHORIZED') {
    try {
      localStorage.removeItem('smartstock.session')
    } catch {
      // Continue to sign-in if storage is unavailable.
    }

    window.location.assign(`${import.meta.env.BASE_URL}sign-in`)
  }

  return Promise.reject(error)
}