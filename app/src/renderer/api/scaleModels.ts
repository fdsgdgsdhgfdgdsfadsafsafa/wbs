import http from './http'

export interface ScaleModel {
  id: number
  code: string
  name: string
}

export function getScaleModels(): Promise<ScaleModel[]> {
  return http.get<{ success: boolean; data: ScaleModel[] }>('/scale-models').then(r => r.data.data)
}
