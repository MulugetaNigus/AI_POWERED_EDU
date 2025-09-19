export interface DBQuestion {
  _id: string;
  question: string;
  options: string[];
  correctAnswer: number; // This is an index for the options array
  subject: string;
  grade: string;
  difficulty: string;
  // _id is already here, no need for uploadedAt in this specific interface for transformation
}

export interface ExamQuestionFromDB { // Renamed to avoid conflict if ExamQuestion is used elsewhere with a different structure
  _id: string;
  grade: string;
  subject: string;
  year: number;
  questions: DBQuestion[];
  uploadedAt: string;
  __v?: number; // Optional, as it's a Mongoose version key
}

export interface ExamDetails {
  subject: string;
  period: string; // This corresponds to 'year' in your DB
  grade: string;
}

export interface TransformedQuestion {
    question: string;
    alternatives: string[];
    answer: string; // The actual answer string, not an index
    answerDetail: string;
}

// This can be removed if not used, or kept if q.json is still used for some other purpose
export default interface QuestionsType {
    DummyQuestions: {
        question: string;
        alternatives: string[];
        answer: string;
        answerDetail: string;
    }
}