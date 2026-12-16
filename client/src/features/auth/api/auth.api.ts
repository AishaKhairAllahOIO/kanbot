import { api } from '../../../shared/api/client'
import { isMockMode } from '../../../shared/api/mockMode'
import { AUTH_ENDPOINTS } from '../api/auth.endpoints'
import { authMock } from '../api/auth.mock'
import type { AuthResponse, LoginRequest, MeResponse, RegisterRequest } from '../../../shared/types/api'

export const authApi = {
  register: (values: RegisterRequest) =>
    isMockMode
      ? authMock.register(values)
      : api.post<AuthResponse>(AUTH_ENDPOINTS.REGISTER, values).then((res) => res.data),
  login: (values: LoginRequest) =>
    isMockMode
      ? authMock.login(values)
      : api.post<AuthResponse>(AUTH_ENDPOINTS.LOGIN, values).then((res) => res.data),
  me: () =>
    isMockMode
      ? authMock.me()
      : api.get<MeResponse>(AUTH_ENDPOINTS.ME).then((res) => res.data),
}