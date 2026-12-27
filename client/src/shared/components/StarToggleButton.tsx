
import { forwardRef, useState } from 'react'
import { Star } from 'lucide-react'

interface StarToggleButtonProps {
  isStarred: boolean
  onToggle: () => void
  itemName: string
  className?: string
  iconClassName?: string
  showLabel?: boolean
}

export const StarToggleButton = forwardRef<HTMLButtonElement, StarToggleButtonProps>(
  function StarToggleButton(
    {
      isStarred,
      onToggle,
      itemName,
      className = '',
      iconClassName = '',
      showLabel = false,
    },
    ref,
  ) {
    const [burstId, setBurstId] = useState(0)

    function handleToggle() {
      if (!isStarred) {
        setBurstId((current) => current + 1)
      }

      onToggle()
    }

    return (
      <button
        ref={ref}
        type="button"
        aria-label={isStarred ? `Unstar ${itemName}` : `Star ${itemName}`}
        aria-pressed={isStarred}
        onClick={handleToggle}
        className={`group/star relative grid size-9 shrink-0 place-content-center rounded-md text-muted outline-none transition-colors hover:bg-sunken focus-visible:ring-2 focus-visible:ring-brand ${showLabel ? 'grid-cols-[1rem_1fr] justify-start gap-2 px-3 text-small text-ink' : ''} ${className}`}
      >
        <Star
          aria-hidden="true"
          className={`relative z-10 size-[1.1rem] transition-all duration-200 ${
            isStarred
              ? 'fill-star text-star'
              : 'fill-transparent group-hover/star:scale-110 group-hover/star:text-star'
          } ${iconClassName}`}
        />

        {showLabel && <span>{isStarred ? 'Unstar' : 'Star'}</span>}

        {burstId > 0 && (
          <span
            key={burstId}
            aria-hidden="true"
            className="star-burst"
          >
            {Array.from({ length: 8 }, (_, index) => (
              <span key={index} />
            ))}
          </span>
        )}
      </button>
    )
  },
)
