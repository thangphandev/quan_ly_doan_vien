// Member Selector Component
import { Select, SelectProps } from 'antd';
import { useEffect, useState } from 'react';
import MemberService from '../../services/api/member.service';
import { MemberSelectOption } from '../../app-types/youth-union-member';

interface MemberSelectorProps extends Omit<SelectProps, 'options'> {
  value?: number | number[];
  onChange?: (value: number | number[]) => void;
  branchId?: number;
  mode?: 'multiple' | 'tags';
}

export const MemberSelector: React.FC<MemberSelectorProps> = ({
  value,
  onChange,
  branchId,
  ...props
}) => {
  const [members, setMembers] = useState<MemberSelectOption[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMembers();
  }, [branchId]);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      if (branchId) {
        // Fetch members of the specific branch
        const { default: BranchServiceAPI } = await import('../../services/api/branch.service');
        const response = await BranchServiceAPI.getMembersByBranch(branchId, { page: 1, limit: 1000 });
        setMembers(
          (response.data?.list || []).map((m: any) => ({
            id: m.id,
            code: m.student_code || m.code || '',
            full_name: m.full_name || m.user_name || '',
            email: m.email || '',
          }))
        );
      } else {
        const data = await MemberService.getSelect();
        setMembers(data);
      }
    } catch (error) {
      console.error('Error fetching members:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Select
      placeholder="Chọn đoàn viên"
      loading={loading}
      value={value}
      onChange={onChange}
      options={members.map((member) => ({
        label: `${member.code} - ${member.full_name}`,
        value: member.id,
      }))}
      showSearch
      filterOption={(input, option) =>
        (option?.label?.toString() ?? '').toLowerCase().includes(input.toLowerCase())
      }
      {...props}
    />
  );
};
