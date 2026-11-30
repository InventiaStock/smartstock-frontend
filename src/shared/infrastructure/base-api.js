import axios from 'axios'
import {
  iamInterceptor,
  iamSessionExpiredInterceptor,
} from '../../iam/infrastructure/iam.interceptor.js'

export class BaseApi {
  constructor() {
    this.http = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL })
    this.http.interceptors.request.use(iamInterceptor)
    this.http.interceptors.response.use((response) => response, iamSessionExpiredInterceptor)
  }
}