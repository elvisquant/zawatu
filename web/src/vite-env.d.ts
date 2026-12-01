/// <reference types="vite/client" />

declare module 'virtual:content-index' {
  export const library: import('./content/types').LibraryIndex
  export const drafted: Record<string, import('./content/types').DraftedMeta>
  export const dossier: import('./content/types').DossierIndex
  export const practiceArticles: import('./content/types').PracticeArticleMeta[]
  export const engineeringArticles: import('./content/types').EngineeringArticleMeta[]
  export const caseStudy: import('./content/types').CaseStudyIndex
}
