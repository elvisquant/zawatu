import type { FeatherName } from '../components/FeatherIcon'
import type { ServiceIcon } from '../i18n/strings'

/** URL of a file in web/public, honouring the deployment base path. */
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\/+/, '')

/** Feather icon for each practice area. */
export const SERVICE_FEATHER: Record<ServiceIcon, FeatherName> = {
  system: 'share-2',
  data: 'database',
  software: 'code',
  platform: 'server',
}
