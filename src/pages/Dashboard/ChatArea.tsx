// src/pages/Dashboard/ChatArea.tsx
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Volume2,
  Copy,
  RefreshCw,
  ImageIcon,
  Plus,
  Send,
  MoreVertical,
  Square,
} from 'lucide-react';
import { Message, ResponseMetadata } from './types';
import MarkdownDisplay from '../../components/MarkdownDisplay';
import ImageUpload from '../../components/ImageUpload';

interface ChatAreaProps {
  messages: Message[];
  input: string;
  selectedCourse: { grade: string; course: string } | null;
  isLoading: boolean;
  showImageUpload: boolean;
  isImageLoading: boolean;
  responseTime: number | null;
  responseMetadata: ResponseMetadata | null;
  onInputChange: (value: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onSendMessage: () => void;
  onSpeak: (text: string) => void;
  onStopSpeak: () => void;
  onCopyText: (text: string) => void;
  onRegenerateResponse: () => void;
  onToggleImageUpload: () => void;
  onImageAnalysis: (analysis: string) => void;
  onNewChat: () => void;
  onStopRequest: () => void;
  isMobile?: boolean;
}

export default function ChatArea({
  messages,
  input,
  selectedCourse,
  isLoading,
  showImageUpload,
  isImageLoading,
  responseTime,
  responseMetadata,
  onInputChange,
  onKeyDown,
  onSendMessage,
  onSpeak,
  onStopSpeak,
  onCopyText,
  onRegenerateResponse,
  onToggleImageUpload,
  onImageAnalysis,
  onNewChat,
  onStopRequest,
  isMobile = false,
}: ChatAreaProps) {
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close options menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowOptionsMenu(false);
      }
    };

    if (showOptionsMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showOptionsMenu]);

  return (
    <div className="flex-1 flex flex-col bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm transition-all duration-300">
      {/* Selected Course Header */}
      {selectedCourse && (
        <div className="px-6 py-4 border-b border-gray-200/50 dark:border-gray-700/50 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            {selectedCourse.course}
          </h2>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((message, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`flex ${message.isAI ? "justify-start" : "justify-end"}`}
          >
            <div className={`max-w-[85%] sm:max-w-[80%] md:max-w-[70%]`}>
              <div
                className={`p-3 rounded-xl shadow-sm ${message.isAI
                  ? "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                  : "bg-gradient-to-r from-blue-600 to-blue-700 text-white"
                  }`}
              >
                <MarkdownDisplay markdownText={message.text} />
              </div>

              {message.isAI && (
                <div className="flex flex-col space-y-2">
                  <div className="flex items-center space-x-2 mt-2">
                    <button
                      onClick={() => onSpeak(message.text.replace(/[#*]{1,3}/g, ""))}
                      onDoubleClick={onStopSpeak}
                      className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
                      title="Listen or double click to stop"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                    </button>
                    <button
                      onClick={() => onCopyText(message.text)}
                      className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
                      title="Copy"
                    >
                      <Copy className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                    </button>
                    <button
                      onClick={onRegenerateResponse}
                      className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
                      title="Regenerate"
                    >
                      <RefreshCw className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                    </button>
                  </div>

                  {/* Response Time and Metadata */}
                  {index === messages.length - 1 && responseTime !== null && (
                    <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2">
                      <span title={`Request sent: ${responseMetadata?.requestTime}\nResponse received: ${responseMetadata?.responseTime}`}>Response time: {responseMetadata?.duration.toFixed(2)}s</span>
                      <span>| Grade: {responseMetadata?.grade}</span>
                      <span>| Subject: {responseMetadata?.subject}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {isLoading && (
          <div className="max-w-[60%]">
            <div className="animate-pulse space-y-3">
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-4/6"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Image Upload Modal */}
      {showImageUpload && (
        <div className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-all duration-200">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md p-6 shadow-xl border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Upload an Image
              </h3>
              <button
                onClick={onToggleImageUpload}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              >
                <span className="sr-only">Close</span>
                ×
              </button>
            </div>
            <ImageUpload
              onAnalysisComplete={onImageAnalysis}
              isLoading={isImageLoading}
              setIsLoading={() => {}} // This might need to be passed as a prop
            />
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="relative">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSendMessage();
          }}
          className={`border-t border-gray-200/50 dark:border-gray-700/50 ${isMobile ? 'p-2' : 'p-4'} bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm`}
        >
          <div className="relative flex flex-col w-full max-w-full sm:max-w-2xl md:max-w-3xl lg:max-w-4xl mx-auto">
            <div className="relative flex items-center w-full overflow-hidden bg-gray-50 dark:bg-gray-800 rounded-2xl shadow-lg transition-all duration-300 focus-within:ring-2 focus-within:ring-blue-200/50 dark:focus-within:ring-blue-500/20">
              {/* Input with auto-resize based on content */}
              <textarea
                value={input}
                onChange={(e) => onInputChange(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={
                  selectedCourse
                    ? "Ask anything about this course..."
                    : "Select a course to start chatting..."
                }
                disabled={!selectedCourse || isLoading}
                rows={1}
                className={`flex-1 ${isMobile ? 'px-3 py-4' : 'px-4 py-6'} text-sm bg-transparent text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50 disabled:cursor-not-allowed resize-none min-h-[56px] max-h-[200px] overflow-y-auto`}
              />

              {/* Action buttons container */}
              <div className="flex items-center pr-2 space-x-1 relative">
                {/* Mobile: Options Menu Button */}
                {isMobile ? (
                  <button
                    type="button"
                    onClick={() => {
                      console.log('Options button clicked, current state:', showOptionsMenu);
                      setShowOptionsMenu(!showOptionsMenu);
                    }}
                    className="relative p-2 rounded-full text-gray-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-gray-800 dark:hover:text-blue-400 transition-colors"
                    title="More options"
                  >
                    <MoreVertical className="w-5 h-5" />
                  </button>
                ) : (
                  /* Desktop: Separate buttons */
                  <>
                    <button
                      type="button"
                      onClick={onToggleImageUpload}
                      className="relative p-2 rounded-full text-gray-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-gray-800 dark:hover:text-blue-400 transition-colors"
                      title="Upload Image"
                    >
                      <ImageIcon className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={onNewChat}
                      className="p-2.5 text-gray-500 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      title="Start new chat"
                      disabled={!selectedCourse}
                    >
                      <Plus className="h-5 w-5" />
                    </button>
                  </>
                )}

                {/* Send button */}
                <button
                  type={isLoading ? "button" : "submit"}
                  disabled={!isLoading && (!selectedCourse || !input.trim())}
                  onClick={isLoading ? onStopRequest : undefined}
                  className={`p-2.5 rounded-full transition-all duration-200 flex items-center justify-center ${(!isLoading && (!selectedCourse || !input.trim()))
                    ? "text-gray-400 dark:text-gray-600 cursor-not-allowed"
                    : "text-white bg-blue-600 hover:bg-blue-700 shadow-md cursor-pointer"
                    }`}
                  title={isLoading ? "Stop request" : "Send message"}
                >
                  {isLoading ? (
                    <Square className="h-5 w-5" />
                  ) : (
                    <Send className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Helpful prompt below input */}
            <div className="mt-2 text-xs text-center text-gray-500 dark:text-gray-400">
              Press Enter to send, Shift+Enter for a new line
            </div>
          </div>
        </form>

        {/* Mobile Options Menu - Positioned outside form to avoid clipping */}
        {isMobile && showOptionsMenu && (
          <div
            ref={menuRef}
            className="fixed bottom-20 right-4 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-2 min-w-[140px] z-[60]"
          >
            <button
              type="button"
              onClick={() => {
                onToggleImageUpload();
                setShowOptionsMenu(false);
              }}
              className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
            >
              <ImageIcon className="w-4 h-4" />
              <span>Upload Image</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onNewChat();
                setShowOptionsMenu(false);
              }}
              className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
              disabled={!selectedCourse}
            >
              <Plus className="w-4 h-4" />
              <span>New Chat</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
