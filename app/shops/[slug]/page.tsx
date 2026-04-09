// Next.js 16: params is a Promise — must await it
export default async function StorefrontPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  return (
    <main>
      <h1>Dukaan: {slug}</h1>
      <p>Storefront page — Phase 4 mein banega</p>
    </main>
  )
}
