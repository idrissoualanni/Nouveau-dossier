import { NextResponse } from 'next/server'
import { algoliasearch } from 'algoliasearch'

const client = algoliasearch(
  process.env.NEXT_PUBLIC_ALGOLIA_APP_ID || '',
  process.env.ALGOLIA_ADMIN_KEY || ''
)

export async function POST(req: Request) {
  try {
    const payload = await req.json()
    const { table, record, type, old_record } = payload

    // Authorization check (optional but recommended)
    const authHeader = req.headers.get('authorization')
    if (process.env.SYNC_SECRET && authHeader !== `Bearer ${process.env.SYNC_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!table || !type) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const indexName = table === 'projects' ? 'campus' : table === 'clubs' ? 'clubs' : 'users'
    
    if (type === 'DELETE') {
      await client.deleteObject({
        indexName,
        objectID: old_record.id
      })
      return NextResponse.json({ success: true, message: 'Deleted' })
    }

    // Map record to Algolia object
    let algoliaObject: any = {
      objectID: record.id,
      id: record.id,
      ...record
    }

    // Custom mapping for projects
    if (table === 'projects') {
      algoliaObject = {
        ...algoliaObject,
        type: 'project',
        _tags: record.tags || []
      }
    } else if (table === 'clubs') {
      algoliaObject = {
        ...algoliaObject,
        type: 'club'
      }
    } else if (table === 'users') {
      algoliaObject = {
        ...algoliaObject,
        type: 'student'
      }
    }

    await client.saveObject({
      indexName,
      body: algoliaObject
    })

    return NextResponse.json({ success: true, message: 'Synced' })
  } catch (err: any) {
    console.error('Algolia Sync Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
