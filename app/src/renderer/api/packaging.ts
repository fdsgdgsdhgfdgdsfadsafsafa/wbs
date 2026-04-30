import http from './http'
import type { PackagingOrder } from '../types'

export const packagingApi = {
  listOrders: () =>
    http.get<{ success: boolean; data: PackagingOrder[] }>('/packaging/orders'),
  submitOrder: (id: number, payload: { clientId: string; actualWeight: number }) =>
    http.post<{ success: boolean; data: PackagingOrder }>(`/packaging/orders/${id}/submit`, payload)
}
