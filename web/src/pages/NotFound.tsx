import { GradientHero } from '../components/stripe'
import { Button } from '../components/ui'
import { useT } from '../i18n/lang'
import { Seo } from '../lib/head'

export default function NotFound() {
  const t = useT()
  return (
    <>
      <Seo title={t.notFound.title} description={t.notFound.text} noindex />
      <GradientHero eyebrow={t.notFound.eyebrow} title={t.notFound.title} intro={t.notFound.text}>
        <div className="actions">
          <Button to="" variant="dark">
            {t.notFound.back}
          </Button>
          <Button to="zaf/" variant="ghost-dark">
            {t.home.exploreZaf}
          </Button>
        </div>
      </GradientHero>
    </>
  )
}
