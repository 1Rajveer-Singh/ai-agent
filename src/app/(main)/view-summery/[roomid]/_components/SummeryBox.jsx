import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Loader2, FileX, Sparkles } from 'lucide-react';

function SummeryBox({ summery, hasConversation = false }) {
    if (summery === undefined) {
        return (
            <div className="flex items-center justify-center h-[40vh]">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 text-purple-600 animate-spin mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">Loading summary...</p>
                </div>
            </div>
        );
    }

    if (!summery || summery.trim() === '') {
        return (
            <div className="flex items-center justify-center h-[40vh]">
                <div className="text-center max-w-sm">
                    <div className="w-16 h-16 bg-gradient-to-r from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        {hasConversation ? (
                            <Sparkles className="w-8 h-8 text-purple-500" />
                        ) : (
                            <FileX className="w-8 h-8 text-gray-400" />
                        )}
                    </div>
                    <h3 className="font-medium text-gray-900 mb-2">
                        {hasConversation ? 'Summary not generated yet' : 'No summary available'}
                    </h3>
                    <p className="text-gray-500 text-sm">
                        {hasConversation 
                            ? 'Click the "Generate Summary" button above to create a detailed summary and feedback from your conversation.'
                            : 'Complete a session with conversation to generate a summary here.'
                        }
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className='h-[50vh] lg:h-[55vh] overflow-y-auto pr-4 custom-scrollbar'>
            <ReactMarkdown 
                className="prose prose-sm md:prose-base max-w-none 
                    prose-headings:text-gray-900 prose-headings:font-bold
                    prose-h1:text-2xl prose-h1:border-b prose-h1:border-purple-100 prose-h1:pb-3 prose-h1:mb-4
                    prose-h2:text-xl prose-h2:text-purple-900 prose-h2:mt-6
                    prose-h3:text-lg prose-h3:text-gray-800
                    prose-p:text-gray-600 prose-p:leading-relaxed
                    prose-strong:text-purple-700 prose-strong:font-semibold
                    prose-ul:my-4 prose-ul:space-y-2
                    prose-li:text-gray-600
                    prose-li:marker:text-purple-400
                    prose-code:bg-purple-50 prose-code:text-purple-700 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm
                    prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-pre:rounded-xl prose-pre:shadow-lg
                    prose-blockquote:border-l-purple-400 prose-blockquote:bg-purple-50/50 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg
                    prose-a:text-purple-600 prose-a:underline-offset-2 hover:prose-a:text-purple-800"
            >
                {summery}
            </ReactMarkdown>
        </div>
    );
}

export default SummeryBox;
