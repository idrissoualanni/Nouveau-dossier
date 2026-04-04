/**
 * Cloudinary Utility for Campus Connect
 * Handles signed uploads via our API route to keep secrets safe.
 */

export async function uploadToCloudinary(file: File, folder: string = 'general') {
  try {
    // 1. Get signature from our API
    const authRes = await fetch('/api/upload', {
      method: 'POST',
      body: JSON.stringify({ folder })
    })
    
    const { signature, timestamp, apiKey, cloudName } = await authRes.json()

    // 2. Upload to Cloudinary — use 'raw' for non-image files (PDFs, docs, etc.)
    const resourceType = file.type.startsWith('image/') ? 'image' : 'raw'

    const formData = new FormData()
    formData.append('file', file)
    formData.append('api_key', apiKey)
    formData.append('timestamp', timestamp)
    formData.append('signature', signature)
    formData.append('folder', folder)

    const uploadRes = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
      {
        method: 'POST',
        body: formData
      }
    )

    const data = await uploadRes.json()
    if (data.error) throw new Error(data.error.message)

    return data.secure_url
  } catch (error: any) {
    console.error('Cloudinary Upload Error:', error)
    throw error
  }
}

/**
 * Helper to get optimized Cloudinary URL
 */
export function getOptimizedUrl(url: string | null | undefined, type: 'avatar' | 'banner' | 'feed' | 'thumbnail' | number = 'feed') {
  if (!url || !url.includes('cloudinary.com')) return url || ''
  
  let transformations = 'f_auto,q_auto'
  
  if (typeof type === 'number') {
    transformations += `,w_${type}`
  } else {
    switch (type) {
      case 'avatar':
        transformations += ',w_400,h_400,c_fill,g_face'
        break
      case 'banner':
        transformations += ',w_1200,h_400,c_fill'
        break
      case 'thumbnail':
        transformations += ',w_300,h_300,c_fill'
        break
      case 'feed':
        transformations += ',w_800'
        break
    }
  }

  return url.replace('/upload/', `/upload/${transformations}/`)
}
