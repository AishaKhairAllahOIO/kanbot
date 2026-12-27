import { useState } from 'react'
import { Check } from 'lucide-react'
import { Modal } from '@/shared/components/Modal'
import { Button } from '@/shared/components/Button'
import { useLayoutStore } from '@/app/layouts/AppLayout/shared/store/layoutStore'
import { useUiPreferencesStore } from '@/app/stores/uiPreferencesStore'
import { useTheme } from '@/app/providers/theme'
import type { BackgroundPresetId } from '@/shared/types/workspaceBackground'
import { WorkspaceBackgroundGrid } from './WorkspaceBackgroundGrid'

export function WorkspaceBackgroundPicker() {
  const open = useLayoutStore((state) => state.isBackgroundPickerOpen)
  const setOpen = useLayoutStore((state) => state.setBackgroundPickerOpen)
  const selectedBackground = useUiPreferencesStore((state) => state.workspaceBackground)
  const setBackground = useUiPreferencesStore((state) => state.setWorkspaceBackground)
  const { theme } = useTheme()
  const [draftBackground, setDraftBackground] = useState<BackgroundPresetId | null>(selectedBackground)

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) setDraftBackground(selectedBackground)
    setOpen(nextOpen)
  }

  function applyBackground() {
    setBackground(draftBackground)
    setOpen(false)
  }

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title="Customize workspace background"
      description="Preview a background and apply it when you're ready."
      size="wide"
      bodyClassName="min-h-0 overflow-y-auto px-4 py-5 sm:px-6"
    >
      <WorkspaceBackgroundGrid
        selectedBackground={draftBackground}
        theme={theme}
        onSelect={setDraftBackground}
        className="grid-cols-2 sm:grid-cols-3"
      />
      <p className="mt-4 text-caption text-muted">
        Backgrounds stay subtle behind workspace content. The matching image updates automatically with your theme.
      </p>
      <footer className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
        <Button
          type="button"
          variant="secondary"
          onClick={() => handleOpenChange(false)}
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="primary"
          leadingIcon={<Check aria-hidden="true" className="size-4" />}
          disabled={draftBackground === selectedBackground}
          onClick={applyBackground}
        >
          Apply background
        </Button>
      </footer>
    </Modal>
  )
}
