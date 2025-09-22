from flask import jsonify

def getApiInfo():
    """API information and available endpoints"""
    return jsonify({
        "message": "ExtreamX Assistant API - Ethiopian Curriculum Enhanced",
        "version": "2.1",
        "base_url": "https://extreamx.up.railway.app",
        "features": [
            "Ethiopian curriculum alignment",
            "Curriculum-aware responses",
            "Pedagogical enhancement",
            "Response validation",
            "Cultural context integration",
            "Subject-question mismatch detection",
            "Intelligent subject validation"
        ],
        "endpoints": {
            "api_info": {
                "url": "/",
                "full_url": "https://extreamx.up.railway.app/",
                "method": "GET",
                "description": "Get API documentation and features",
                "parameters": [],
                "request_body": "None",
                "response_example": {
                    "message": "ExtreamX Assistant API - Ethiopian Curriculum Enhanced",
                    "version": "2.1",
                    "endpoints": {...}
                }
            },
            "chat": {
                "url": "/chat",
                "full_url": "https://extreamx.up.railway.app/chat",
                "method": "POST",
                "description": "General educational chat with subject validation and curriculum enhancement",
                "content_type": "application/json",
                "parameters": ["question", "subject", "grade"],
                "features": ["Subject mismatch detection", "Curriculum alignment", "Ethiopian context"],
                "request_body": {
                    "question": "What is photosynthesis?",
                    "subject": "Biology",
                    "grade": 10
                },
                "request_body_schema": {
                    "type": "object",
                    "required": ["question"],
                    "properties": {
                        "question": {
                            "type": "string",
                            "description": "The student's question",
                            "example": "What is photosynthesis?"
                        },
                        "subject": {
                            "type": "string",
                            "description": "Subject area (Biology, Chemistry, Physics, Mathematics, etc.)",
                            "example": "Biology"
                        },
                        "grade": {
                            "type": "integer",
                            "description": "Grade level (9-12)",
                            "example": 10,
                            "default": 9
                        }
                    }
                },
                "response_example": {
                    "answer": "Photosynthesis is the process by which plants convert light energy into chemical energy...",
                    "subject": "Biology",
                    "grade": 10,
                    "curriculum_aligned": True
                }
            },
            "analyze_pdf": {
                "url": "/analyze-pdf",
                "full_url": "https://extreamx.up.railway.app/analyze-pdf",
                "method": "POST",
                "description": "Analyze PDF content and generate curriculum-aligned questions",
                "content_type": "application/json",
                "parameters": ["content", "subject", "grade"],
                "features": ["PDF analysis", "Question generation", "Curriculum alignment"],
                "request_body": {
                    "content": "Photosynthesis is the process by which green plants and some other organisms use sunlight to synthesize foods with the help of chlorophyll...",
                    "subject": "Biology",
                    "grade": 10
                },
                "request_body_schema": {
                    "type": "object",
                    "required": ["content"],
                    "properties": {
                        "content": {
                            "type": "string",
                            "description": "Text content extracted from PDF",
                            "example": "Photosynthesis is the process..."
                        },
                        "subject": {
                            "type": "string",
                            "description": "Subject area for analysis",
                            "example": "Biology"
                        },
                        "grade": {
                            "type": "integer",
                            "description": "Grade level for question generation",
                            "example": 10
                        }
                    }
                },
                "response_example": {
                    "questions": [
                        {
                            "text": "What is the primary pigment involved in photosynthesis?",
                            "options": ["Chlorophyll", "Carotene", "Xanthophyll", "Anthocyanin"],
                            "correctAnswer": 0,
                            "explanation": "Chlorophyll is the main pigment that captures light energy..."
                        }
                    ],
                    "topics": ["Photosynthesis", "Plant Biology"],
                    "improvementAreas": [
                        {
                            "topic": "Light-dependent reactions",
                            "description": "Focus on the stages of photosynthesis"
                        }
                    ]
                }
            },
            "generate_questions": {
                "url": "/generate-questions",
                "full_url": "https://extreamx.up.railway.app/generate-questions",
                "method": "POST",
                "description": "Generate multiple choice questions for Ethiopian curriculum",
                "content_type": "application/json",
                "parameters": ["subject", "grade", "numQuestions", "difficulty"],
                "features": ["Curriculum-based questions", "Multiple difficulties", "Detailed explanations"],
                "request_body": {
                    "subject": "Mathematics",
                    "grade": 11,
                    "numQuestions": 5,
                    "difficulty": "medium"
                },
                "request_body_schema": {
                    "type": "object",
                    "required": ["subject"],
                    "properties": {
                        "subject": {
                            "type": "string",
                            "description": "Subject for question generation",
                            "example": "Mathematics"
                        },
                        "grade": {
                            "type": "integer",
                            "description": "Grade level (9-12)",
                            "example": 11,
                            "default": 12
                        },
                        "numQuestions": {
                            "type": "integer",
                            "description": "Number of questions to generate (1-10)",
                            "example": 5,
                            "default": 5,
                            "minimum": 1,
                            "maximum": 10
                        },
                        "difficulty": {
                            "type": "string",
                            "description": "Difficulty level",
                            "enum": ["easy", "medium", "hard"],
                            "example": "medium",
                            "default": "medium"
                        }
                    }
                },
                "response_example": {
                    "questions": [
                        {
                            "text": "Solve for x: 2x + 5 = 17",
                            "options": ["6", "11", "12", "7"],
                            "correctAnswer": 0,
                            "explanation": "Subtract 5 from both sides: 2x = 12, then divide by 2: x = 6"
                        }
                    ],
                    "topics": ["Linear Equations", "Algebra"],
                    "improvementAreas": [
                        {
                            "topic": "Solving equations",
                            "description": "Practice isolating variables"
                        }
                    ]
                }
            },
            "generate_feedback": {
                "url": "/generate-feedback",
                "full_url": "https://extreamx.up.railway.app/generate-feedback",
                "method": "POST",
                "description": "Generate personalized feedback from quiz answers",
                "content_type": "application/json",
                "parameters": ["answers", "topics", "subject"],
                "features": ["Performance analysis", "Resource recommendations", "Usage logging"],
                "request_body": {
                    "answers": [
                        {"question": "What is 2+2?", "userAnswer": 0, "correctAnswer": 0},
                        {"question": "What is 5-3?", "userAnswer": 1, "correctAnswer": 1}
                    ],
                    "topics": ["Basic Arithmetic", "Addition", "Subtraction"],
                    "subject": "Mathematics"
                },
                "request_body_schema": {
                    "type": "object",
                    "required": ["answers"],
                    "properties": {
                        "answers": {
                            "type": "array",
                            "description": "Array of quiz answers",
                            "items": {
                                "type": "object",
                                "properties": {
                                    "question": {"type": "string"},
                                    "userAnswer": {"type": "integer"},
                                    "correctAnswer": {"type": "integer"}
                                }
                            }
                        },
                        "topics": {
                            "type": "array",
                            "description": "Topics covered in the quiz",
                            "items": {"type": "string"},
                            "example": ["Basic Arithmetic", "Addition"]
                        },
                        "subject": {
                            "type": "string",
                            "description": "Subject area",
                            "example": "Mathematics"
                        }
                    }
                },
                "response_example": {
                    "strengths": [
                        "Good understanding of basic arithmetic operations",
                        "Consistent performance across questions"
                    ],
                    "weaknesses": [
                        "Need more practice with word problems"
                    ],
                    "recommendations": [
                        {
                            "topic": "Word Problems",
                            "action": "Practice solving word problems daily",
                            "resources": [
                                "https://www.youtube.com/results?search_query=math+word+problems",
                                "https://www.khanacademy.org/math/word-problems"
                            ]
                        }
                    ]
                }
            },
            "health": {
                "url": "/health",
                "full_url": "https://extreamx.up.railway.app/health",
                "method": "GET",
                "description": "Health check endpoint",
                "parameters": [],
                "request_body": "None",
                "response_example": {
                    "status": "healthy",
                    "service": "flask-gemini-api"
                }
            }
        },
        "authentication": {
            "type": "API Key",
            "location": "Environment Variable",
            "note": "GOOGLE_API_KEY configured server-side"
        },
        "validation_features": {
            "subject_mismatch_detection": "Automatically detects when question content doesn't match selected subject",
            "confidence_levels": ["high", "medium", "low"],
            "fallback_behavior": "Continues with conversation but provides helpful guidance"
        },
        "examples": {
            "curl_chat": "curl -X POST https://extreamx.up.railway.app/chat -H 'Content-Type: application/json' -d '{\"question\": \"What is photosynthesis?\", \"subject\": \"Biology\", \"grade\": 10}'",
            "curl_questions": "curl -X POST https://extreamx.up.railway.app/generate-questions -H 'Content-Type: application/json' -d '{\"subject\": \"Mathematics\", \"grade\": 11, \"numQuestions\": 5, \"difficulty\": \"medium\"}'",
            "curl_health": "curl https://extreamx.up.railway.app/health"
        }
    })