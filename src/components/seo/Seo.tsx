import { useEffect } from 'react'
import { canonicalUrl } from '../../config/site'

export function Seo() {
  useEffect(() => {
    const href = canonicalUrl()
    if (!href) return
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'canonical'
      document.head.append(link)
    }
    link.href = href
  }, [])

  return null
}
