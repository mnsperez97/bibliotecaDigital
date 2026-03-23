import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`
    window.localStorage.setItem('bv_token', token)
  } else {
    delete api.defaults.headers.common.Authorization
    window.localStorage.removeItem('bv_token')
  }
}

const stored = typeof window !== 'undefined' ? window.localStorage.getItem('bv_token') : null
if (stored) setAuthToken(stored)

export async function login(email, password) {
  const { data } = await api.post('/auth/login', { email, password })
  setAuthToken(data.token)
  return data
}

export function logout() {
  setAuthToken(null)
}

export async function fetchCategorias() {
  const { data } = await api.get('/categorias')
  return data
}

export async function fetchSaberes(params = {}) {
  const { data } = await api.get('/saberes', { params })
  return data
}

export async function fetchSaber(id) {
  const { data } = await api.get(`/saberes/${id}`)
  return data
}

export async function createSaber(body) {
  const { data } = await api.post('/saberes', body)
  return data
}

export async function updateSaber(id, body) {
  const { data } = await api.patch(`/saberes/${id}`, body)
  return data
}

export async function deleteSaber(id) {
  await api.delete(`/saberes/${id}`)
}

export async function uploadArchivo(saberId, file) {
  const form = new FormData()
  form.append('archivo', file)
  const { data } = await api.post(`/saberes/${saberId}/archivos`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function deleteArchivo(id) {
  await api.delete(`/archivos/${id}`)
}

export async function fetchMetricas() {
  const { data } = await api.get('/admin/metricas')
  return data
}

export async function fetchLogs(limit = 50) {
  const { data } = await api.get('/admin/logs', { params: { limit } })
  return data
}

export async function createCategoria(nombre) {
  const { data } = await api.post('/admin/categorias', { nombre })
  return data
}

export default api
