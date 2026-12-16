import { request } from '@/shared/api/client'
import { isMockMode } from '@/shared/api/mockMode'
import { AI_ENDPOINTS } from '../api/ai.endpoints'
import { aiMock } from '../api/ai.mock'
import type {
  AiStatusResponse,
  ChatRequest,
  ChatResponse,
  GenerateTodosRequest,
  GenerateTodosResponse,
  PlanSprintRequest,
  PlanSprintResponse,
  SprintSummaryResponse,
} from '@/shared/types/api'

export const aiApi = {
  status: () =>
    isMockMode
      ? aiMock.status()
      : request<AiStatusResponse>('GET', AI_ENDPOINTS.STATUS),
  chat: (projectId: string, body: ChatRequest) =>
    isMockMode
      ? aiMock.chat(projectId, body)
      : request<ChatResponse>('POST', AI_ENDPOINTS.CHAT(projectId), body),
  generateTodos: (projectId: string, body: GenerateTodosRequest) =>
    isMockMode
      ? aiMock.generateTodos(projectId, body)
      : request<GenerateTodosResponse>('POST', AI_ENDPOINTS.GENERATE_TODOS(projectId), body),
  planSprint: (projectId: string, body: PlanSprintRequest) =>
    isMockMode
      ? aiMock.planSprint(projectId, body)
      : request<PlanSprintResponse>('POST', AI_ENDPOINTS.PLAN_SPRINT(projectId), body),
  summarizeSprint: (sprintId: string) =>
    isMockMode
      ? aiMock.summarizeSprint(sprintId)
      : request<SprintSummaryResponse>('POST', AI_ENDPOINTS.SPRINT_SUMMARY(sprintId)),
}