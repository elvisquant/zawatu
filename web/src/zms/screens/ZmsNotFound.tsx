import { Btn, EmptyState, useTitle } from '../ui'

export default function ZmsNotFound() {
  useTitle('Not found')
  return (
    <div className="z-page">
      <EmptyState icon="compass" title="This screen does not exist" text="The link may be wrong, or the item was deleted." action={<Btn variant="primary" icon="home" to="/zms/">Back to the overview</Btn>} />
    </div>
  )
}
