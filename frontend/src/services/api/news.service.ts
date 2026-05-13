import axiosInstance from '../../base/interceptors/axios.instance';
import type { BaseResponse } from '../../base/models/base';
import type { NewsFormValues, NewsItem } from '../../app-types/news';

class NewsService {
  private readonly BASE_URL = '/news';

  async getAll(): Promise<NewsItem[]> {
    const response = await axiosInstance.get<BaseResponse<NewsItem[]>>(`${this.BASE_URL}/get-all`);
    return response.data.data;
  }

  async create(data: NewsFormValues): Promise<NewsItem> {
    const response = await axiosInstance.post<BaseResponse<NewsItem>>(this.BASE_URL, data);
    return response.data.data;
  }

  async update(id: number, data: NewsFormValues): Promise<NewsItem> {
    const response = await axiosInstance.put<BaseResponse<NewsItem>>(`${this.BASE_URL}/${id}`, data);
    return response.data.data;
  }

  async delete(id: number): Promise<void> {
    await axiosInstance.delete(`${this.BASE_URL}/${id}`);
  }

  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', 'news');

    const response = await axiosInstance.post('/upload/single', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return response.data?.data?.storage?.url || '';
  }
}

export const newsService = new NewsService();
