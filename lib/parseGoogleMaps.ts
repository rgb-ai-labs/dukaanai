/**
 * Parses a Google Maps URL to extract coordinates and place name.
 * Supports common formats:
 *   - https://www.google.com/maps/place/Shop+Name/@26.84,80.94,17z/...
 *   - https://maps.google.com/maps?q=26.84,80.94
 *   - https://www.google.com/maps?q=Shop+Name
 *   - https://maps.app.goo.gl/... (short URLs — coords not extractable, but place name may be)
 */

export interface GoogleMapsData {
  lat: number | null
  lng: number | null
  placeName: string | null
  embedUrl: string | null
}

export function parseGoogleMapsUrl(url: string): GoogleMapsData {
  const result: GoogleMapsData = {
    lat: null,
    lng: null,
    placeName: null,
    embedUrl: null,
  }

  if (!url || typeof url !== 'string') return result

  try {
    // 1. Extract place name from /place/Some+Name/ pattern
    const placeMatch = url.match(/\/place\/([^/@]+)/)
    if (placeMatch) {
      result.placeName = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '))
    }

    // 2. Extract coordinates from /@lat,lng pattern
    const coordMatch = url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/)
    if (coordMatch) {
      result.lat = parseFloat(coordMatch[1])
      result.lng = parseFloat(coordMatch[2])
    }

    // 3. Try ?q=lat,lng pattern
    if (!result.lat) {
      const qMatch = url.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/)
      if (qMatch) {
        result.lat = parseFloat(qMatch[1])
        result.lng = parseFloat(qMatch[2])
      }
    }

    // 4. Try ?q=Place+Name pattern (no coords)
    if (!result.placeName && !result.lat) {
      const qNameMatch = url.match(/[?&]q=([^&]+)/)
      if (qNameMatch) {
        result.placeName = decodeURIComponent(qNameMatch[1].replace(/\+/g, ' '))
      }
    }

    // 5. Build the free embed URL
    if (result.lat && result.lng) {
      result.embedUrl = `https://maps.google.com/maps?q=${result.lat},${result.lng}&z=16&output=embed`
    } else if (result.placeName) {
      result.embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(result.placeName)}&z=16&output=embed`
    }
  } catch {
    // Silently fail — we'll just not show the map
  }

  return result
}
