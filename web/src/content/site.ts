import site from '@content/site.json'

/** Public business details, read from the shared content/site.json. */
export const SITE = {
  name: site.name,
  url: site.url.replace(/\/+$/, ''),
  email: site.email,
  technicalEmail: site.technical_email,
  whatsapp: site.whatsapp,
  whatsappUrl: `https://wa.me/${site.whatsapp.replace(/[^\d]/g, '')}`,
  whatsappDisplay: '+257 71 400 138',
  linkedin: site.technical_linkedin,
  facebook: site.socials.facebook,
  calendly: site.calendly_url,
  github: 'https://github.com/elvisquant/zawatu',
  founder: 'Elvis Ndayishimiye',
  address: { building: 'Bancobu Ikirezi', floor: 'New building, 5th floor', country: 'Burundi' },
} as const
