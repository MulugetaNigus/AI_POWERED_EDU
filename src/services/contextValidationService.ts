import axios from 'axios';

// Define an interface for the validation result
interface ValidationResult {
  isValid: boolean;
  message?: string;
}

// Define types for the subject-grade combination
interface SubjectGradeContext {
  subject: string;
  grade: string | number;
}

/**
 * Validates if the user's question is relevant to the selected subject and grade
 * @param question The user's question text
 * @param context The current subject and grade context
 * @param options Configuration options for validation
 * @returns A validation result indicating if the question is valid for the context
 */
export async function validateQuestionContext(
  question: string, 
  context: SubjectGradeContext,
  options = { threshold: 0.3, strictMode: false }
): Promise<ValidationResult> {
  // Basic checks
  if (!question || !question.trim()) {
    return { isValid: false, message: "Please enter a question." };
  }
  
  if (!context.subject || !context.grade) {
    return { isValid: false, message: "Subject and grade level must be selected." };
  }
  
  const { subject, grade } = context;
  
  // Check if it's a greeting or introductory message
  if (isGreetingOrIntro(question)) {
    return { isValid: true };
  }
  
  // Get the subject topics and core concepts
  const subjectInfo = getSubjectTopics(subject);
  
  // Calculate semantic relevance score using multiple methods
  const relevanceScore = calculateRelevanceScore(question, subjectInfo);
  
  console.log(`Subject: ${subject}, Question: "${question}", Relevance Score: ${relevanceScore.toFixed(2)}`);
  
  // Use configurable threshold
  if (relevanceScore < options.threshold) {
    // If not in strict mode, allow borderline questions (within 0.1 of threshold)
    if (!options.strictMode && relevanceScore >= (options.threshold - 0.1)) {
      return { isValid: true };
    }
    
    // Custom message based on relevance score
    const message = relevanceScore < 0.1
      ? `Your question doesn't appear to be related to ${subject}. Please ask a question about ${subject} for grade ${grade}.`
      : `Your question may not be directly related to ${subject} for grade ${grade}. Could you rephrase it to be more specific to this subject?`;
      
    return { isValid: false, message };
  }
  
  return { isValid: true };
}

/**
 * Checks if the input is a greeting or introductory message
 * These should always pass validation regardless of subject
 */
function isGreetingOrIntro(text: string): boolean {
  const greetingPatterns = [
    /^(hi|hello|hey|greetings|good morning|good afternoon|good evening)/i,
    /^(how are you|nice to meet you)/i,
    /^(can you help|I need help)/i,
    /^(thank you|thanks)/i,
    /^(let's start|let's begin|I'm ready)/i,
    /^(what can you do|what can you help me with)/i
  ];
  
  return greetingPatterns.some(pattern => pattern.test(text.trim()));
}

/**
 * Calculate a relevance score between the question and subject
 * This uses multiple heuristics to determine relevance
 */
function calculateRelevanceScore(question: string, subjectInfo: SubjectInfo): number {
  const questionLower = question.toLowerCase();
  const { name, topics, concepts, related } = subjectInfo;
  
  // Initialize score components
  let directMatchScore = 0;
  let topicMatchScore = 0;
  let conceptMatchScore = 0;
  let relatedTermScore = 0;
  
  // 1. Direct subject name match (highest weight)
  if (questionLower.includes(name.toLowerCase())) {
    directMatchScore = 1.0;
  }
  
  // 2. Check for topic matches
  const topicMatches = topics.filter(topic => 
    questionLower.includes(topic.toLowerCase())
  );
  
  topicMatchScore = topicMatches.length > 0 ? 
    Math.min(topicMatches.length / (topics.length * 0.3), 1.0) : 0;
  
  // 3. Check for core concept matches
  const conceptMatches = concepts.filter(concept => 
    questionLower.includes(concept.toLowerCase())
  );
  
  conceptMatchScore = conceptMatches.length > 0 ? 
    Math.min(conceptMatches.length / (concepts.length * 0.3), 1.0) : 0;
  
  // 4. Check for related term matches
  const relatedMatches = related.filter(term => 
    questionLower.includes(term.toLowerCase())
  );
  
  relatedTermScore = relatedMatches.length > 0 ? 
    Math.min(relatedMatches.length / (related.length * 0.3), 1.0) : 0;
  
  // Combine scores with weights
  const weightedScore = (
    directMatchScore * 0.4 + 
    topicMatchScore * 0.3 + 
    conceptMatchScore * 0.2 + 
    relatedTermScore * 0.1
  );
  
  // Check for contextual relevance patterns
  const contextualBoost = getContextualRelevanceBoost(questionLower, subjectInfo.name);
  
  // Final score with contextual boost
  return Math.min(weightedScore + contextualBoost, 1.0);
}

/**
 * Boost score based on question patterns that indicate subject relevance
 * even without explicit keyword matches
 */
function getContextualRelevanceBoost(question: string, subject: string): number {
  // Common educational question patterns
  const educationalPatterns = [
    /how (do|can|does|would) .+ (work|function|operate)/i,  
    /what (is|are) .+ (mean|definition|concept)/i,
    /why (is|are|does|do) .+/i,
    /explain .+/i,
    /describe .+/i,
    /difference between .+/i,
    /compare .+ and .+/i,
    /solve .+/i,
    /calculate .+/i,
    /example of .+/i
  ];
  
  // Check if question follows educational patterns
  const hasEducationalPattern = educationalPatterns.some(pattern => 
    pattern.test(question)
  );
  
  // Specific subject contextual patterns
  let subjectSpecificBoost = 0;
  
  // Math contextual patterns
  if (subject.toLowerCase() === 'math' || subject.toLowerCase() === 'mathematics') {
    const mathPatterns = [
      /solve .+ equation/i,
      /calculate .+/i,
      /what is .+ equal to/i,
      /formula for .+/i,
      /\d+\s*[\+\-\*\/\^]\s*\d+/,  // Contains math operations
      /how (do|to) (solve|calculate|find)/i
    ];
    
    subjectSpecificBoost = mathPatterns.some(pattern => pattern.test(question)) ? 0.4 : 0;
  }
  
  // English contextual patterns
  else if (subject.toLowerCase() === 'english') {
    const englishPatterns = [
      /meaning of .+/i,
      /synonym for .+/i,
      /antonym of .+/i,
      /how to (use|write|spell)/i,
      /correct (sentence|paragraph|usage)/i,
      /interpret .+/i
    ];
    
    subjectSpecificBoost = englishPatterns.some(pattern => pattern.test(question)) ? 0.4 : 0;
  }
  
  // Science contextual patterns
  else if (subject.toLowerCase() === 'science') {
    const sciencePatterns = [
      /why does .+ happen/i,
      /how does .+ work/i,
      /what causes .+/i,
      /explain the (process|phenomenon) of .+/i,
      /relationship between .+/i
    ];
    
    subjectSpecificBoost = sciencePatterns.some(pattern => pattern.test(question)) ? 0.4 : 0;
  }
  
  // Return contextual boost based on educational patterns
  return (hasEducationalPattern ? 0.15 : 0) + subjectSpecificBoost;
}

interface SubjectInfo {
  name: string;
  topics: string[];
  concepts: string[];
  related: string[];
}

/**
 * Gets comprehensive information about a subject including topics and core concepts
 * This provides more context for semantic matching
 */
function getSubjectTopics(subject: string): SubjectInfo {
  const subjectLower = subject.toLowerCase();
  
  // Define subject taxonomies with core topics, concepts and related terms
  const subjectMap: Record<string, SubjectInfo> = {
    'english': {
      name: 'English',
      topics: [
        'grammar', 'vocabulary', 'reading', 'writing', 'literature', 'comprehension', 
        'spelling', 'poetry', 'prose', 'fiction', 'non-fiction', 'language'
      ],
      concepts: [
        'noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction',
        'subject', 'predicate', 'clause', 'phrase', 'tense', 'punctuation', 'paragraph',
        'essay', 'author', 'character', 'plot', 'setting', 'theme', 'metaphor', 'simile'
      ],
      related: [
        'book', 'story', 'poem', 'letter', 'word', 'sentence', 'meaning', 'expression',
        'communication', 'speak', 'talk', 'read', 'write', 'listen', 'understand', 'interpret'
      ]
    },
    'math': {
      name: 'Mathematics',
      topics: [
        'arithmetic', 'algebra', 'geometry', 'calculus', 'statistics', 'probability',
        'trigonometry', 'measurement', 'number theory', 'set theory', 'logic'
      ],
      concepts: [
        'number', 'addition', 'subtraction', 'multiplication', 'division', 'fraction', 
        'decimal', 'percentage', 'equation', 'formula', 'function', 'variable', 'constant',
        'exponent', 'square root', 'factor', 'multiple', 'prime', 'coordinate', 'graph',
        'angle', 'triangle', 'circle', 'square', 'rectangle', 'polygon', 'perimeter', 'area', 'volume'
      ],
      related: [
        'calculate', 'solve', 'problem', 'solution', 'theorem', 'proof', 'count',
        'measure', 'quantify', 'analyze', 'compare', 'estimate', 'average', 'sum',
        'difference', 'product', 'quotient', 'ratio', 'proportion'
      ]
    },
    'science': {
      name: 'Science',
      topics: [
        'biology', 'chemistry', 'physics', 'astronomy', 'geology', 'ecology',
        'environment', 'genetics', 'evolution', 'anatomy', 'physiology', 'botany', 'zoology'
      ],
      concepts: [
        'experiment', 'observation', 'hypothesis', 'theory', 'research', 'data',
        'molecule', 'atom', 'element', 'compound', 'reaction', 'energy', 'force',
        'motion', 'gravity', 'electricity', 'magnetism', 'cell', 'organism', 'species',
        'ecosystem', 'climate', 'weather', 'earth', 'solar system', 'planet', 'star'
      ],
      related: [
        'natural', 'nature', 'scientific', 'lab', 'laboratory', 'microscope', 'telescope',
        'discover', 'investigate', 'analyze', 'study', 'research', 'examine', 'observe',
        'test', 'measure', 'life', 'living', 'matter', 'substance'
      ]
    },
    'history': {
      name: 'History',
      topics: [
        'ancient history', 'medieval history', 'modern history', 'world history',
        'national history', 'local history', 'political history', 'social history',
        'economic history', 'cultural history', 'military history', 'archaeological history'
      ],
      concepts: [
        'civilization', 'empire', 'kingdom', 'nation', 'state', 'government', 'democracy',
        'monarchy', 'republic', 'revolution', 'war', 'peace', 'treaty', 'conquest',
        'exploration', 'colonization', 'independence', 'reform', 'movement', 'era', 'period',
        'century', 'decade', 'millennium', 'prehistory', 'archaeology', 'artifact'
      ],
      related: [
        'past', 'ancient', 'historic', 'historical', 'timeline', 'chronology', 'date',
        'year', 'event', 'figure', 'leader', 'king', 'queen', 'president', 'prime minister',
        'emperor', 'dynasty', 'heritage', 'legacy', 'influence', 'impact', 'consequence'
      ]
    },
    'geography': {
      name: 'Geography',
      topics: [
        'physical geography', 'human geography', 'cartography', 'topography',
        'climatology', 'meteorology', 'oceanography', 'demography', 'urban geography',
        'economic geography', 'political geography', 'cultural geography'
      ],
      concepts: [
        'map', 'globe', 'location', 'direction', 'coordinate', 'latitude', 'longitude',
        'continent', 'country', 'region', 'city', 'town', 'village', 'landscape',
        'landform', 'mountain', 'valley', 'plain', 'plateau', 'desert', 'forest',
        'ocean', 'sea', 'lake', 'river', 'coast', 'island', 'peninsula', 'climate',
        'weather', 'temperature', 'precipitation', 'population', 'settlement', 'migration'
      ],
      related: [
        'world', 'earth', 'terrain', 'physical', 'natural', 'environment', 'ecosystem',
        'resource', 'renewable', 'non-renewable', 'sustainable', 'development', 'border',
        'boundary', 'territory', 'state', 'nation', 'international', 'global', 'local',
        'regional', 'spatial', 'place', 'space'
      ]
    }
  };
  
  // Try to find an exact match first
  for (const key in subjectMap) {
    if (key.toLowerCase() === subjectLower) {
      return subjectMap[key];
    }
  }
  
  // If no exact match, check for partial matches
  for (const key in subjectMap) {
    if (key.toLowerCase().includes(subjectLower) || subjectLower.includes(key.toLowerCase())) {
      return subjectMap[key];
    }
  }
  
  // If no match found, return a generic educational subject info
  return {
    name: subject,
    topics: ['education', 'learning', 'study', 'knowledge', 'subject'],
    concepts: ['concept', 'topic', 'idea', 'understanding', 'skill', 'ability'],
    related: ['learn', 'teach', 'study', 'practice', 'explain', 'understand', 'academic']
  };
}

/**
 * Middleware function to handle AI model requests with context validation
 * @param question The user's question
 * @param subject The selected subject
 * @param grade The selected grade level
 * @returns The AI response or an error message
 */
export async function processModelRequest(  question: string,  subject: string,  grade: string | number,  validationOptions = { threshold: 0.3, strictMode: false }) {  try {    // Validate the context first with configurable options    const validationResult = await validateQuestionContext(      question,       { subject, grade },       validationOptions    );        // If validation fails, return the error message immediately    if (!validationResult.isValid) {      return {        answer: validationResult.message,        isContextError: true      };    }
    
    // If validation passes, send the request to the AI model
    const response = await axios.post(
      "https://tuned-models.onrender.com/api/tuned-model/generate",
      {
        question,
        grade,
        subject
      }
    );
    
    // Return the AI model's response
    return response.data;
    
  } catch (error) {
    console.error("Error processing model request:", error);
    return {
      answer: "Sorry, there was an error processing your request. Please try again.",
      isContextError: true
    };
  }
} 