const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface Message {
  id: string;
  roomId: string;
  userId: string;
  username: string;
  avatar: string;
  content: string;
  messageType: string;
  timestamp: string;
  citations?: string[];
}

export interface MessagesResponse {
  messages: Message[];
  hasMore: boolean;
}

export interface BibleVerse {
  bookCode: string;
  chapter: number;
  verse: number;
  text: string;
}

export interface PassageResponse {
  success: boolean;
  data: {
    refKey: string;
    translation: string;
    verses: BibleVerse[];
    source: 'redis' | 'db-cache' | 'db';
  };
}

export interface CompareResponse {
  success: boolean;
  data: {
    [translation: string]: {
      refKey: string;
      translation: string;
      verses: BibleVerse[];
      source: 'redis' | 'db-cache' | 'db';
    };
  };
}

export async function fetchPassage(
  reference: string,
  translation: string = 'ASV'
): Promise<PassageResponse> {
  const response = await fetch(
    `${API_URL}/api/bible/passage?ref=${encodeURIComponent(reference)}&translation=${translation}`
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch passage: ${response.statusText}`);
  }

  return response.json();
}

export async function compareTranslations(
  reference: string,
  translations: string[]
): Promise<CompareResponse> {
  const response = await fetch(
    `${API_URL}/api/bible/compare?ref=${encodeURIComponent(reference)}&translations=${translations.join(',')}`
  );

  if (!response.ok) {
    throw new Error(`Failed to compare translations: ${response.statusText}`);
  }

  return response.json();
}

export async function fetchMessages(
  roomId: string,
  limit: number = 50,
  before?: string
): Promise<MessagesResponse> {
  const url = new URL(`${API_URL}/api/messages/${roomId}`);
  url.searchParams.set('limit', limit.toString());
  if (before) {
    url.searchParams.set('before', before);
  }

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(`Failed to fetch messages: ${response.statusText}`);
  }

  return response.json();
}
