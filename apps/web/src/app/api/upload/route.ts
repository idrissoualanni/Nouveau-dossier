import { NextResponse } from 'next/server'
import { v2 as cloudinary } from 'cloudinary'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { folder = 'campus-connect' } = body
    
    // Check for missing env vars
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      console.error('Missing Cloudinary environment variables')
      return NextResponse.json({ error: 'Config Cloudinary manquante' }, { status: 501 })
    }

    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    })

    const timestamp = Math.round(new Date().getTime() / 1000)
    
    // Generate signature
    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder },
      process.env.CLOUDINARY_API_SECRET
    )

    return NextResponse.json({
      signature,
      timestamp,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      folder
    })
  } catch (error: any) {
    console.error('Signature Error:', error)
    return NextResponse.json({ error: 'Erreur lors de la signature Cloudinary' }, { status: 500 })
  }
}
