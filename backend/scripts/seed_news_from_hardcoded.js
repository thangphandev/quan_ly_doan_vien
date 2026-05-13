require('dotenv').config();
const db = require('../src/models');

const seedNews = [
  { title: 'Khai mạc Chiến dịch Mùa hè xanh 2025 – Sức trẻ Đại Nam ra quân!', image_url: '/images/news/news1.jpg' },
  { title: 'Gian hàng gây quỹ thiện nguyện của sinh viên CNTT tại Ngày hội Sinh viên 2025.', image_url: '/images/news/news2.jpg' },
  { title: 'Đại hội Liên Chi Đoàn Khoa CNTT nhiệm kỳ 2024 – 2026', image_url: '/images/news/news3.jpg' },
  { title: 'Sinh viên CNTT tham gia diễu hành – biểu diễn chào mừng Đại hội Đoàn TNCS Hồ Chí Minh.', image_url: '/images/news/news4.jpg' },
  { title: 'CHÚC MỪNG NGÀY NHÀ GIÁO VIỆT NAM 20-11: TRI ÂN CÁC THẦY CÔ GIÁO KHOA CNTT', image_url: '/images/news/news5.jpg' },
  { title: 'Tại sao giảng viên Đại học Đại Nam cần đi thực tế doanh nghiệp?', image_url: '/images/news/news6.jpg' },
  { title: 'DOANH NGHIỆP ĐỒNG HÀNH TRONG BỒI DƯỠNG KIẾN THỨC THỰC TẾ HỌC PHẦN “CÔNG NGHỆ PHẦN MỀM” CHO SINH VIÊN KHÓA 17 - KHOA CNTT', image_url: '/images/news/news7.jpg' },
  { title: 'Giao lưu thể thao “Kết nối đoàn viên – Lan tỏa năng lượng tích cực”', image_url: '/images/news/news8.jpg' },
  { title: 'Ngày hội Việc làm Công nghệ thông tin 2025 – Cầu nối giữa sinh viên và doanh nghiệp', image_url: '/images/news/news9.jpg' },
  { title: 'Workshop “Kỹ năng phỏng vấn và viết CV công nghệ”', image_url: '/images/news/news10.jpg' },
  { title: 'Đêm nhạc Sinh viên Đại Nam – Giai điệu tuổi trẻ', image_url: '/images/news/news11.jpg' },
  { title: 'Sinh viên CNTT tình nguyện hỗ trợ thi tốt nghiệp THPT 2025', image_url: '/images/news/news12.jpg' },
  { title: 'Ra mắt Câu lạc bộ An toàn thông tin DNU-SEC', image_url: '/images/news/news13.jpg' },
  { title: 'Hội thao chào mừng 26/3 – Khỏe để học tập và cống hiến', image_url: '/images/news/news14.jpg' },
  { title: 'Đoàn viên DNU tham gia Dự án “Trồng cây xanh vì môi trường”', image_url: '/images/news/news15.jpg' },
  { title: 'Lễ kỷ niệm 94 năm ngày thành lập Đoàn TNCS Hồ Chí Minh (26/3/1931–2025)', image_url: '/images/news/news16.jpg' },
];

(async () => {
  try {
    await db.sequelize.authenticate();

    for (let i = 0; i < seedNews.length; i += 1) {
      const item = seedNews[i];
      const exists = await db.News.findOne({ where: { title: item.title } });
      if (exists) continue;

      const createdAt = new Date();
      createdAt.setDate(createdAt.getDate() - (i + 1));

      await db.News.create({
        title: item.title,
        article_url: `https://dainam.edu.vn/tin-tuc/${i + 1}`,
        image_url: item.image_url,
        status: true,
        created_at: createdAt,
        modified_at: createdAt,
      });
    }

    const count = await db.News.count();
    console.log(`seeded news count: ${count}`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await db.sequelize.close();
  }
})();
