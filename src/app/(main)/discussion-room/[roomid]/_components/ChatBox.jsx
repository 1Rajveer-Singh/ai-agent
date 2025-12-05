import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { AIModelToGenerateFeedbackAndNotes } from '@/services/GlobalServices';
import { LoaderCircle, Sparkles, Bot, User } from 'lucide-react';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';

function ChatBox({ conversation = [], enableFeedbackNotes = false, coachingOption }) {
    const [loading, setLoading] = useState(false);
    const updateSummery = useMutation(api.DiscussionRoom.UpdateSummery);
    const { roomid } = useParams();
    const chatEndRef = useRef(null);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [conversation]);

    const GenerateFeedbackNotes = async () => {
        setLoading(true);
        try {
            const result = await AIModelToGenerateFeedbackAndNotes(coachingOption, conversation);
            await updateSummery({
                id: roomid,
                summery: result.content,
            });
            setLoading(false);
            toast.success('Feedback/Notes Saved!');
        } catch (e) {
            console.error('GenerateFeedbackNotes error', e);
            setLoading(false);
            toast.error('Internal server error, Try again');
        }
    };

    return (
        <div className="flex flex-col h-full">
            {/* Chat Messages */}
            <div className='h-[45vh] md:h-[50vh] bg-gray-50 border border-gray-100 rounded-xl flex flex-col p-4 overflow-y-auto custom-scrollbar'>
                {conversation.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center">
                        <div className="text-center text-gray-400">
                            <Bot className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p className="text-sm">Start speaking to begin the conversation</p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {conversation.map((item, index) => (
                            <div 
                                key={index} 
                                className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                {item.role === 'assistant' ? (
                                    <div className="flex gap-2 max-w-[85%]">
                                        <div className="shrink-0 w-7 h-7 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                                            <Bot className="w-4 h-4 text-white" />
                                        </div>
                                        <div className='py-2 px-3 bg-white shadow-sm border border-gray-100 rounded-2xl rounded-tl-sm text-gray-700 text-sm'>
                                            {item.content}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex gap-2 max-w-[85%] flex-row-reverse">
                                        <div className="shrink-0 w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center">
                                            <User className="w-4 h-4 text-gray-600" />
                                        </div>
                                        <div className='py-2 px-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl rounded-tr-sm text-white text-sm'>
                                            {item.content}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                        <div ref={chatEndRef} />
                    </div>
                )}
            </div>

            {/* Generate Button */}
            {enableFeedbackNotes && (
                <Button 
                    onClick={GenerateFeedbackNotes} 
                    disabled={loading} 
                    className='mt-4 w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white gap-2 rounded-xl py-3'
                >
                    {loading ? (
                        <LoaderCircle className='w-4 h-4 animate-spin' />
                    ) : (
                        <Sparkles className="w-4 h-4" />
                    )}
                    Generate Feedback & Notes
                </Button>
            )}
        </div>
    );
}

export default ChatBox;
