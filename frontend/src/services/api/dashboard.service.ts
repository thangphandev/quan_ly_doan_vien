import apiClient from '@/base/interceptors/axios.instance';

export interface DashboardStats {
  members: number;
  branches: number;
  activities: number;
  participation: number;
}

export interface ActivityData {
  month: string;
  count: number;
}

export interface ScoreData {
  semester: string;
  avg: number;
}

export interface TypeData {
  name: string;
  value: number;
}

export interface UpcomingEvent {
  id: number;
  title: string;
  date: string;
  location: string;
  status: 'confirmed' | 'pending' | 'cancelled';
}

export interface OverviewResponse {
  stats: DashboardStats;
  activityData: ActivityData[];
  scoreData: ScoreData[];
  typeData: TypeData[];
  upcomingEvents: UpcomingEvent[];
}

export interface BranchStat {
  year: string;
  semester: string;
  branch: string;
  avgPoint: number;
  participation: number;
  activities: number;
}

export interface TopMember {
  name: string;
  branch: string;
  activities: number;
  point: number;
}

class DashboardService {
  static async getOverview(params?: { year?: string; semester?: string }): Promise<OverviewResponse> {
    const res = await apiClient.get('/dashboard/overview', { params });
    const payload = res?.data?.data ?? res?.data ?? {};

    return {
      stats: payload.stats ?? { members: 0, branches: 0, activities: 0, participation: 0 },
      activityData: payload.activityData ?? [],
      scoreData: payload.scoreData ?? [],
      typeData: payload.typeData ?? [],
      upcomingEvents: payload.upcomingEvents ?? [],
    };
  }

  static async getBranchStats(params: {
    year: string;
    semester: string;
    branch?: string;
  }): Promise<BranchStat[]> {
    const res = await apiClient.get('/dashboard/statistics/branch', { params });
    return res?.data?.data ?? [];
  }

  static async getTopMembers(params: {
    year: string;
    semester: string;
    branch?: string;
    limit?: number;
  }): Promise<TopMember[]> {
    const res = await apiClient.get('/dashboard/statistics/top-members', { params });
    return res?.data?.data ?? [];
  }
}

export default DashboardService;