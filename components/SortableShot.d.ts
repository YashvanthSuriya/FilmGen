declare module '@/components/SortableShot' {
  import { Scene } from '@/lib/types'
  import { FC } from 'react'

  export interface SortableShotProps {
    scenes: Scene[]
    onReorder: (nextScenes: Scene[]) => void | Promise<void>
  }

  export const SortableShot: FC<SortableShotProps>
}
