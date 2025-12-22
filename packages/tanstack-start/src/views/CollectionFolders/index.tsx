import type React from 'react'

import { isRedirect, notFound } from '@tanstack/react-router'

import type { BuildCollectionFolderViewStateArgs } from './buildView.js'

import { buildCollectionFolderView } from './buildView.js'

export const CollectionFolderView: React.FC<BuildCollectionFolderViewStateArgs> = async (args) => {
  try {
    const { View } = await buildCollectionFolderView(args)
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
