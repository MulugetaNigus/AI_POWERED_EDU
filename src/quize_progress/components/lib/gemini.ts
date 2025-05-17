import axios, { AxiosError } from 'axios';

const API_URL = 'https://tuned-models.onrender.com';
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
let userGradeLevel: number;
const getUserGradeLevel = () => {
  try {
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      return parsedUser.user_grade_level;
    }
  } catch (error) {
    console.error("Error getting user grade level from localStorage:", error);
    return 12; // Default to grade 12 if there's an error
  }
};

userGradeLevel = getUserGradeLevel();

function cleanJsonResponse(response: string): string {
  try {
    // Log raw response for debugging
    console.log('Raw API response:', response);

    // Remove markdown code blocks and trim whitespace
    let cleaned = response
      .replace(/```(?:json|python)?\n?|\n?```/g, '')
      .replace(/^\s*[\r\n]+|[\r\n]+\s*$/g, '')
      .trim();

    // Remove trailing non-JSON characters (e.g., "ge")
    cleaned = cleaned.replace(/[^{}[\],":\w\s]*$/g, '');

    // Try parsing as-is first
    try {
      JSON.parse(cleaned);
      return cleaned;
    } catch (e) {
      console.log('Initial JSON parsing failed, attempting to clean response');
    }

    // Check if the response is Python code
    if (response.includes('def ') || response.includes('return ')) {
      console.log('Detected Python code in response, attempting to extract JSON data');

      // Look for return statement with JSON data
      const returnMatch = response.match(/return\s+({[\s\S]*})/);
      if (returnMatch && returnMatch[1]) {
        let jsonStr = returnMatch[1].trim();
        jsonStr = jsonStr
          .replace(/'/g, '"')
          .replace(/True/g, 'true')
          .replace(/False/g, 'false')
          .replace(/None/g, 'null');
        return fixJsonSyntax(jsonStr);
      }

      // Look for dictionary definitions
      const dictMatch = response.match(/question_set\s*=\s*(\[[\s\S]*?\])/);
      const topicsMatch = response.match(/topics\s*=\s*(\[[\s\S]*?\])/);
      const improvementMatch = response.match(/improvementAreas\s*=\s*(\[[\s\S]*?\])/);

      if (dictMatch && topicsMatch && improvementMatch) {
        let questions = dictMatch[1]
          .replace(/'/g, '"')
          .replace(/True/g, 'true')
          .replace(/False/g, 'false')
          .replace(/None/g, 'null');
        let topics = topicsMatch[1]
          .replace(/'/g, '"')
          .replace(/True/g, 'true')
          .replace(/False/g, 'false')
          .replace(/None/g, 'null');
        let improvements = improvementMatch[1]
          .replace(/'/g, '"')
          .replace(/True/g, 'true')
          .replace(/False/g, 'false')
          .replace(/None/g, 'null');
        return fixJsonSyntax(`{"questions": ${questions}, "topics": ${topics}, "improvementAreas": ${improvements}}`);
      }
    }

    // Fallback: Extract the largest valid JSON object
    let i = cleaned.length;
    while (i > 0) {
      try {
        const substring = cleaned.substring(0, i);
        JSON.parse(substring);
        return substring;
      } catch {
        i--;
      }
    }

    console.error('Failed to extract valid JSON from response:', response);
    throw new Error('No valid JSON found in response');
  } catch (error) {
    console.error('Error cleaning JSON response:', error, 'Raw response:', response);
    throw error;
  }
}

function fixJsonSyntax(jsonStr: string): string {
  let fixed = jsonStr;

  // Count open/close braces and brackets
  let openBraces = 0;
  let openBrackets = 0;
  for (const char of fixed) {
    if (char === '{') openBraces++;
    if (char === '}') openBraces--;
    if (char === '[') openBrackets++;
    if (char === ']') openBrackets--;
  }

  // Add missing closing braces/brackets
  while (openBraces > 0) {
    fixed += '}';
    openBraces--;
  }
  while (openBrackets > 0) {
    fixed += ']';
    openBrackets--;
  }

  // Fix common JSON issues
  fixed = fixed
    // Fix missing quotes around property names
    .replace(/([{,]\s*)([a-zA-Z0-9_]+)(\s*:)/g, '$1"$2"$3')
    // Fix single quotes to double quotes
    .replace(/'/g, '"')
    // Fix Python boolean/null values
    .replace(/True/g, 'true')
    .replace(/False/g, 'false')
    .replace(/None/g, 'null')
    // Fix trailing commas
    .replace(/,\s*}/g, '}')
    .replace(/,\s*\]/g, ']')
    // Fix missing commas between array elements
    .replace(/"\s*"([^"]*)"/g, '", "$1"')
    // Fix missing commas between objects
    .replace(/}\s*{/g, '}, {')
    // Fix unclosed quotes in arrays
    .replace(/\[\s*"([^"]*)",\s*"([^"]*)",\s*"([^"]*)",\s*"([^"]*)(?!\s*")/g, '["$1", "$2", "$3", "$4"]')
    .replace(/\[\s*([^"][^,]*),\s*"([^"]*)",\s*"([^"]*)",\s*"([^"]*)"\s*\]/g, '["$1", "$2", "$3", "$4"]')
    .replace(/",\s*([^"][^,]*),\s*"/g, '", "$1", "');

  try {
    JSON.parse(fixed);
    return fixed;
  } catch (error) {
    console.error('Failed to fix JSON syntax:', error);
    // Try extracting the largest valid JSON substring
    let i = fixed.length;
    while (i > 0) {
      try {
        const substring = fixed.substring(0, i);
        JSON.parse(substring);
        return substring;
      } catch {
        i--;
      }
    }
    throw new Error('Failed to fix JSON syntax errors');
  }
}

export async function analyzePDFContent(content: string) {
  try {
    const prompt = `
      Analyze this educational content and create:
      1. A set of 5 multiple choice questions with explanations
      2. Key topics covered
      
      Return ONLY a JSON object with this exact structure (no markdown, no explanations):
      {
        "questions": [
          {
            "text": "question text",
            "options": ["option1", "option2", "option3", "option4"],
            "correctAnswer": 0,
            "explanation": "detailed explanation"
          }
        ],
        "topics": ["topic1", "topic2"],
        "improvementAreas": [
          {
            "topic": "topic name",
            "description": "improvement details"
          }
        ]
      }
    `;

    const response = await axios.post(`${API_URL}/process_pdf`, {
      question: prompt,
      content: content,
      subject: "uploaded"
    });

    if (!response.data || !response.data.answer) {
      throw new Error('Invalid response format from server');
    }

    const cleanedResponse = cleanJsonResponse(response.data.answer);

    try {
      const parsedResponse = JSON.parse(cleanedResponse);

      if (!parsedResponse.questions || !Array.isArray(parsedResponse.questions)) {
        throw new Error('Invalid questions format in response');
      }

      return parsedResponse;
    } catch (parseError) {
      console.error('Failed to parse response:', cleanedResponse);
      throw new Error('Invalid response format from AI service');
    }
  } catch (error) {
    console.error('PDF analysis error:', error);
    if (axios.isAxiosError(error)) {
      throw new Error(`Server error: ${error.response?.data?.message || error.message}`);
    }
    throw new Error('Failed to analyze PDF');
  }
}

export async function generateQuestionsForSubject(subject: string, difficulty: string) {
  return withRetry(async () => {
    console.log('Generating questions for subject:', subject);
    console.log('difficulty level:', difficulty);

    const prompt = `
    IMPORTANT: You MUST respond with ONLY a valid JSON object. DO NOT return Python code.
    
    Generate ${subject} questions with difficulty level: ${difficulty}
    
    Return ONLY this JSON structure with proper JSON syntax:
    {
      "questions": [
        {
          "text": "question text",
          "options": ["option1", "option2", "option3", "option4"],
          "correctAnswer": 0,
          "explanation": "detailed explanation"
        }
      ],
      "topics": ["topic1", "topic2"],
      "improvementAreas": [
        {
          "topic": "topic name",
          "description": "improvement details"
        }
      ]
    }
    
    Requirements:
    1. Generate 5 multiple choice questions
    2. Each question must have exactly 4 options
    3. Provide detailed explanations
    4. Cover diverse topics within ${subject}
    5. Match the ${difficulty} difficulty level
    6. DO NOT RETURN PYTHON CODE OR FUNCTIONS
    7. ENSURE ALL QUOTES ARE PROPERLY CLOSED
    `;

    const response = await axios.post(`${API_URL}/api/tuned-model/generate`, {
      question: prompt,
      subject: subject,
      grade: userGradeLevel
    });

    if (!response.data || !response.data.answer) {
      throw new Error('Invalid response format from server');
    }

    const cleanedResponse = cleanJsonResponse(response.data.answer);
    console.log('Cleaned response:', cleanedResponse);

    const parsedResponse = JSON.parse(cleanedResponse);

    if (!parsedResponse.questions || !Array.isArray(parsedResponse.questions)) {
      throw new Error('Invalid questions format in response');
    }

    // Validate and fix each question
    parsedResponse.questions = parsedResponse.questions.map((question: any, index: number) => {
      if (!question.text) question.text = `Question ${index + 1}`;
      if (!Array.isArray(question.options) || question.options.length !== 4) {
        question.options = question.options || [];
        while (question.options.length < 4) {
          question.options.push(`Option ${question.options.length + 1}`);
        }
      }
      if (typeof question.correctAnswer !== 'number' || question.correctAnswer < 0 || question.correctAnswer > 3) {
        question.correctAnswer = 0;
      }
      if (!question.explanation) {
        question.explanation = `Explanation for question ${index + 1}`;
      }
      return question;
    });

    if (!Array.isArray(parsedResponse.topics) || parsedResponse.topics.length === 0) {
      parsedResponse.topics = [`${subject} Topics`];
    }
    if (!Array.isArray(parsedResponse.improvementAreas) || parsedResponse.improvementAreas.length === 0) {
      parsedResponse.improvementAreas = [{
        topic: `${subject} Study`,
        description: "Review the material and practice more questions."
      }];
    }

    return parsedResponse;
  });
}

export async function generatePersonalizedFeedback(answers: any[], topics: string[], subject: string) {
  return withRetry(async () => {
    const prompt = `
Based on the provided quiz answers and topics, analyze the user's performance to offer personalized learning feedback. Identify strengths and weaknesses. For each weakness, generate specific improvement actions and recommend relevant online resources such as websites and YouTube videos url for youtube like this https://www.youtube.com/results?search_query=topic_name and for the websites like this https://www.google.com/search?q=topic_name. If no weaknesses are found, add an encouraging narrative in the strengths section to motivate the user.

Return ONLY a JSON object with the following structure (no additional explanations or markdown):

{
  "strengths": ["strength1", "strength2", "motivationalMessage"],
  "weaknesses": ["weakness1", "weakness2"],
  "recommendations": [
    {
      "topic": "topic name",
      "action": "specific improvement action",
      "resources": ["resource1", "resource2"]
    }
  ]
}

Quiz data:
Answers: ${JSON.stringify(answers)}
Topics: ${JSON.stringify(topics)}
`;

    const response = await axios.post(`${API_URL}/api/tuned-model/generate`, {
      question: prompt,
      answers: answers,
      topics: topics,
      subject: subject,
      grade: userGradeLevel
    });

    if (!response.data || !response.data.answer) {
      throw new Error('Invalid response format from server');
    }

    const cleanedResponse = cleanJsonResponse(response.data.answer);

    try {
      const parsedResponse = JSON.parse(cleanedResponse);

      if (!parsedResponse.strengths || !parsedResponse.weaknesses || !parsedResponse.recommendations) {
        throw new Error('Invalid feedback format in response');
      }

      return parsedResponse;
    } catch (parseError) {
      console.error('Failed to parse feedback response:', cleanedResponse);
      throw new Error('Invalid feedback format from AI service');
    }
  });
}