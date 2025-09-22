// src/pages/Dashboard/types.ts
export interface ChatHistory {
  grade: number;
  subject: string;
  messages: Array<{
    text: string;
    isAI: boolean;
    timestamp: string;
  }>;
}

export interface ChatH {
  email: string;
  id: number;
  subject: string;
  prompt: string;
  data: string;
  timestamp: string;
}

export interface CourseData {
  _id: string;
  grade: string;
  courseName: string;
  accuracy: string;
  courseDescription: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  text: string;
  isAI: boolean;
}

export interface ResponseMetadata {
  requestTime: string;
  responseTime: string;
  duration: number;
  grade: number;
  subject: string;
}
