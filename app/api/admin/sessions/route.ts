import { NextRequest, NextResponse } from 'next/server';
import { isAuthenticated } from '@/lib/admin-auth';
import { getFilteredSessions } from '@/lib/admin-stats';

export async function GET(req: NextRequest) {
  try {
    const authenticated = await isAuthenticated();
    
    if (!authenticated) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const searchParams = req.nextUrl.searchParams;
    
    // Parse query parameters
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = (searchParams.get('sortOrder') || 'desc') as 'asc' | 'desc';
    
    const filters = {
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
      botId: searchParams.get('botId') || undefined,
      mode: searchParams.get('mode') as 'text' | 'voice' | undefined,
      participantId: searchParams.get('participantId') || undefined,
      status: searchParams.get('status') as 'active' | 'completed' | undefined,
      search: searchParams.get('search') || undefined,
    };
    
    const result = await getFilteredSessions(filters, page, limit, sortBy, sortOrder);
    
    return NextResponse.json({
      ...result,
      filters,
    });
  } catch (error) {
    console.error('Sessions fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sessions' },
      { status: 500 }
    );
  }
}

