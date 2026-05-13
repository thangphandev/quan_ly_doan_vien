import type { YouthUnionMember } from '../../../../../app-types/youth-union-member';
import type { UserAccount } from './types';

const mapStatus = (status?: unknown): UserAccount['status'] => {
  // BE thường trả số: 1 = active, 0 = locked
  if (status === 1 || status === '1') return 'active';
  if (status === 0 || status === '0') return 'locked';

  // Hỗ trợ thêm trường hợp trả chuỗi
  if (typeof status === 'string') {
    const normalized = status.trim().toLowerCase();

    // FE labels
    if (normalized === 'active') return 'active';
    if (normalized === 'locked') return 'locked';

    // BE labels thường gặp
    if (normalized === 'inactive' || normalized === 'suspended' || normalized === 'disabled') {
      return 'locked';
    }
  }

  // Mặc định an toàn
  return 'locked';
};

export const mapUserStatusToMemberStatus = (status: UserAccount['status']): 0 | 1 =>
  status === 'active' ? 1 : 0;

export const mapMemberToUserAccount = (member: YouthUnionMember): UserAccount => ({
  id: member.id,
  fullName: member.fullName || '',
  email: member.email || '',
  studentCode: member.phoneNumber || member.studentId || '-',
  branch: member.branch?.name || '-',
  status: mapStatus(member.status),
  lastLoginAt: undefined,
  createdAt: member.createdAt,
});

export const mapMembersToUserAccounts = (members: YouthUnionMember[] = []): UserAccount[] =>
  members.map(mapMemberToUserAccount);