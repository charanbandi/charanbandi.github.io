/** Set to false once you've landed a role — hides the green dot everywhere */
export const openToWork = true

/** Shown under the status badge in the hero */
export const targetingLabel = 'Senior / Staff / Principal · Software · Platform · Infrastructure · AI'

/** Web3Forms access key — set VITE_WEB3FORMS_KEY in .env.local */
export const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string

// Preserve the existing public URL for shared links and saved bookmarks.
export const resume = {
  href: '/resume/Charan_Bandi_Resume_Portfolio.pdf',
  download: 'Charan_Bandi_Resume.pdf',
} as const
