import {
  Bookmark,
  Bot,
  Bug,
  ChevronDown,
  ChevronUp,
  ChevronsUp,
  Equal,
  SquareCheck,
} from 'lucide-react'
import { TODO_STATUSES, type TodoStatus } from './types/api'

export const todoTypeIcons = {
  task: SquareCheck,
  story: Bookmark,
  bug: Bug,
} as const

export const priorityIcons = {
  low: ChevronDown,
  medium: Equal,
  high: ChevronUp,
  urgent: ChevronsUp,
} as const

export const aiIcon = Bot

export const boardStageData = {
  todo: { label: 'To Do', cssVar: '--status-todo' },
  in_progress: { label: 'In Progress', cssVar: '--status-in-progress' },
  in_review: { label: 'In Review', cssVar: '--status-in-review' },
  done: { label: 'Done', cssVar: '--status-done' },
} as const satisfies Record<TodoStatus, { label: string; cssVar: `--${string}` }>

export const boardStages = TODO_STATUSES.map((status) => ({
  status,
  ...boardStageData[status],
}))

export const boardMobileBreakpointRem = 63.999
export const boardMobileMediaQuery = `(max-width: ${boardMobileBreakpointRem}rem)`

export const designDirectionIconSamples = [
  { label: 'Task', cssVar: '--type-task', icon: todoTypeIcons.task },
  { label: 'Story', cssVar: '--type-story', icon: todoTypeIcons.story },
  { label: 'Bug', cssVar: '--type-bug', icon: todoTypeIcons.bug },
  { label: 'Low', cssVar: '--priority-low', icon: priorityIcons.low },
  { label: 'Medium', cssVar: '--priority-medium', icon: priorityIcons.medium },
  { label: 'High', cssVar: '--priority-high', icon: priorityIcons.high },
  { label: 'Urgent', cssVar: '--priority-urgent', icon: priorityIcons.urgent },
  { label: 'AI', cssVar: '--brand', icon: aiIcon },
] as const

export interface PaletteSwatch {
  name: string
  cssVar: `--${string}`
  description: string
}

export interface PaletteGroup {
  id: 'core' | 'status' | 'priority' | 'feedback'
  title: string
  description: string
  swatches: readonly PaletteSwatch[]
}

export const paletteGroups: readonly PaletteGroup[] = [
  {
    id: 'core',
    title: 'Core',
    description: 'The foundation of every screen',
    swatches: [
      { name: 'Brand', cssVar: '--brand', description: 'Focus, trust, calm' },
      { name: 'Signal', cssVar: '--signal', description: 'Progress and success' },
      { name: 'Canvas', cssVar: '--canvas', description: 'Calm, low eye strain' },
      { name: 'Surface', cssVar: '--surface', description: 'Clean cards' },
      { name: 'Text', cssVar: '--text', description: 'High contrast reading' },
      { name: 'Border', cssVar: '--border', description: 'Quiet separation' },
    ],
  },
  {
    id: 'status',
    title: 'Status',
    description: 'One color per stage',
    swatches: [
      { name: 'To do', cssVar: '--status-todo', description: 'To do' },
      { name: 'In progress', cssVar: '--status-in-progress', description: 'In progress' },
      { name: 'In review', cssVar: '--status-in-review', description: 'In review' },
      { name: 'Done', cssVar: '--status-done', description: 'Done' },
    ],
  },
  {
    id: 'priority',
    title: 'Priority',
    description: 'Urgency felt at a glance',
    swatches: [
      { name: 'Low', cssVar: '--priority-low', description: 'Low priority' },
      { name: 'Medium', cssVar: '--priority-medium', description: 'Medium priority' },
      { name: 'High', cssVar: '--priority-high', description: 'High priority' },
      { name: 'Urgent', cssVar: '--priority-urgent', description: 'Urgent priority' },
    ],
  },
  {
    id: 'feedback',
    title: 'Feedback',
    description: 'Clear, useful feedback',
    swatches: [
      { name: 'Success', cssVar: '--success', description: 'Success feedback' },
      { name: 'Warning', cssVar: '--warning', description: 'Warning feedback' },
      { name: 'Danger', cssVar: '--danger', description: 'Danger feedback' },
      { name: 'Info', cssVar: '--info', description: 'Informational feedback' },
    ],
  },
] as const

export const fontSpecimens = [
  {
    name: 'Bricolage Grotesque',
    description: 'Headings · Friendly personality',
    className: 'font-specimen__heading',
    sample: 'Aa',
  },
  {
    name: 'Instrument Sans',
    description: 'Body · Readable at small sizes',
    className: 'font-specimen__body',
    sample: 'Plan the sprint.',
  },
  {
    name: 'JetBrains Mono',
    description: 'Keys · Clear IDs and keys',
    className: 'font-specimen__mono',
    sample: 'TASK-142',
  },
] as const

export const typeScale = [
  { name: 'Title', cssVar: '--text-title', sample: 'Sprint planning', mobileSample: 'Aa' },
  { name: 'Heading', cssVar: '--text-heading', sample: 'Sprint planning', mobileSample: 'Abc' },
  { name: 'Subheading', cssVar: '--text-subheading', sample: 'Sprint planning', mobileSample: 'Abc' },
  { name: 'Body', cssVar: '--text-body', sample: 'Sprint planning', mobileSample: 'Aa' },
  { name: 'Small', cssVar: '--text-small', sample: 'Sprint planning', mobileSample: 'Aa' },
  { name: 'Caption', cssVar: '--text-caption', sample: 'Sprint planning', mobileSample: 'Aa' },
] as const
