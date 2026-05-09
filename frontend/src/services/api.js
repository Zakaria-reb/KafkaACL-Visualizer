import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  timeout: 30000,
})

export const fetchACLs    = () => api.get('/api/acls')
export const fetchTopics  = () => api.get('/api/topics')
export const fetchAlerts  = () => api.get('/api/alerts')
export const fetchSummary = () => api.get('/api/summary')

export const createTopic = (name, partitions = 1) =>
  api.post('/api/topics', { name, partitions })

export default api
