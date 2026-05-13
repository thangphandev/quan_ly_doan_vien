import type { YouthUnionMember } from '../../../app-types/youth-union-member';

type ApiMember = Record<string, any>;

const mapStatus = (status?: string | number): YouthUnionMember['status'] => {
  if (status === 1 || status === 'active') return 'active';
  if (status === 0 || status === 'inactive') return 'inactive';
  if (status === 2 || status === 'graduated') return 'graduated';
  if (status === 3 || status === 'transferred') return 'transferred';
  return 'inactive';
};

export const mapApiMemberToUiMember = (m: ApiMember): YouthUnionMember => ({
  id: Number(m.id),
  code: m.code || m.user_name || '',
  fullName: m.fullName || m.full_name || m.user_name || '',
  email: m.email || '',
  phoneNumber: m.phoneNumber || m.phone_number || m.phone || '',
  studentId: m.studentId || m.studentCode || m.student_code || m.code || '',
  joinDate: m.joinDate || m.join_date || undefined,
  status: mapStatus(m.status),
  branchId: Number(m.branchId || m.branch_id || m.branchId || m.branch?.id || 0),
  cohortId: Number(m.cohortId || m.cohort_id || 0),
  avatar: m.avatar || m.avatarUrl || m.avatar_url || undefined,
  branch:
    m.branch ||
    (m.branch_id || m.branch_name
      ? { id: Number(m.branch_id || 0), name: m.branch_name || 'Chưa có', code: m.branch_code }
      : undefined),
  cohort:
    m.cohort ||
    (m.cohort_id || m.cohort_name
      ? { id: Number(m.cohort_id || 0), name: m.cohort_name || 'Chưa có', code: m.cohort_code }
      : undefined),
  // ảnhựng ừ bảng: branch_position (từ JOIN member_branch_history) hoặc position trực tiếp
  position: m.branch_position || m.branchPosition || m.position || undefined,
  createdAt: m.createdAt || m.created_at,
  updatedAt: m.updatedAt || m.updated_at,
});

export const mapApiMembersToUiMembers = (list: ApiMember[] = []): YouthUnionMember[] =>
  list.map(mapApiMemberToUiMember);
