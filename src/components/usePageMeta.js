import { useEffect } from 'react'
import { SITE_NAME, SITE_URL } from '../siteConfig.js'

// Matches the defaults already in index.html.
export const DEFAULT_DESCRIPTION =
  'SheBuilds Tamil Nadu is a community for women in tech: meetups, workshops, hackathons and stories from our chapters.'
const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`

// Like usePageTitle, but also keeps description, canonical link and Open Graph / Twitter tags
// in sync with the page, restoring the previous values on unmount.
export default function usePageMeta({ title, description = DEFAULT_DESCRIPTION, image = DEFAULT_IMAGE, path = '' }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME
    const url = `${SITE_URL}${path}`

    const tags = [
      ['link[rel="canonical"]', 'href', url],
      ['meta[name="description"]', 'content', description],
      ['meta[property="og:title"]', 'content', fullTitle],
      ['meta[property="og:description"]', 'content', description],
      ['meta[property="og:url"]', 'content', url],
      ['meta[property="og:image"]', 'content', image],
      ['meta[name="twitter:title"]', 'content', fullTitle],
      ['meta[name="twitter:description"]', 'content', description],
      ['meta[name="twitter:image"]', 'content', image],
    ]

    const previousTitle = document.title
    document.title = fullTitle

    const previous = tags.map(([selector, attr, value]) => {
      const el = document.querySelector(selector)
      if (!el) return null
      const old = el.getAttribute(attr)
      el.setAttribute(attr, value)
      return old
    })

    return () => {
      document.title = previousTitle
      tags.forEach(([selector, attr], i) => {
        if (previous[i] === null) return
        document.querySelector(selector)?.setAttribute(attr, previous[i])
      })
    }
  }, [title, description, image, path])
}
