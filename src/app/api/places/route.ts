import { NextRequest, NextResponse } from 'next/server';

// Server-side only — this key is never sent to the browser.
const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY;

const RADIUS_OPTIONS_MILES = [1, 3, 5, 10] as const;
const MILES_TO_METERS = 1609.34;

type PlaceResult = {
  id: string;
  name: string;
  address: string;
  rating?: number;
  userRatingCount?: number;
};

export async function POST(req: NextRequest) {
  if (!GOOGLE_PLACES_API_KEY) {
    return NextResponse.json(
      { error: 'Server is missing GOOGLE_PLACES_API_KEY. Add it to .env.local and restart the dev server.' },
      { status: 500 }
    );
  }

  let body: { category?: string; latitude?: number; longitude?: number; radiusMiles?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { category, latitude, longitude, radiusMiles } = body;

  if (!category || typeof category !== 'string' || !category.trim()) {
    return NextResponse.json({ error: 'A category is required (e.g. "breakfast", "tacos").' }, { status: 400 });
  }
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    return NextResponse.json({ error: 'Latitude and longitude are required.' }, { status: 400 });
  }

  const radius = RADIUS_OPTIONS_MILES.includes(radiusMiles as 1 | 3 | 5 | 10)
    ? (radiusMiles as number)
    : 5;
  const radiusMeters = Math.min(radius * MILES_TO_METERS, 50000); // Google caps at 50km

  try {
    const response = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_PLACES_API_KEY,
        // Minimal field mask to control cost — only what the UI actually needs.
        'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount',
      },
      body: JSON.stringify({
        textQuery: `${category} restaurant`,
        locationBias: {
          circle: {
            center: { latitude, longitude },
            radius: radiusMeters,
          },
        },
        maxResultCount: 20,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Google Places API error:', response.status, errText);
      return NextResponse.json(
        { error: `Places search failed (${response.status}). Check server logs for details.` },
        { status: 502 }
      );
    }

    const data = await response.json();
    const places: PlaceResult[] = (data.places || []).map((p: {
      id: string;
      displayName?: { text?: string };
      formattedAddress?: string;
      rating?: number;
      userRatingCount?: number;
    }) => ({
      id: p.id,
      name: p.displayName?.text || 'Unknown place',
      address: p.formattedAddress || '',
      rating: p.rating,
      userRatingCount: p.userRatingCount,
    }));

    return NextResponse.json({ places });
  } catch (err) {
    console.error('Places fetch error:', err);
    return NextResponse.json({ error: 'Could not reach Google Places API.' }, { status: 502 });
  }
}
