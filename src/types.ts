export interface VideoFormat {
  itag: string | number;
  qualityLabel: string;
  container: string;
  hasVideo: boolean;
  hasAudio: boolean;
  audioBitrate: number | null;
  mimeType: string;
  sizeMb: string | null;
  fps: number | null;
}

export interface AuthorInfo {
  name: string;
  user?: string;
  channelUrl: string;
  subscriberCount?: number;
  avatar: string | null;
}

export interface VideoInfo {
  title: string;
  description: string;
  durationSeconds: number;
  viewCount: string;
  thumbnailUrl: string;
  author: AuthorInfo;
  formats: {
    combined: VideoFormat[];
    videoOnly: VideoFormat[];
    audioOnly: VideoFormat[];
  };
}

export interface SearchResult {
  id: string;
  url: string;
  title: string;
  durationSeconds: number;
  thumbnailUrl: string;
  author: {
    name: string;
  };
}

export interface RecentSearch {
  url: string;
  title: string;
  thumbnailUrl: string;
  durationSeconds: number;
  authorName: string;
  timestamp: number;
}

