import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  try {
    const shopData = await req.json()
    const supabase = await createServiceClient()

    const { data, error } = await supabase
      .from('drafts')
      .insert({ shop_data: shopData })
      .select('id')
      .single()

    if (error) {
      console.error('Draft save error:', error)
      return NextResponse.json({ error: 'Failed to save draft' }, { status: 500 })
    }

    return NextResponse.json({ id: data.id })
  } catch (error) {
    console.error('Draft parsing error:', error)
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
