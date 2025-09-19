import React, { useState, useEffect } from 'react';
import FormModal from './FormModal';
import DisplayQuestions from './DIsplayQuestions';
import ExamHeader from './ExamHeader';
import { motion } from 'framer-motion';
import { BookOpen, Clock, Award } from 'lucide-react';
import { ExamDetails, ExamQuestionFromDB, TransformedQuestion, DBQuestion } from './types';

const ExamApp: React.FC = () => {
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [examDetails, setExamDetails] = useState<ExamDetails | null>(null);
    const [questions, setQuestions] = useState<TransformedQuestion[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [allFetchedExams, setAllFetchedExams] = useState<ExamQuestionFromDB[]>([]);
    const [loadingAllExams, setLoadingAllExams] = useState(true);
    const [errorAllExams, setErrorAllExams] = useState<string | null>(null);

    useEffect(() => {
        const fetchAllExamsForModal = async () => {
            try {
                setLoadingAllExams(true);
                setErrorAllExams(null);
                const response = await fetch('https://extreamx-backend.onrender.com/api/v1/getAllExamQuestions');
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data: ExamQuestionFromDB[] = await response.json();
                setAllFetchedExams(data);
            } catch (err: any) {
                console.error('Failed to fetch all exams for modal:', err);
                setErrorAllExams(err.message || 'Failed to load available exams. Please try refreshing the page.');
                setAllFetchedExams([]);
            } finally {
                setLoadingAllExams(false);
            }
        };
        fetchAllExamsForModal();
    }, []);

    useEffect(() => {
        if (examDetails) {
            fetchQuestions();
        }
    }, [examDetails]);

    const fetchQuestions = async () => {
        if (!examDetails) return;
        try {
            setLoading(true);
            setError(null);
            const filteredExams = allFetchedExams.filter((exam: ExamQuestionFromDB) => 
                exam.subject === examDetails.subject && 
                exam.grade === examDetails.grade &&
                exam.year.toString() === examDetails.period
            );

            if (filteredExams.length === 0 || filteredExams[0].questions.length === 0) {
                setError('No questions found for the selected criteria');
                setQuestions([]);
                setLoading(false);
                return;
            }

            const transformedQuestions: TransformedQuestion[] = filteredExams[0].questions.map((q: DBQuestion) => ({
                question: q.question,
                alternatives: q.options,
                answer: q.options[q.correctAnswer],
                answerDetail: `The correct answer is: ${q.options[q.correctAnswer]}`
            }));

            setQuestions(transformedQuestions);
        } catch (err) {
            setError('Failed to fetch questions for the exam.');
            console.error(err);
            setQuestions([]);
        } finally {
            setLoading(false);
        }
    };

    const handleStartClick = () => {
        setIsFormModalOpen(true);
    };

    const handleFormSubmit = (details: ExamDetails) => {
        setExamDetails(details);
        setIsFormModalOpen(false);
        setError(null);
    };

    const handleFormClose = () => {
        setIsFormModalOpen(false);
    };

    if (loadingAllExams) {
        return <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
            <p className="ml-4 text-xl text-gray-700 dark:text-gray-300">Loading available exams...</p>
        </div>;
    }

    if (errorAllExams) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-lg w-full mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-10 text-center border border-gray-200 dark:border-gray-700"
              >
                <BookOpen className="w-14 h-14 text-red-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Error Loading Exams</h2>
                <p className="text-lg text-gray-600 dark:text-gray-300 mb-4">
                  {errorAllExams}
                </p>
                <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-lg shadow hover:from-blue-600 hover:to-purple-600 transition-colors"
                >
                    Try Again
                </button>
              </motion.div>
            </div>
        );
    }

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
             <p className="ml-4 text-xl text-gray-700 dark:text-gray-300">Loading your exam...</p>
        </div>;
    }

    if (error && examDetails) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-lg w-full mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-10 text-center border border-gray-200 dark:border-gray-700"
              >
                <BookOpen className="w-14 h-14 text-red-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Error Loading Exam</h2>
                <p className="text-lg text-gray-600 dark:text-gray-300 mb-4">
                  {error}
                </p>
                <div className="flex flex-col items-center gap-2">
                  <button
                    onClick={() => window.location.href = "/"}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-lg shadow hover:from-blue-600 hover:to-purple-600 transition-colors"
                  >
                    Return to Home Page
                  </button>
                  <span className="text-xs text-gray-400 mt-1">Need help? Contact support for more info.</span>
                </div>
              </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            {!examDetails ? (
                <div className="relative">
                    <ExamHeader />
                    <div className="container mx-auto px-4 pt-32 pb-20">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="max-w-3xl mx-auto text-center"
                        >
                            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                                Ready to Test Your Knowledge?
                            </h1>
                            <p className="text-xl text-gray-600 dark:text-gray-300 mb-12">
                                Challenge yourself with our comprehensive exam system
                            </p>

                            {/* Features */}
                            <div className="grid md:grid-cols-3 gap-8 mb-12">
                                <motion.div
                                    whileHover={{ y: -5 }}
                                    className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm"
                                >
                                    <BookOpen className="w-10 h-10 text-blue-500 mb-4 mx-auto" />
                                    <h3 className="text-lg font-semibold dark:text-white">Multiple Subjects</h3>
                                    <p className="text-gray-600 dark:text-gray-400">Choose from various subjects</p>
                                </motion.div>

                                <motion.div
                                    whileHover={{ y: -5 }}
                                    className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm"
                                >
                                    <Clock className="w-10 h-10 text-blue-500 mb-4 mx-auto" />
                                    <h3 className="text-lg font-semibold dark:text-white">Past Papers</h3>
                                    <p className="text-gray-600 dark:text-gray-400">Practice with previous exams</p>
                                </motion.div>

                                <motion.div
                                    whileHover={{ y: -5 }}
                                    className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm"
                                >
                                    <Award className="w-10 h-10 text-blue-500 mb-4 mx-auto" />
                                    <h3 className="text-lg font-semibold dark:text-white">Instant Feedback</h3>
                                    <p className="text-gray-600 dark:text-gray-400">Get immediate results</p>
                                </motion.div>
                            </div>

                            <motion.button
                                onClick={handleStartClick}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="px-8 py-4 text-lg font-semibold text-white rounded-xl
                                    bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 
                                    hover:from-blue-600 hover:via-indigo-600 hover:to-purple-600
                                    transition-all duration-200 shadow-lg hover:shadow-xl"
                            >
                                Start Exam
                            </motion.button>
                        </motion.div>
                    </div>
                </div>
            ) : (
                <>
                    {questions.length > 0 ? (
                        <DisplayQuestions questions={questions} />
                    ) : (
                        <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
                          <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="max-w-lg w-full mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-10 text-center border border-gray-200 dark:border-gray-700"
                          >
                            <BookOpen className="w-14 h-14 text-blue-500 mx-auto mb-4" />
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No Exam Found</h2>
                            <p className="text-lg text-gray-600 dark:text-gray-300 mb-4">
                              Sorry, we couldn't find any exam questions for your selected subject, grade, and year.<br />
                              Please try a different combination or check back later as we update our database regularly.
                            </p>
                            <div className="flex flex-col items-center gap-2">
                              <button
                                onClick={() => window.location.href = "/"}
                                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-lg shadow hover:from-blue-600 hover:to-purple-600 transition-colors"
                              >
                                Return to Home Page
                              </button>
                              <span className="text-xs text-gray-400 mt-1">Need help? Contact support for more info.</span>
                            </div>
                          </motion.div>
                        </div>
                    )}
                </>
            )}

            <FormModal
                isOpen={isFormModalOpen}
                onClose={handleFormClose}
                onSubmit={handleFormSubmit}
                availableExams={allFetchedExams}
            />
        </div>
    );
};

export default ExamApp;
