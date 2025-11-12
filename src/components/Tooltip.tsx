import { ReactNode, useState } from 'react';

interface TooltipProps {
  content: string;
  children: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export function Tooltip({ content, children, position = 'bottom' }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);

  const positionClasses = {
    top: 'bottom-full left-1/2 transform -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 transform -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 transform -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 transform -translate-y-1/2 ml-2',
  };

  const arrowClasses = {
    top: 'absolute top-full left-1/2 transform -translate-x-1/2 -mt-1',
    bottom: 'absolute bottom-full left-1/2 transform -translate-x-1/2 -mb-1',
    left: 'absolute left-full top-1/2 transform -translate-y-1/2 -ml-1',
    right: 'absolute right-full top-1/2 transform -translate-y-1/2 -mr-1',
  };

  const arrowBorderClasses = {
    top: 'border-4 border-transparent border-t-gray-900 dark:border-t-gray-700',
    bottom: 'border-4 border-transparent border-b-gray-900 dark:border-b-gray-700',
    left: 'border-4 border-transparent border-l-gray-900 dark:border-l-gray-700',
    right: 'border-4 border-transparent border-r-gray-900 dark:border-r-gray-700',
  };

  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        onFocus={() => setIsVisible(true)}
        onBlur={() => setIsVisible(false)}
      >
        {children}
      </div>
      {isVisible && (
        <div
          className={`absolute z-50 px-3 py-2 text-sm font-medium text-white bg-gray-900 dark:bg-gray-700 rounded-lg shadow-lg whitespace-nowrap animate-fade-in ${positionClasses[position]}`}
          role="tooltip"
        >
          {content}
          <div className={arrowClasses[position]}>
            <div className={arrowBorderClasses[position]}></div>
          </div>
        </div>
      )}
    </div>
  );
}
