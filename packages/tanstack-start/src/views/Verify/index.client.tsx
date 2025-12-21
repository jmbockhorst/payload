'use client'
import { toast, useRouteTransition } from '@payloadcms/ui'
import { useNavigate } from '@tanstack/react-router'
import React, { useEffect } from 'react'

type Props = {
  message: string
  redirectTo: string
}
export function ToastAndRedirect({ message, redirectTo }: Props) {
  const navigate = useNavigate()
  const { startRouteTransition } = useRouteTransition()
  const hasToastedRef = React.useRef(false)

  useEffect(() => {
    let timeoutID

    if (toast) {
      timeoutID = setTimeout(() => {
        toast.success(message)
        hasToastedRef.current = true
        startRouteTransition(() => navigate({ to: redirectTo }))
      }, 100)
    }

    return () => {
      if (timeoutID) {
        clearTimeout(timeoutID)
      }
    }
  }, [navigate, redirectTo, message, startRouteTransition])

  return null
}
