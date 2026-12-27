
import { useEffect, useRef, useState } from 'react'
import * as Popover from '@radix-ui/react-popover'
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router'
import { paths } from '@/shared/config/paths'
import { Tooltip } from '@/shared/components/Tooltip'
import { useNotificationStore } from '../store/notificationStore'

function formatDueDate(value: string) {
  const [year, month, day] = value.split('-').map(Number)

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(year, month - 1, day))
}

export function NotificationCenter() {
  const [open, setOpen] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)

  const notifications = useNotificationStore((state) => state.notifications)
  const markRead = useNotificationStore((state) => state.markNotificationRead)
  const markAllRead = useNotificationStore((state) => state.markAllNotificationsRead)
  const clearNotifications = useNotificationStore((state) => state.clearNotifications)

  const previousNotificationIds = useRef<Set<string> | null>(null)

  const unreadCount = notifications.filter((item) => !item.isRead).length
  const countLabel = unreadCount > 99 ? '99+' : String(unreadCount)

  // Shake only when genuinely new notifications arrive.
  useEffect(() => {
    const currentIds = new Set(notifications.map((item) => item.id))

    if (previousNotificationIds.current === null) {
      previousNotificationIds.current = currentIds
      return
    }

    const hasNewNotification = notifications.some(
      (item) => !previousNotificationIds.current?.has(item.id),
    )

    previousNotificationIds.current = currentIds

    if (hasNewNotification) {
      setShakeKey((current) => current + 1)
    }
  }, [notifications])

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Tooltip
        content={
          unreadCount
            ? `Notifications, ${unreadCount} unread`
            : 'Notifications'
        }
      >
        <Popover.Trigger asChild>
          <button
            type="button"
            aria-label={
              unreadCount
                ? `Notifications, ${unreadCount} unread`
                : 'Notifications'
            }
            aria-haspopup="dialog"
            aria-expanded={open}
            className="topbar-action relative grid size-10 shrink-0 place-content-center rounded-md border border-glass-line bg-glass text-muted shadow-sm hover:bg-glass-hover hover:text-brand-ink"
          >
            <motion.span
              key={shakeKey}
              className="grid place-items-center"
              animate={
                shakeKey > 0
                  ? { rotate: [0, -15, 15, -12, 12, -6, 6, 0] }
                  : { rotate: 0 }
              }
              transition={{ duration: 0.7, ease: 'easeInOut' }}
            >
              <Bell aria-hidden="true" className="size-4" />
            </motion.span>

            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -end-0.5 -top-0.5 grid min-h-4 min-w-4 place-content-center rounded-full bg-danger px-1 text-[10px] font-semibold leading-none text-on-status"
              >
                {countLabel}
              </span>
            )}
          </button>
        </Popover.Trigger>
      </Tooltip>

      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          aria-label="Notifications"
          className="z-popover w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-lg border border-line bg-raised shadow-pop outline-none"
        >
          <header className="flex items-center justify-between gap-3 border-b border-line px-3.5 py-3">
            <div className="min-w-0">
              <Popover.Title className="text-small font-semibold text-ink">
                Notifications
              </Popover.Title>

              <Popover.Description className="mt-0.5 text-caption text-muted">
                {unreadCount
                  ? `${unreadCount} unread`
                  : 'Due-date reminders'}
              </Popover.Description>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <Tooltip content="Mark all notifications as read">
                <button
                  type="button"
                  disabled={unreadCount === 0}
                  onClick={markAllRead}
                  className="grid size-8 place-content-center rounded-md text-muted transition-colors hover:bg-sunken hover:text-brand-ink disabled:cursor-not-allowed disabled:opacity-35"
                  aria-label="Mark all notifications as read"
                >
                  <CheckCheck aria-hidden="true" className="size-4" />
                </button>
              </Tooltip>

              <Tooltip content="Clear all notifications">
                <button
                  type="button"
                  disabled={notifications.length === 0}
                  onClick={clearNotifications}
                  className="grid size-8 place-content-center rounded-md text-muted transition-colors hover:bg-sunken hover:text-danger disabled:cursor-not-allowed disabled:opacity-35"
                  aria-label="Clear all notifications"
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                </button>
              </Tooltip>
            </div>
          </header>

          {notifications.length === 0 ? (
            <div className="grid justify-items-center gap-2 px-5 py-8 text-center">
              <div className="grid size-10 place-items-center rounded-full bg-brand-soft text-brand">
                <Bell aria-hidden="true" className="size-4" />
              </div>

              <p className="text-small font-medium text-ink">
                All caught up!
              </p>

              <p className="max-w-56 text-caption leading-relaxed text-muted">
                No reminders yet. Enabled project reminders will appear here.
              </p>
            </div>
          ) : (
            <ul className="max-h-[min(24rem,65vh)] divide-y divide-line overflow-y-auto">
              {notifications.map((item) => (
                <li
                  key={item.id}
                  className={`flex items-start gap-2 px-3.5 py-3 transition-colors ${
                    item.isRead ? '' : 'bg-brand-soft/30'
                  }`}
                >
                  <Link
                    to={paths.board(item.projectId)}
                    onClick={() => {
                      markRead(item.id)
                      setOpen(false)
                    }}
                    className="min-w-0 flex-1 rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {!item.isRead && (
                        <span
                          aria-label="Unread"
                          className="size-1.5 shrink-0 rounded-full bg-brand"
                        />
                      )}

                      <span className="truncate text-small font-semibold text-ink">
                        {item.projectName}
                      </span>
                    </span>

                    <span className="mt-1 block truncate text-small text-muted">
                      <span className="font-medium text-ink">
                        {item.todoKey}
                      </span>
                      {' · '}
                      {item.todoTitle}
                    </span>

                    <span className="mt-1.5 block text-caption text-muted">
                      {item.kind === 'overdue' ? 'Overdue' : 'Due'}
                      {' · '}
                      {formatDueDate(item.dueDate)}
                    </span>
                  </Link>

                  {!item.isRead && (
                    <Tooltip
                      content={`Mark ${item.projectName}: ${item.todoKey} as read`}
                    >
                      <button
                        type="button"
                        onClick={() => markRead(item.id)}
                        className="grid size-8 shrink-0 place-content-center rounded-md text-muted transition-colors hover:bg-sunken hover:text-brand-ink"
                        aria-label={`Mark ${item.projectName}: ${item.todoKey} as read`}
                      >
                        <Check aria-hidden="true" className="size-4" />
                      </button>
                    </Tooltip>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
