import axios from 'axios'
import { Supply, Order, Supplier, AnalyticsData, OrderRow, InventoryItem } from '@/lib/types'
import { API_ENDPOINTS } from './constants'

// Configure axios instance with default settings
const apiClient = axios.create({
  baseURL: '', // Using relative paths for Next.js proxy
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add request interceptor to include auth headers if needed
apiClient.interceptors.request.use(
  (config) => {
    // Add any global headers here (e.g., authorization token)
    // const token = localStorage.getItem('authToken')
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`
    // }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Add response interceptor for global error handling if needed
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle global errors here
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

// API service methods
export const ApiService = {
  // Orders API
  getOrders: (): Promise<OrderRow[]> => {
    return apiClient.get(API_ENDPOINTS.ORDERS).then(res => res.data)
  },

  runAutoAssignment: (): Promise<any> => {
    return apiClient.post(API_ENDPOINTS.ORDERS, { runAssignment: true, includeLog: true }).then(res => res.data)
  },

  // Supply API
  getSupply: (): Promise<Supply[]> => {
    return apiClient.get(API_ENDPOINTS.SUPPLY).then(res => res.data)
  },

  relocateSupply: (data: { itemId: string; fromWarehouse: string; toWarehouse: string; quantity: number }): Promise<any> => {
    return apiClient.post(API_ENDPOINTS.SUPPLY, data).then(res => res.data)
  },

  // Analytics API
  getAnalytics: (): Promise<AnalyticsData> => {
    return apiClient.get(API_ENDPOINTS.ANALYTICS).then(res => res.data)
  },

  // Inventory API
  getInventory: (): Promise<InventoryItem[]> => {
    return apiClient.get(API_ENDPOINTS.INVENTORY).then(res => res.data)
  },

  // Mock data API (used by MockDataService)
  getMockSupply: (): Promise<Supply[]> => {
    return apiClient.get(API_ENDPOINTS.MOCK_SUPPLY).then(res => res.data)
  },

  getMockOrders: (): Promise<Order[]> => {
    return apiClient.get(API_ENDPOINTS.MOCK_ORDERS).then(res => res.data)
  },

  getMockSuppliers: (): Promise<Supplier[]> => {
    return apiClient.get(API_ENDPOINTS.MOCK_SUPPLIERS).then(res => res.data)
  },

  getMockAnalytics: (): Promise<AnalyticsData> => {
    return apiClient.get(API_ENDPOINTS.MOCK_ANALYTICS).then(res => res.data)
  },
}