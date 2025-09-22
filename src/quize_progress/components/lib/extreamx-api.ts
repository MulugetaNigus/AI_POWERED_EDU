import axios from 'axios';

const API_BASE_URL = 'https://extreamx.up.railway.app';
const MAX_RETRIES = 3;
const INITIAL_DELAY_MS = 1000; // 1 second initial delay

/**
 * Retry a function with exponential backoff
 * @param fn The async function to retry
 * @param maxRetries Maximum number of retry attempts
 * @param initialDelayMs Initial delay between retries in milliseconds
 * @returns The result of the function if successful
 * @throws The last error if all retries fail
 */
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = MAX_RETRIES,
  initialDelayMs: number = INITIAL_DELAY_MS
): Promise<T> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      // Don't retry for non-retryable errors
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        // Don't retry for client errors (4xx) except 429 (Too Many Requests)
        if (status && status >= 400 && status < 500 && status !== 429) {
          throw error;
        }
      }
      
      // If we've reached max retries, stop
      if (attempt === maxRetries) break;
      
      // Calculate delay with exponential backoff and jitter
      const delayMs = initialDelayMs * Math.pow(2, attempt) * (0.5 + 0.5 * Math.random());
      
      console.warn(`Attempt ${attempt + 1} failed. Retrying in ${Math.round(delayMs)}ms...`, error);
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }
  
  throw lastError || new Error('Unknown error occurred');
}

// Get user grade level from localStorage
const getUserGradeLevel = (): number => {
  try {
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      return parsedUser.user_grade_level || 12;
    }
  } catch (error) {
    console.error("Error getting user grade level from localStorage:", error);
  }
  return 12; // Default to grade 12 if there's an error
};

/**
 * Interface for question structure
 */
export interface Question {
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

/**
 * Interface for improvement area structure
 */
export interface ImprovementArea {
  topic: string;
  description: string;
}

/**
 * Interface for PDF analysis response
 */
export interface PDFAnalysisResponse {
  questions: Question[];
  topics: string[];
  improvementAreas: ImprovementArea[];
}

/**
 * Interface for questions generation response
 */
export interface QuestionsResponse {
  questions: Question[];
  topics: string[];
  improvementAreas: ImprovementArea[];
}

/**
 * Interface for feedback recommendation
 */
export interface FeedbackRecommendation {
  topic: string;
  action: string;
  resources: string[];
}

/**
 * Interface for personalized feedback response
 */
export interface PersonalizedFeedbackResponse {
  strengths: string[];
  weaknesses: string[];
  recommendations: FeedbackRecommendation[];
}

/**
 * Interface for answer structure in feedback generation
 */
export interface Answer {
  question: string;
  userAnswer: number;
  correctAnswer: number;
}

/**
 * Analyze PDF content and generate curriculum-aligned questions
 * @param content Text content extracted from PDF
 * @param subject Subject area for analysis (optional)
 * @param grade Grade level for question generation (optional)
 * @returns Promise with analysis results
 */
export async function analyzePDFContent(
  content: string, 
  subject?: string, 
  grade?: number
): Promise<PDFAnalysisResponse> {
  return withRetry(async () => {
    try {
      console.log('Analyzing PDF content with ExtreamX API...');
      
      const requestBody = {
        content: content,
        ...(subject && { subject }),
        ...(grade && { grade })
      };

      // Debug logging
      console.log('🚀 Sending PDF analysis request to ExtreamX API:');
      console.log('📍 URL:', `${API_BASE_URL}/analyze-pdf`);
      console.log('📦 Request Body:', JSON.stringify({...requestBody, content: content.substring(0, 100) + '...'}, null, 2));

      const response = await axios.post(`${API_BASE_URL}/analyze-pdf`, requestBody, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ PDF Analysis Response received:', response.status, response.statusText);

      if (!response.data) {
        throw new Error('Invalid response format from ExtreamX API');
      }

      // Validate response structure
      if (!response.data.questions || !Array.isArray(response.data.questions)) {
        throw new Error('Invalid questions format in API response');
      }

      if (!response.data.topics || !Array.isArray(response.data.topics)) {
        response.data.topics = ['General Topic'];
      }

      if (!response.data.improvementAreas || !Array.isArray(response.data.improvementAreas)) {
        response.data.improvementAreas = [{
          topic: 'General Study',
          description: 'Review the material and practice more questions.'
        }];
      }

      // Validate and fix each question
      response.data.questions = response.data.questions.map((question: any, index: number) => {
        if (!question.text || typeof question.text !== 'string') {
          question.text = `Question ${index + 1}`;
        }
        
        if (!Array.isArray(question.options) || question.options.length !== 4) {
          question.options = question.options || [];
          while (question.options.length < 4) {
            question.options.push(`Option ${question.options.length + 1}`);
          }
        }
        
        if (typeof question.correctAnswer !== 'number' || 
            question.correctAnswer < 0 || 
            question.correctAnswer > 3) {
          question.correctAnswer = 0;
        }
        
        if (!question.explanation || typeof question.explanation !== 'string') {
          question.explanation = `Explanation for question ${index + 1}`;
        }
        
        return question;
      });

      return response.data as PDFAnalysisResponse;
    } catch (error) {
      console.error('PDF analysis error:', error);
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || error.message;
        throw new Error(`ExtreamX API error: ${errorMessage}`);
      }
      throw new Error('Failed to analyze PDF content');
    }
  });
}

/**
 * Generate multiple choice questions for Ethiopian curriculum
 * @param subject Subject for question generation
 * @param difficulty Difficulty level (easy, medium, hard)
 * @param numQuestions Number of questions to generate (1-10)
 * @param grade Grade level (9-12, optional)
 * @returns Promise with generated questions
 */
export async function generateQuestionsForSubject(
  subject: string,
  difficulty: string = 'medium',
  numQuestions: number = 5,
  grade?: number
): Promise<QuestionsResponse> {
  return withRetry(async () => {
    try {
      console.log('Generating questions with ExtreamX API:', { subject, difficulty, numQuestions });
      
      // Validate and constrain parameters
      const safeNumQuestions = Math.min(10, Math.max(1, numQuestions));
      const validDifficulties = ['easy', 'medium', 'hard'];
      const safeDifficulty = validDifficulties.includes(difficulty) ? difficulty : 'medium';
      const userGrade = grade || getUserGradeLevel();

      const requestBody = {
        subject: subject,
        grade: userGrade,
        numQuestions: safeNumQuestions,
        difficulty: safeDifficulty
      };

      // Debug logging
      console.log('🚀 Sending request to ExtreamX API:');
      console.log('📍 URL:', `${API_BASE_URL}/generate-questions`);
      console.log('📦 Request Body:', JSON.stringify(requestBody, null, 2));

      const response = await axios.post(`${API_BASE_URL}/generate-questions`, requestBody, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ Response received:', response.status, response.statusText);

      if (!response.data) {
        throw new Error('Invalid response format from ExtreamX API');
      }

      // Validate response structure
      if (!response.data.questions || !Array.isArray(response.data.questions)) {
        throw new Error('Invalid questions format in API response');
      }

      if (response.data.questions.length === 0) {
        throw new Error('No questions generated by the API');
      }

      // Ensure we have topics and improvement areas
      if (!response.data.topics || !Array.isArray(response.data.topics)) {
        response.data.topics = [`${subject} Topics`];
      }

      if (!response.data.improvementAreas || !Array.isArray(response.data.improvementAreas)) {
        response.data.improvementAreas = [{
          topic: `${subject} Study`,
          description: 'Review the material and practice more questions.'
        }];
      }

      // Validate and fix each question
      response.data.questions = response.data.questions.map((question: any, index: number) => {
        if (!question.text || typeof question.text !== 'string') {
          question.text = `${subject} Question ${index + 1}`;
        }
        
        if (!Array.isArray(question.options) || question.options.length !== 4) {
          question.options = question.options || [];
          while (question.options.length < 4) {
            question.options.push(`Option ${question.options.length + 1}`);
          }
        }
        
        if (typeof question.correctAnswer !== 'number' || 
            question.correctAnswer < 0 || 
            question.correctAnswer > 3) {
          question.correctAnswer = 0;
        }
        
        if (!question.explanation || typeof question.explanation !== 'string') {
          question.explanation = `This is the correct answer for question ${index + 1}`;
        }
        
        return question;
      });

      console.log(`Successfully generated ${response.data.questions.length} questions`);
      return response.data as QuestionsResponse;
    } catch (error) {
      console.error('Question generation error:', error);
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || error.message;
        throw new Error(`ExtreamX API error: ${errorMessage}`);
      }
      throw new Error('Failed to generate questions');
    }
  });
}

/**
 * Generate personalized feedback from quiz answers
 * @param answers Array of quiz answers
 * @param topics Topics covered in the quiz
 * @param subject Subject area
 * @returns Promise with personalized feedback
 */
export async function generatePersonalizedFeedback(
  answers: Answer[],
  topics: string[],
  subject: string
): Promise<PersonalizedFeedbackResponse> {
  return withRetry(async () => {
    try {
      console.log('Generating personalized feedback with ExtreamX API...');
      
      if (!answers || answers.length === 0) {
        throw new Error('No answers provided for feedback generation');
      }

      const requestBody = {
        answers: answers,
        topics: topics || [],
        subject: subject
      };

      // Debug logging
      console.log('🚀 Sending feedback request to ExtreamX API:');
      console.log('📍 URL:', `${API_BASE_URL}/generate-feedback`);
      console.log('📦 Request Body:', JSON.stringify(requestBody, null, 2));

      const response = await axios.post(`${API_BASE_URL}/generate-feedback`, requestBody, {
        headers: {
          'Content-Type': 'application/json',
          // 'Authorization': "Bearer "
        }
      });

      console.log('✅ Feedback Response received:', response.status, response.statusText);

      if (!response.data) {
        throw new Error('Invalid response format from ExtreamX API');
      }

      // Validate response structure
      if (!response.data.strengths || !Array.isArray(response.data.strengths)) {
        response.data.strengths = ['Good effort on completing the quiz!'];
      }

      if (!response.data.weaknesses || !Array.isArray(response.data.weaknesses)) {
        response.data.weaknesses = [];
      }

      if (!response.data.recommendations || !Array.isArray(response.data.recommendations)) {
        response.data.recommendations = [];
      }

      // Process recommendations to ensure proper resource URLs
      response.data.recommendations = response.data.recommendations.map((rec: any) => {
        if (!rec.topic || typeof rec.topic !== 'string') {
          rec.topic = subject || 'Subject Study';
        }
        
        if (!rec.action || typeof rec.action !== 'string') {
          rec.action = `Practice more ${rec.topic} problems`;
        }
        
        // Ensure resources array exists and has valid URLs
        if (!Array.isArray(rec.resources)) {
          rec.resources = [];
        }
        
        // If no resources provided, create default ones
        if (rec.resources.length === 0) {
          const searchTerm = rec.topic.replace(/\s+/g, '+');
          rec.resources = [
            `https://www.youtube.com/results?search_query=${searchTerm}`,
            `https://www.google.com/search?q=${searchTerm}`
          ];
        } else {
          // Validate and fix existing resources
          rec.resources = rec.resources.map((resource: string) => {
            if (typeof resource === 'string' && resource.trim()) {
              return resource;
            }
            // If invalid resource, create a search URL
            const searchTerm = rec.topic.replace(/\s+/g, '+');
            return `https://www.google.com/search?q=${searchTerm}`;
          });
        }
        
        return rec;
      });

      return response.data as PersonalizedFeedbackResponse;
    } catch (error) {
      console.error('Feedback generation error:', error);
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || error.message;
        throw new Error(`ExtreamX API error: ${errorMessage}`);
      }
      throw new Error('Failed to generate personalized feedback');
    }
  });
}

/**
 * General educational chat with subject validation and curriculum enhancement
 * @param question The student's question
 * @param subject Subject area (optional)
 * @param grade Grade level (optional)
 * @param abortSignal AbortSignal for request cancellation (optional)
 * @returns Promise with AI response
 */
export async function chatWithAI(
  question: string,
  subject?: string,
  grade?: number,
  abortSignal?: AbortSignal
): Promise<{ answer: string; subject?: string; grade?: number; curriculum_aligned?: boolean }> {
  return withRetry(async () => {
    try {
      console.log('Chatting with ExtreamX AI...');
      
      if (!question || question.trim().length === 0) {
        throw new Error('Question cannot be empty');
      }

      const userGrade = grade || getUserGradeLevel();
      
      const requestBody = {
        question: question.trim(),
        ...(subject && { subject }),
        grade: userGrade
      };

      const response = await axios.post(`${API_BASE_URL}/chat`, requestBody, {
        headers: {
          'Content-Type': 'application/json'
        },
        signal: abortSignal
      });

      if (!response.data || !response.data.answer) {
        throw new Error('Invalid response format from ExtreamX API');
      }

      return {
        answer: response.data.answer,
        subject: response.data.subject,
        grade: response.data.grade,
        curriculum_aligned: response.data.curriculum_aligned
      };
    } catch (error) {
      console.error('Chat error:', error);
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || error.message;
        throw new Error(`ExtreamX API error: ${errorMessage}`);
      }
      throw new Error('Failed to get AI response');
    }
  });
}

/**
 * Check the health status of the ExtreamX API
 * @returns Promise with health status
 */
export async function checkAPIHealth(): Promise<{ status: string; service: string }> {
  try {
    const response = await axios.get(`${API_BASE_URL}/health`);
    return response.data;
  } catch (error) {
    console.error('Health check failed:', error);
    throw new Error('ExtreamX API is not available');
  }
}
