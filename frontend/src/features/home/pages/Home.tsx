import BirthdayCard from '@components/common/home/BirthdayCard';
import HeroSlider from '@components/common/home/HeroSlider';
import SectionBCH from '@components/common/home/SectionBCH';
import SectionIntro from '@components/common/home/SectionIntro';
import SectionDevelopmentJourney from '@components/common/home/SectionDevelopmentJourney';
import SectionTinTuc, { type NewsData } from '@components/common/home/SectionTinTuc';
import { useEffect, useState } from 'react';
import { sliderBannerService } from '../../../services/api/slider-banner.service';
import { newsService } from '../../../services/api/news.service';
import type { SliderBanner } from '../../../app-types/slider-banner';
import './Home.css';

const Home = () => {
  const [allNews, setAllNews] = useState<NewsData[]>([]);
  const [loading, setLoading] = useState(true);
  const [sliders, setSliders] = useState<SliderBanner[]>([]);

  const fallbackSliderImages = [
    'https://atm273446-s3user.vcos.cloudstorage.com.vn/dhdainam/asset/images/majors/z6444431580748_f1ab91bcffb9a7f6e76457adf30de109_1.jpg',
    'https://atm273446-s3user.vcos.cloudstorage.com.vn/dhdainam/asset/images/majors/cwbymy5sb21vpylncihd20220531082533_thump.jpg',
    'https://atm273446-s3user.vcos.cloudstorage.com.vn/dhdainam/asset/images/majors/6be2fx40npyas3zpk1tn20240617072237_thump.jpg',
  ];

  useEffect(() => {
    const loadSliders = async () => {
      try {
        const data = await sliderBannerService.getHomeSliders({ limit: 5 });
        setSliders(data);
      } catch (error) {
        console.error('Failed to load sliders:', error);
        setSliders(
          fallbackSliderImages.map((imgUrl, index) => ({
            id: index,
            code: `fallback-${index}`,
            name: `Fallback Slider ${index + 1}`,
            image: imgUrl,
            isActive: true,
          })),
        );
      }
    };

    loadSliders();
  }, []);

  useEffect(() => {
    const loadNews = async () => {
      try {
        setLoading(true);
        const data = await newsService.getAll();

        const mapped: NewsData[] = data
          .filter((item) => item.status !== false)
          .map((item) => {
          const createdAt = item.created_at ? new Date(item.created_at) : new Date();
          const diffMs = Date.now() - createdAt.getTime();
          const diffDays = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)));

          return {
            id: item.id,
            title: item.title,
            image: item.image_url || '/images/news/fallback.png',
            articleUrl: item.article_url,
            time: `${diffDays} ngày trước`,
          };
        });

        setAllNews(mapped);
      } catch (error) {
        console.error('Failed to load news:', error);
        setAllNews([]);
      } finally {
        setLoading(false);
      }
    };

    loadNews();
  }, []);

  return (
    <div className="w-full">
      <BirthdayCard />
      <HeroSlider sliders={sliders} />
      <SectionIntro />
      <SectionDevelopmentJourney />
      <SectionBCH />
      <SectionTinTuc allNews={allNews} loading={loading} />
    </div>
  );
};

export default Home;
