import CheckOutlined from '@ant-design/icons/lib/icons/CheckOutlined';
import StudentActivitiesLookup from '@components/common/checkActivites/StudentActivitiesLookup';
import ErrorBoundary from '@components/common/ErrorBoundary';
import '@styles/home/CheckAtivities.scss';
import { Spin } from 'antd';
import React, { useState, useEffect } from 'react';
import apiClient from '@/base/interceptors/axios.instance';

const CheckActivites = () => {
  const [studentId, setStudentId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [searchedStudentId, setSearchedStudentId] = useState<string | null>(null);

  useEffect(() => {
    if (!searchedStudentId) {
      setStudentId('');
    }
  }, [searchedStudentId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSuccess(false);
    setSearchedStudentId(null);
    if (/^\d*$/.test(value)) {
      setStudentId(value);
      setError('');
    } else {
      setError('Mã sinh viên chỉ được chứa số');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(false);

    if (studentId.trim() === '') {
      setError('Vui lòng nhập mã sinh viên');
      return;
    }
    if (!/^\d+$/.test(studentId)) {
      setError('Mã sinh viên không hợp lệ (chỉ nhập số)');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const keyword = studentId.trim();

      let list: any[] = [];

      // Lần 1: endpoint hiện tại
      const res = await apiClient.get('/member/get-list', {
        params: { page: 1, limit: 1, search: keyword },
        headers: { 'Cache-Control': 'no-cache' },
      });

      list = res?.data?.data?.list || [];

      // Fallback: nếu 304/không có body hoặc list rỗng
      if (!list.length) {
        const fallbackRes = await apiClient.get('/member/search', {
          params: { page: 1, limit: 1, search: keyword },
          headers: { 'Cache-Control': 'no-cache' },
        });
        list = fallbackRes?.data?.data?.list || [];
      }

      const first = list[0];

      if (!first) {
        setError('Không tìm thấy mã sinh viên trong hệ thống');
        setSuccess(false);
        return;
      }

      setSuccess(true);

      const resolvedStudentId = String(
        first.studentId ?? first.student_code ?? first.studentCode ?? keyword,
      ).trim();

      setTimeout(() => {
        setSearchedStudentId(resolvedStudentId);
      }, 0);
    } catch (err) {
      console.error(err);
      setError('Không thể kết nối máy chủ, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  const handleGoBack = () => {
    setSearchedStudentId(null);
    setStudentId('');
    setSuccess(false);
    setError('');
  };

  // Nếu đã search thành công, hiển thị StudentActivitiesLookup
  if (searchedStudentId) {
    return (
      <ErrorBoundary
        fallback={
          <div className="min-h-[50vh] flex flex-col items-center justify-center p-6">
            <p className="text-red-600 font-semibold mb-3">Có lỗi khi hiển thị lịch sử hoạt động.</p>
            <button
              onClick={handleGoBack}
              className="px-4 py-2 rounded-lg bg-[#1E3A8A] text-white hover:bg-[#2542ad]"
            >
              Quay lại tra cứu
            </button>
          </div>
        }
      >
        <StudentActivitiesLookup
          initialStudentId={searchedStudentId}
          onGoBack={handleGoBack}
        />
      </ErrorBoundary>
    );
  }

  return (
    <div className="relative py-12 flex flex-col items-center justify-center min-h-1/2 overflow-hidden bg-gradient-to-b from-[#e0e7ff] via-[#f0f4ff] to-[#c7d2fe] transition-all">
      <h1 className="text-3xl font-extrabold text-center text-[#1E3A8A] mb-2 drop-shadow-sm tracking-tight">
        TRA CỨU HOẠT ĐỘNG ĐOÀN
      </h1>
      <div className="w-24 h-1 bg-[#1E3A8A] mx-auto mb-6 rounded"></div>
      <div className="w-full max-w-3xl bg-white shadow-xl border border-gray-200 rounded-2xl p-8 relative z-10">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Tra cứu hoạt động</h2>
        <p className="text-gray-500 text-lg text-center mb-6">
          Nhập mã sinh viên để xem lịch sử tham gia
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="relative">
            <input
              type="text"
              value={studentId}
              onChange={handleChange}
              disabled={loading}
              placeholder="Vui lòng nhập mã sinh viên"
              className={`w-full px-4 py-4 border-2 rounded-xl outline-none backdrop-blur-sm transition-shadow shadow-sm focus:shadow-lg text-lg
                ${
                  error
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-300 animate-shake'
                    : 'border-[#1E3A8A]/30 focus:border-[#1E3A8A] focus:ring-[#1E3A8A]/60'
                }
                ${loading ? 'bg-gray-100 opacity-70 cursor-not-allowed' : ''}
              `}
              style={{
                transition: 'border 0.2s, box-shadow 0.2s',
              }}
            />
          </div>
          {error && <p className="text-red-500 text-sm animate-fade-in">{error}</p>}
          {success && !error && (
            <div className="flex items-center gap-2">
              <CheckOutlined className="text-green-600" style={{ color: '00A63E' }} />
              <p className="text-green-600 text-sm font-medium animate-fade-in">
                Tìm kiếm thành công!
              </p>
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 bg-[#1E3A8A] text-white text-xl font-bold rounded-xl shadow-md transition transform hover:bg-[#2542ad] hover:scale-[1.03] active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/50
              ${loading ? 'opacity-60 cursor-wait' : ''}
            `}
          >
            {loading ? <Spin /> : 'Tra cứu'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CheckActivites;
