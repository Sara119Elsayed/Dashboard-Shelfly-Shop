import { api } from '../lib/api'

export async function getUsers(limit = 30, skip = 0) {
  const { data } = await api.get('/users', { params: { limit, skip } })
  return data
}

export async function getUser(id) {
  const { data } = await api.get(`/users/${id}`)
  return data
}

export async function addUser(payload) {
  const { data } = await api.post('/users/add', payload)
  return data
}

export async function editUser(id, payload) {
  const { data } = await api.put(`/users/${id}`, payload)
  return data
}

export async function deleteUser(id) {
  const { data } = await api.delete(`/users/${id}`)
  return data
}
