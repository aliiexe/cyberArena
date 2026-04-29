import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  try {
    const { flag } = await request.json();

    if (!flag || flag.trim().length === 0) {
      return NextResponse.json(
        { kind: 'badFlag', message: 'Flag cannot be empty' },
        { status: 400 }
      );
    }

    if (flag.length > 256) {
      return NextResponse.json(
        { kind: 'badFlag', message: 'Flag too long' },
        { status: 400 }
      );
    }

    // Mock flag validation
    // Accept certain flags for demo purposes
    const correctFlags: Record<string, string> = {
      'ch-12': 'CYBERARENA{w3lc0me_t0_cyb3r_4r3n4}',
      'ch-9': 'CYBERARENA{rot13_is_easy}',
      'ch-1': 'CYBERARENA{xss_is_fun}',
      'ch-4': 'CYBERARENA{str1ngs_4tt4ch3d}',
    };

    const trimmedFlag = flag.trim();
    const correctFlag = correctFlags[id];

    if (correctFlag && trimmedFlag.toLowerCase() === correctFlag.toLowerCase()) {
      // Check if this would be first blood
      const isFirstBlood = id === 'ch-6'; // Only OSINT challenge has firstBlood true in mock

      if (isFirstBlood) {
        return NextResponse.json({
          kind: 'goodFlag',
          message: 'FIRST BLOOD! 🩸',
          points: 250,
          firstBlood: true,
        });
      }

      const pointsMap: Record<string, number> = {
        'ch-12': 10,
        'ch-9': 50,
        'ch-1': 100,
        'ch-4': 50,
      };

      return NextResponse.json({
        kind: 'goodFlag',
        message: 'Correct flag!',
        points: pointsMap[id] || 100,
        firstBlood: false,
      });
    }

    // Wrong flag
    return NextResponse.json({
      kind: 'badFlag',
      message: 'Incorrect flag. Try again!',
    });
  } catch {
    return NextResponse.json(
      { kind: 'badFlag', message: 'Invalid submission' },
      { status: 400 }
    );
  }
}
