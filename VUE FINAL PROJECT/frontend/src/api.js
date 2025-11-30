import axios from 'axios'

const api = axios.create({
  baseURL: '/api'
})

export const Users = {
  async list() {
    const { data } = await api.get('/users')
    return data
  },
  async create(payload) {
    const { data } = await api.post('/users', payload)
    return data
  },
  async update(id, payload) {
    const { data } = await api.put(`/users/${id}`, payload)
    return data
  },
  async remove(id) {
    const { data } = await api.delete(`/users/${id}`)
    return data
  }
}
export default api
