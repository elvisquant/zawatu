import { StrictMode } from 'react'
import { prerenderToNodeStream } from 'react-dom/static'
import { StaticRouter } from 'react-router'
import App from './App'
import { HeadProvider, type HeadData, type HeadStore } from './lib/head'

export { routePaths } from './paths'
export { zmsPaths } from './zms/catalog'

async function readStream(stream: NodeJS.ReadableStream): Promise<string> {
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : (chunk as Buffer))
  return Buffer.concat(chunks).toString('utf8')
}

/** Renders one route to HTML, waiting for every lazy page to resolve. */
export async function render(url: string, basename: string): Promise<{ html: string; head: HeadData | null }> {
  const store: HeadStore = { data: null }
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <HeadProvider value={store}>
        <StaticRouter location={url} basename={basename || '/'}>
          <App />
        </StaticRouter>
      </HeadProvider>
    </StrictMode>,
    // Keep every boundary inline: no deferred segments or swap scripts in static HTML.
    { progressiveChunkSize: Number.MAX_SAFE_INTEGER },
  )
  const html = await readStream(prelude)
  return { html, head: store.data }
}
