import type { BaseResponse } from '../base/models/base';

export interface NewsItem {
  id: number;
  title: string;
  article_url: string;
  image_url?: string;
  status?: boolean;
  created_at?: string;
}

export interface NewsFormValues {
  title: string;
  article_url: string;
  image_url?: string;
  status?: boolean;
}

export type NewsResponse = BaseResponse<NewsItem>;
