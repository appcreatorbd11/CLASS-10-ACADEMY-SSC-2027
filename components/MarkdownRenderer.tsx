import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

interface Props {
  content: string;
  className?: string;
}

const MarkdownRenderer: React.FC<Props> = ({ content, className }) => {
  return (
    <div className={`
      prose prose-sm max-w-none 
      prose-p:text-gray-800 prose-headings:text-gray-900 prose-strong:text-gray-900
      
      /* KaTeX Block Display Styling - Horizontal Scroll for Mobile */
      [&_.katex-display]:overflow-x-auto 
      [&_.katex-display]:overflow-y-hidden
      [&_.katex-display]:py-3
      [&_.katex-display]:my-4
      [&_.katex-display]:px-2
      [&_.katex-display]:w-full
      
      /* KaTeX Font Adjustments for readability */
      [&_.katex]:text-[1.15em] 
      [&_.katex]:leading-normal
      [&_.katex]:font-medium
      
      /* Specific fix for chemical formulas (ensure arrows have space) */
      [&_.katex_.mrel]:mx-2 
      
      /* Ensure fractional text is readable */
      [&_.katex_.mord.text]:text-[0.9em]
      
      ${className}
    `}>
      <ReactMarkdown
        remarkPlugins={[remarkMath]}
        rehypePlugins={[[rehypeKatex, { throwOnError: false, strict: false }]]}
        components={{
          ul: ({node, ...props}) => <ul className="list-disc pl-5 my-2 space-y-1" {...props} />,
          ol: ({node, ...props}) => <ol className="list-decimal pl-5 my-2 space-y-1" {...props} />,
          li: ({node, ...props}) => <li className="text-gray-700 leading-relaxed" {...props} />,
          h1: ({node, ...props}) => <h1 className="text-xl font-bold my-3 text-primary" {...props} />,
          h2: ({node, ...props}) => <h2 className="text-lg font-bold my-2 text-primary" {...props} />,
          h3: ({node, ...props}) => <h3 className="text-md font-semibold my-2 text-gray-800" {...props} />,
          p: ({node, ...props}) => <p className="my-2 leading-relaxed text-gray-800" {...props} />,
          strong: ({node, ...props}) => <strong className="font-bold text-gray-900" {...props} />,
          code: ({node, ...props}) => <code className="bg-gray-100 rounded px-1 py-0.5 text-sm font-mono text-pink-600 break-words" {...props} />,
          blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-gray-200 pl-4 italic text-gray-600 my-4" {...props} />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;