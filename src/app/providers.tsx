'use client'
import posthog from 'posthog-js'
import { PostHogProvider } from 'posthog-js/react'
import { useEffect } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim()

if (typeof window !== 'undefined' && key) {
  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
    person_profiles: 'identified_only',
    capture_pageview: false, // Disable automatic pageview capture, as we capture manually
    persistence: 'memory', // Cookieless tracking to avoid cookie banners
  })
}

export function PostHogPageview() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    if (pathname && key) {
      // Secret URL to permanently opt out of tracking on this device
      if (searchParams && searchParams.get('ignore_me') === 'true') {
        posthog.opt_out_capturing()
        alert('PostHog tracking has been permanently disabled for this device.')
        return
      }

      let url = window.origin + pathname
      if (searchParams && searchParams.toString()) {
        url = url + `?${searchParams.toString()}`
      }
      posthog.capture('$pageview', {
        $current_url: url,
      })
    }
  }, [pathname, searchParams])

  return null
}

export function CSPostHogProvider({ children }: { children: React.ReactNode }) {
  if (!key) return children
  return <PostHogProvider client={posthog}>{children}</PostHogProvider>
}
