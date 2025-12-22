import type React from 'react'

import { isRedirect, notFound } from '@tanstack/react-router'

import type { BuildFolderViewArgs } from './buildView.js'

import { buildBrowseByFolderView } from './buildView.js'

export const BrowseByFolder: React.FC<BuildFolderViewArgs> = async (args) => {
  try {
    const { View } = await buildBrowseByFolderView(args)
    return View
  } catch (error) {
    if (isRedirect(error)) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error
      throw error
    }
    if (error.message === 'not-found') {
      notFound({ throw: true })
    } else {
      console.error(error) // eslint-disable-line no-console
    }
  }
}
