import { Brain } from 'lucide-react';

interface ThinkingAnimationProps {
  className?: string;
}

export default function ThinkingAnimation({ className = '' }: ThinkingAnimationProps) {
  return (
    <>
      <style>{`
        @keyframes simple-pulse {
          0%, 100% {
            opacity: 0.7;
          }
          50% {
            opacity: 1;
          }
        }

        .simple-pulse {
          animation: simple-pulse 1.5s infinite;
        }
      `}</style>

      <div className={`flex items-center justify-start animate-in fade-in duration-200 ${className}`}>
        <div className="flex items-start max-w-[80%] gap-3">
          <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/50 border border-blue-200 dark:border-blue-600">
            <Brain className="w-4 h-4 text-blue-600 dark:text-blue-400 simple-pulse" />
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 shadow-sm">
            <span className="text-sm text-gray-600 dark:text-gray-300 font-medium">
              Thinking
            </span>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full simple-pulse" style={{ animationDelay: '0s' }} />
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full simple-pulse" style={{ animationDelay: '0.3s' }} />
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full simple-pulse" style={{ animationDelay: '0.6s' }} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}