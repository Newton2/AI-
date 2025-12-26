
export type Language = 'en' | 'zh';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: 'Research' | 'Product' | 'Policy' | 'Hardware';
  impact: number; // 1-10
  date: string;
}

export interface AIState {
  dailySummary: string;
  newsItems: NewsItem[];
  sources: GroundingSource[];
  isSearching: boolean;
  error: string | null;
}

export type Category = 'All' | 'Research' | 'Product' | 'Policy' | 'Hardware';
