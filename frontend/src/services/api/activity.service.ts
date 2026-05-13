import { BaseService } from './base.service';
import { BasePaginatedResponse } from '@base/models/basePaginated';
import apiClient from '@/base/interceptors/axios.instance';
import {
  Activity,
  CreateActivityRequest,
  UpdateActivityRequest,
  ActivityRegistrationRequest,
  ActivityParticipant,
  UpdateAttendanceRequest,
  ActivityStatistics,
  ActivityAttendanceStatistics,
  ActivityListParams,
  ActivitySelectOption,
} from '../../app-types/activity';

type ApiActivity = {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  activityType?: string;
  activity_type?: string;
  startDate?: string;
  start_date?: string;
  endDate?: string;
  end_date?: string;
  location?: string | null;
  status?: 'planned' | 'ongoing' | 'completed' | 'cancelled';
  maxParticipants?: number;
  max_participants?: number;
  currentParticipants?: number;
  current_participants?: number;
  ctxhPoint?: number;
  ctxh_point?: number;
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  modified_at?: string;
};

const mapApiActivity = (a: ApiActivity) => ({
  id: a.id,
  code: a.code,
  name: a.name,
  description: a.description || '',
  activityType: a.activityType || a.activity_type || 'khac',
  startDate: a.startDate || a.start_date,
  endDate: a.endDate || a.end_date,
  location: a.location || '',
  status: a.status || 'planned',
  maxParticipants: a.maxParticipants ?? a.max_participants ?? undefined,
  currentParticipants: a.currentParticipants ?? a.current_participants ?? 0,
  ctxhPoint: a.ctxhPoint ?? a.ctxh_point ?? 0,
  createdAt: a.createdAt || a.created_at,
  updatedAt: a.updatedAt || a.modified_at,
});

type PublicActivityResponse = {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  start_date?: string;
  end_date?: string;
  location?: string | null;
  ctxh_point?: number;
  max_participants?: number;
  current_participants?: number;
};

type ApiParticipant = {
  id?: number;
  activityId?: number;
  activity_id?: number;
  memberId?: number;
  member_id?: number;
  registeredAt?: string;
  created_at?: string;
  checkInTime?: string;
  check_in?: string;
  checkOutTime?: string;
  check_out?: string;
  checking_attendence?: number;
  approval_status?: 'pending' | 'approved' | 'rejected';
  member?: {
    id?: number;
    code?: string;
    fullName?: string;
    full_name?: string;
    email?: string;
    phoneNumber?: string;
    phone_number?: string;
    avatar?: string;
    avatar_url?: string;
  };
};

type AttendanceStatisticsApi = {
  total?: number;
  checkedIn?: number;
  checkedOut?: number;
  notCheckedIn?: number;
  attendanceRate?: number | string;
  statusStats?: {
    absent?: number;
    present?: number;
    excused?: number;
    late?: number;
  };
};

const mapAttendance = (
  value?: number,
): 'registered' | 'attended' | 'absent' | 'late' => {
  if (value === 1) return 'attended';
  if (value === 2) return 'late';
  if (value === 3) return 'absent';
  return 'registered';
};

const mapParticipant = (p: ApiParticipant) => ({
  id: Number(p.id || 0),
  activityId: Number(p.activityId ?? p.activity_id ?? 0),
  memberId: Number(p.memberId ?? p.member_id ?? p.member?.id ?? 0),
  member: {
    id: Number(p.member?.id ?? p.memberId ?? p.member_id ?? 0),
    code: p.member?.code || '',
    fullName: p.member?.fullName || p.member?.full_name || '',
    email: p.member?.email || '',
    phoneNumber: p.member?.phoneNumber || p.member?.phone_number || '',
    avatar: p.member?.avatar || p.member?.avatar_url || '',
  },
  attendanceStatus: mapAttendance(p.checking_attendence),
  registeredAt: p.registeredAt || p.created_at || '',
  checkInTime: p.checkInTime || p.check_in || '',
  checkOutTime: p.checkOutTime || p.check_out || '',
  approvalStatus: p.approval_status || 'pending',
});

/**
 * Activity Service
 */
class ActivityService extends BaseService<Activity, CreateActivityRequest, UpdateActivityRequest> {
  private static _instance: ActivityService | null = null;

  private static instance(): ActivityService {
    if (!ActivityService._instance) {
      ActivityService._instance = new ActivityService();
    }
    return ActivityService._instance;
  }

  constructor() {
    super('activity');
  }

  static getSelect(): Promise<ActivitySelectOption[]> {
    return ActivityService.instance().getSelect();
  }

  static getUpcoming(params?: { limit?: number }): Promise<Activity[]> {
    return ActivityService.instance().getUpcoming(params);
  }

  static getPast(params?: ActivityListParams): Promise<BasePaginatedResponse<Activity>> {
    return ActivityService.instance().getPast(params);
  }

  static getByDateRange(startDate: string, endDate: string): Promise<Activity[]> {
    return ActivityService.instance().getByDateRange(startDate, endDate);
  }

  static registerMember(
    activityId: number,
    data: ActivityRegistrationRequest,
  ): Promise<ActivityParticipant> {
    return ActivityService.instance().registerMember(activityId, data);
  }

  static cancelRegistration(activityId: number, memberId: number): Promise<void> {
    return ActivityService.instance().cancelRegistration(activityId, memberId);
  }

  static getParticipants(
    activityId: number,
    params?: ActivityListParams,
  ): Promise<ActivityParticipant[]> {
    return ActivityService.instance().getParticipants(activityId, params);
  }

  static updateAttendance(activityId: number, data: UpdateAttendanceRequest): Promise<void> {
    return ActivityService.instance().updateAttendance(activityId, data);
  }

  static getActivityStatistics(): Promise<ActivityStatistics> {
    return ActivityService.instance().getActivityStatistics();
  }

  static checkInMember(activityId: number, memberId: number): Promise<void> {
    return ActivityService.instance().checkInMember(activityId, memberId);
  }

  static checkOutMember(activityId: number, memberId: number): Promise<void> {
    return ActivityService.instance().checkOutMember(activityId, memberId);
  }

  static updateAttendanceStatus(
    activityId: number,
    memberId: number,
    status: number,
  ): Promise<void> {
    return ActivityService.instance().updateAttendanceStatus(activityId, memberId, status);
  }

  static bulkCheckIn(activityId: number, memberIds: number[]): Promise<void> {
    return ActivityService.instance().bulkCheckIn(activityId, memberIds);
  }

  static getActivityAttendanceStatistics(
    activityId: number,
  ): Promise<ActivityAttendanceStatistics> {
    return ActivityService.instance().getActivityAttendanceStatistics(activityId);
  }

  static unregisterMember(activityId: number, memberId: number): Promise<void> {
    return ActivityService.instance().unregisterMember(activityId, memberId);
  }

  static getMemberActivities(
    memberId: number,
    params?: ActivityListParams,
  ): Promise<BasePaginatedResponse<Activity>> {
    return ActivityService.instance().getMemberActivities(memberId, params);
  }

  static generateQRCodeToken(
    activityId: number,
    type: 'register' | 'attendance',
  ): Promise<{ token: string; expiresAt: string }> {
    return ActivityService.instance().generateQRCodeToken(activityId, type);
  }

  static registerViaQR(activityId: number, qrToken: string): Promise<void> {
    return ActivityService.instance().registerViaQR(activityId, qrToken);
  }

  static checkInViaQR(
    activityId: number,
    qrToken: string,
  ): Promise<{ code: number; success: boolean; message: string; data: unknown }> {
    return ActivityService.instance().checkInViaQR(activityId, qrToken);
  }

  /**
   * Get activities for dropdown/select
   */
  async getSelect(): Promise<ActivitySelectOption[]> {
    const response = await this.http.get<ActivitySelectOption[]>('/activity/get-select');
    return response.data;
  }

  /**
   * Get upcoming activities
   */
  async getUpcoming(params?: { limit?: number }): Promise<Activity[]> {
    const response = await this.http.get<Activity[]>(
      '/activity/upcoming',
      params as Record<string, string | number | boolean | null | undefined>,
    );
    return response.data;
  }

  /**
   * Get past activities
   */
  async getPast(params?: ActivityListParams): Promise<BasePaginatedResponse<Activity>> {
    return this.http.getPaginated<Activity>(
      '/activity/past',
      params as Record<string, string | number | boolean | null | undefined>,
    );
  }

  /**
   * Get activities by date range
   */
  async getByDateRange(startDate: string, endDate: string): Promise<Activity[]> {
    const response = await this.http.get<Activity[]>('/activity/date-range', {
      startDate,
      endDate,
    });
    return response.data;
  }

  /**
   * Register member for activity
   */
  async registerMember(
    activityId: number,
    data: ActivityRegistrationRequest,
  ): Promise<ActivityParticipant> {
    const response = await this.http.post<ActivityParticipant>(
      `/activity/${activityId}/register`,
      data as unknown as Record<string, unknown>,
    );
    return response.data;
  }

  /**
   * Cancel registration
   */
  async cancelRegistration(activityId: number, memberId: number): Promise<void> {
    await this.http.delete(`/activity/${activityId}/cancel/${memberId}`);
  }

  /**
   * Get activity participants
   */
  async getParticipants(
    activityId: number,
    params?: ActivityListParams,
  ): Promise<ActivityParticipant[]> {
    const response = await this.http.get<ActivityParticipant[]>(
      `/activity/${activityId}/participants`,
      params as Record<string, string | number | boolean | null | undefined>,
    );
    return response.data;
  }

  /**
   * Update attendance status
   */
  async updateAttendance(activityId: number, data: UpdateAttendanceRequest): Promise<void> {
    await this.http.put<void>(
      `/activity/${activityId}/attendance`,
      data as unknown as Record<string, unknown>,
    );
  }

  /**
   * Get activity statistics
   */
  async getActivityStatistics(): Promise<ActivityStatistics> {
    const response = await this.http.get<ActivityStatistics>('/activity/statistics');
    return response.data;
  }

  /**
   * Check-in member for activity
   */
  async checkInMember(activityId: number, memberId: number): Promise<void> {
    await this.http.post<void>(`/activity/${activityId}/check-in/${memberId}`);
  }

  /**
   * Check-out member from activity
   */
  async checkOutMember(activityId: number, memberId: number): Promise<void> {
    await this.http.post<void>(`/activity/${activityId}/check-out/${memberId}`);
  }

  /**
   * Update attendance status for a member
   */
  async updateAttendanceStatus(
    activityId: number,
    memberId: number,
    status: number,
  ): Promise<void> {
    await this.http.put<void>(`/activity/${activityId}/attendance/${memberId}`, {
      status,
    } as unknown as Record<string, unknown>);
  }

  /**
   * Bulk check-in multiple members
   */
  async bulkCheckIn(activityId: number, memberIds: number[]): Promise<void> {
    await this.http.post<void>(`/activity/${activityId}/bulk-check-in`, {
      memberIds,
    } as unknown as Record<string, unknown>);
  }

  /**
   * Get activity attendance statistics
   */
  async getActivityAttendanceStatistics(activityId: number): Promise<ActivityAttendanceStatistics> {
    const response = await this.http.get<AttendanceStatisticsApi>(
      `/activity/${activityId}/statistics`,
    );
    const stats = response.data || {};
    const attendanceRate = Number(stats.attendanceRate || 0);

    return {
      totalRegistered: stats.total ?? 0,
      totalAttended: stats.checkedIn ?? stats.statusStats?.present ?? 0,
      totalAbsent: stats.notCheckedIn ?? stats.statusStats?.absent ?? 0,
      totalLate: stats.statusStats?.late ?? 0,
      attendanceRate: Number.isFinite(attendanceRate) ? attendanceRate : 0,
      registeredMembers: [],
    };
  }

  /**
   * Unregister member from activity
   */
  async unregisterMember(activityId: number, memberId: number): Promise<void> {
    await this.http.delete(`/activity/${activityId}/unregister/${memberId}`);
  }

  /**
   * Get registered members for activity with pagination
   */
  async getRegisteredMembers(
    activityId: number,
    params?: ActivityListParams,
  ): Promise<BasePaginatedResponse<ActivityParticipant>> {
    return this.http.getPaginated<ActivityParticipant>(
      `/activity/${activityId}/members`,
      params as Record<string, string | number | boolean | null | undefined>,
    );
  }

  /**
   * Get member's registered activities
   */
  async getMemberActivities(
    memberId: number,
    params?: ActivityListParams,
  ): Promise<BasePaginatedResponse<Activity>> {
    return this.http.getPaginated<Activity>(
      `/activity/member/${memberId}/activities`,
      params as Record<string, string | number | boolean | null | undefined>,
    );
  }

  /**
   * Generate QR code token for activity
   * CÃ³ 2 loáº¡i token: 'register' (Ä‘Äƒng kÃ½ tham gia) vÃ  'attendance' (Ä‘iá»ƒm danh)
   */
  async generateQRCodeToken(
    activityId: number,
    type: 'register' | 'attendance',
  ): Promise<{ token: string; expiresAt: string }> {
    const response = await this.http.post<{ token: string; expiresAt: string }>(
      `/activity/${activityId}/qr-token`,
      {
        type,
      } as unknown as Record<string, unknown>,
    );
    return response.data;
  }

  /**
   * ÄÄƒng kÃ½ tham gia qua QR code
   */
  async registerViaQR(activityId: number, qrToken: string): Promise<void> {
    await this.http.post<unknown>(`/activity/${activityId}/qr-register`, {
      token: qrToken,
    } as unknown as Record<string, unknown>);
  }

  /**
   * Check-in (Ä‘iá»ƒm danh) qua QR code
   */
  async checkInViaQR(activityId: number, qrToken: string): Promise<{
    code: number;
    success: boolean;
    message: string;
    data: unknown;
  }> {
    const response = await this.http.post<unknown>(`/activity/${activityId}/qr-check-in`, {
      token: qrToken,
    } as unknown as Record<string, unknown>);
    return response;
  }

  static async approveRegistration(registrationId: number) {
    const res = await apiClient.patch(`/activity/registrations/${registrationId}/approve`);
    return res?.data?.data ?? res?.data;
  }

  static async rejectRegistration(registrationId: number, note?: string) {
    const res = await apiClient.patch(`/activity/registrations/${registrationId}/reject`, { note });
    return res?.data?.data ?? res?.data;
  }

  static async archiveRegistration(registrationId: number) {
    const res = await apiClient.patch(`/activity/registrations/${registrationId}/archive`);
    return res?.data?.data ?? res?.data;
  }

  static async unarchiveRegistration(registrationId: number) {
    const res = await apiClient.patch(`/activity/registrations/${registrationId}/unarchive`);
    return res?.data?.data ?? res?.data;
  }

  static async getList(params?: Record<string, unknown>) {
    const res = await apiClient.get('/activity/get-list', { params });
    const payload = res?.data?.data || {};
    const list = (payload.list || []).map(mapApiActivity);
    return {
      ...res.data,
      data: {
        ...payload,
        list,
      },
    };
  }

  static async getById(id: number) {
    const res = await apiClient.get(`/activity/${id}`);
    const payload = res?.data?.data;
    return mapApiActivity(payload);
  }

  static async create(data: Record<string, unknown>) {
    const payload = {
      ...data,
      activity_type: (data as any).activityType,
      start_date: (data as any).startDate,
      end_date: (data as any).endDate,
      max_participants: (data as any).maxParticipants,
      current_participants: (data as any).currentParticipants,
      ctxh_point: (data as any).ctxhPoint,
    };
    return apiClient.post('/activity', payload).then((r) => r.data);
  }

  static async update(id: number, data: Record<string, unknown>) {
    const payload = {
      ...data,
      activity_type: (data as any).activityType,
      start_date: (data as any).startDate,
      end_date: (data as any).endDate,
      max_participants: (data as any).maxParticipants,
      current_participants: (data as any).currentParticipants,
      ctxh_point: (data as any).ctxhPoint,
    };
    return apiClient.put(`/activity/${id}`, payload).then((r) => r.data);
  }

  static async delete(id: number) {
    return apiClient.delete(`/activity/${id}`).then((r) => r.data);
  }

  static async deleteMany(ids: number[]) {
    return apiClient.delete('/activity', { data: { ids } }).then((r) => r.data);
  }

  static async getRegisteredMembers(activityId: number, params?: Record<string, unknown>) {
    const res = await apiClient.get(`/activity/${activityId}/members`, { params });
    const payload = res?.data?.data || {};
    const list = (payload.list || []).map(mapParticipant);

    return {
      ...res.data,
      data: {
        ...payload,
        list,
      },
    };
  }

  static async getPublicById(id: number) {
    const res = await apiClient.get(`/activity/public/${id}`);
    return (res?.data?.data || null) as PublicActivityResponse | null;
  }

  static async registerFromPublicForm(
    activityId: number,
    payload: {
      fullName: string;
      studentCode: string;
      email?: string;
      phoneNumber?: string;
      note?: string;
      branchId?: number;
    },
  ) {
    const res = await apiClient.post(`/activity/${activityId}/register-form`, payload);
    return res?.data?.data ?? res?.data;
  }
}

export default ActivityService;

