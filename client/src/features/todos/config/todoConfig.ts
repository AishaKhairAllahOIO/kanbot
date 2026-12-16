import { priorityIcons, todoTypeIcons } from '@/shared/designDirectionData'
import type { TodoPriority, TodoType } from '@/shared/types/api'

export const typeConfig: Record<
  TodoType,
  { label: string; icon: (typeof todoTypeIcons)[TodoType]; color: string; className: string }
> = {
  task: {
    label: 'Task',
    icon: todoTypeIcons.task,
    color: 'var(--type-task)',
    className: 'text-type-task',
  },
  story: {
    label: 'Story',
    icon: todoTypeIcons.story,
    color: 'var(--type-story)',
    className: 'text-type-story',
  },
  bug: {
    label: 'Bug',
    icon: todoTypeIcons.bug,
    color: 'var(--type-bug)',
    className: 'text-type-bug',
  },
}

export const priorityConfig: Record<
  TodoPriority,
  { label: string; icon: (typeof priorityIcons)[TodoPriority]; color: string; className: string }
> = {
  low: {
    label: 'Low',
    icon: priorityIcons.low,
    color: 'var(--priority-low)',
    className: 'text-priority-low',
  },
  medium: {
    label: 'Medium',
    icon: priorityIcons.medium,
    color: 'var(--priority-medium)',
    className: 'text-priority-medium',
  },
  high: {
    label: 'High',
    icon: priorityIcons.high,
    color: 'var(--priority-high)',
    className: 'text-priority-high',
  },
  urgent: {
    label: 'Urgent',
    icon: priorityIcons.urgent,
    color: 'var(--priority-urgent)',
    className: 'text-priority-urgent',
  },
}
