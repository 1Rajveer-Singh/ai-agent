"use client"
import React, { useEffect, useRef, useState, useContext } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { CoachingExpert } from '@/services/Options';
import Image from 'next/image';
import { getToken, AIModel, ConvertTextToSpeech, stopSpeaking } from '@/services/GlobalServices';
import { Button } from '@/components/ui/button';
import { Loader2Icon, Mic, MicOff, Volume2 } from 'lucide-react';
import { RealtimeTranscriber } from 'assemblyai';
import RecordRTC from 'recordrtc';
import { toast } from 'sonner';
import { useParams } from 'next/navigation';
import { UserContext } from '@/app/AuthProvider';
import { api } from '@/convex/_generated/api';
import ChatBox from './_components/ChatBox';
import Webcam from 'react-webcam';


function DiscussRoom(){
    const { roomid }  = useParams();
    const { userData, setUserData} = useContext(UserContext);
    const DiscussionRoomData = useQuery(api.DiscussionRoom.GetDiscussionRoomData, { id: roomid });
    const [expert,setExpert] = useState();
    const [enableMic, setEnableMic] = useState(false);
    const recorder = useRef(null);
    const realtimeTranscriber = useRef(null);
    const [transcribe, setTranscribe] = useState('');
    const [enableFeedbackNotes, setEnableFeedbackNotes] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const [conversation, setConversation] = useState([]);
    const UpdateConversation = useMutation(api.DiscussionRoom.UpdateConversation);
    const updateUserToken = useMutation(api.users.UpdateUserToken);

    const [loading, setLoading] = useState(false);
    const silenceTimeoutRef = useRef(null);
    const textsRef = useRef({});
    
    useEffect(() =>{
        if(DiscussionRoomData){
            const Expert = CoachingExpert.find(item => item.name === DiscussionRoomData.expertName);
            setExpert(Expert);
            
            // Load existing conversation from database if any
            if (DiscussionRoomData.conversation && Array.isArray(DiscussionRoomData.conversation) && DiscussionRoomData.conversation.length > 0) {
                setConversation(DiscussionRoomData.conversation);
            }
        }
    }, [DiscussionRoomData]);
    
    // Auto-save conversation to database whenever it changes
    const saveConversationToDb = async (conversationData) => {
        if (conversationData.length > 0 && DiscussionRoomData?._id) {
            try {
                await UpdateConversation({
                    id: DiscussionRoomData._id,
                    conversation: conversationData
                });
                console.log('Conversation saved to database');
            } catch (error) {
                console.error('Failed to save conversation:', error);
            }
        }
    };

    useEffect(() => {
        let isMounted = true;
        let timeoutId;
        
        async function fetchData() {
            if (!isMounted) return;
            if (conversation.length > 0 && conversation[conversation.length - 1].role === 'user' && !isProcessing) {
                setIsProcessing(true);
                
                try {
                    const lastMessages = conversation.slice(-8);
                    const aiResp = await AIModel(
                        DiscussionRoomData?.topic,
                        DiscussionRoomData?.coachingOption,
                        lastMessages
                    );

                    if (!isMounted) return;

                    // Add AI response to conversation and save
                    const newConversation = [...conversation, aiResp];
                    setConversation(newConversation);
                    
                    // Save to database immediately after AI response
                    await saveConversationToDb(newConversation);

                    // Speak the response
                    await ConvertTextToSpeech(
                        aiResp.content,
                        () => isMounted && setIsSpeaking(true),
                        () => isMounted && setIsSpeaking(false)
                    );
                } catch (error) {
                    console.error('Error in AI response:', error);
                    if (isMounted) {
                        toast.error('Failed to get AI response');
                    }
                } finally {
                    if (isMounted) {
                        setIsProcessing(false);
                    }
                }
            }
        }

        timeoutId = setTimeout(() => {
            fetchData();
        }, 500);

        return () => {
            isMounted = false;
            clearTimeout(timeoutId);
        };
    }, [conversation, DiscussionRoomData?.topic, DiscussionRoomData?.coachingOption, DiscussionRoomData?._id, isProcessing]);
    
    const connectToServer = async () => {
        setLoading(true);
        
        try {
            // Get token with retry logic built-in
            const token = await getToken();
            
            if (!token || typeof token !== 'string') {
                throw new Error('Failed to get valid authentication token');
            }
            
            console.log('Token received, length:', token.length);

            // Use RealtimeTranscriber directly with token for browser compatibility
            realtimeTranscriber.current = new RealtimeTranscriber({
                token: token,
                sampleRate: 16000
            });

            realtimeTranscriber.current.on('transcript', async (transcript) => {
                let msg = '';
                
                if (transcript.message_type === 'FinalTranscript' && transcript.text?.trim()) {
                    const userMessage = {
                        role: 'user',
                        content: transcript.text
                    };
                    
                    // Update local state
                    setConversation(prev => {
                        const updated = [...prev, userMessage];
                        // Also save user message immediately to DB
                        if (DiscussionRoomData?._id) {
                            UpdateConversation({
                                id: DiscussionRoomData._id,
                                conversation: updated
                            }).catch(err => console.error('Save user message error:', err));
                        }
                        return updated;
                    });
                    
                    await updateUserTokenMethod(transcript.text);
                    setTranscribe('');
                    textsRef.current = {}; // Clear partial transcripts
                } else {
                    textsRef.current[transcript.audio_start] = transcript?.text;
                    const keys = Object.keys(textsRef.current);
                    keys.sort((a, b) => a - b);

                    for (const key of keys) {
                        if (textsRef.current[key]) {
                            msg += `${textsRef.current[key]} `;
                        }
                    }
                    setTranscribe(msg.trim());
                }
            });

            realtimeTranscriber.current.on('error', (error) => {
                console.error('Transcriber error:', error);
                toast.error('Transcription error: ' + (error.message || 'Unknown error'));
                
                // Attempt reconnection on error
                if (enableMic) {
                    toast.info('Attempting to reconnect...');
                    setTimeout(() => {
                        disconnect({ preventDefault: () => {} });
                    }, 2000);
                }
            });

            realtimeTranscriber.current.on('close', (code, reason) => {
                console.log('Transcriber closed:', code, reason);
                if (enableMic && code !== 1000) {
                    toast.warning('Connection closed unexpectedly');
                }
            });

            await realtimeTranscriber.current.connect();
            setLoading(false);
            setEnableMic(true);
            toast.success('Connected! Start speaking...');
            
            if (typeof window !== "undefined" && typeof navigator !== "undefined") {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                
                recorder.current = new RecordRTC(stream, {
                    type: 'audio',
                    mimeType: 'audio/webm;codecs=pcm',
                    recorderType: RecordRTC.StereoAudioRecorder,
                    timeSlice: 250,
                    desiredSampRate: 16000,
                    numberOfAudioChannels: 1,
                    bufferSize: 4096,
                    audioBitsPerSecond: 128000,
                    ondataavailable: async (blob) => {
                        if (!realtimeTranscriber.current) return;
                        
                        clearTimeout(silenceTimeoutRef.current);
                        try {
                            const buffer = await blob.arrayBuffer();
                            realtimeTranscriber.current.sendAudio(buffer);
                        } catch (err) {
                            console.error('Error sending audio:', err);
                        }

                        silenceTimeoutRef.current = setTimeout(() => {
                            console.log("User paused speaking");
                        }, 2000);
                    },
                });
                recorder.current.startRecording();
            }
        } catch (error) {
            console.error('Connection error:', error);
            
            let errorMsg = 'Failed to connect';
            if (error.message?.includes('token')) {
                errorMsg = 'Authentication failed. Please refresh the page.';
            } else if (error.message?.includes('microphone') || error.message?.includes('getUserMedia')) {
                errorMsg = 'Microphone access denied. Please allow microphone access.';
            } else if (error.message?.includes('WebSocket') || error.message?.includes('subprotocol')) {
                errorMsg = 'Connection protocol error. Please try again.';
            } else if (error.message) {
                errorMsg = error.message;
            }
            
            toast.error(errorMsg);
            setLoading(false);
        }
    };

    const disconnect = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        stopSpeaking();
        setIsSpeaking(false);
        
        try {
            if (realtimeTranscriber.current) {
                await realtimeTranscriber.current.close();
                realtimeTranscriber.current = null;
            }
            if (recorder.current) {
                recorder.current.stopRecording();
                recorder.current = null;
            }
            
            clearTimeout(silenceTimeoutRef.current);
            textsRef.current = {};
            setTranscribe('');
            setEnableMic(false);
            
            toast.success('Session ended');

            if (conversation.length > 0 && DiscussionRoomData?._id) {
                await UpdateConversation({
                    id: DiscussionRoomData._id,
                    conversation: conversation
                });
            }
            
            setEnableFeedbackNotes(true);
        } catch (error) {
            console.error('Disconnect error:', error);
            toast.error('Error ending session');
        } finally {
            setLoading(false);
        }
    };

    const updateUserTokenMethod = async (text) => {
        if (!userData?._id) return;
        
        const tokenCount = text?.trim() ? text.trim().split(/\s+/).length : 0;

        try {
            await updateUserToken({
                id: userData._id,
                credits: Number(userData.credits) - Number(tokenCount)
            });

            setUserData(prev => ({
                ...prev,
                credits: Number(prev.credits) - Number(tokenCount)
            }));
        } catch (error) {
            console.error('Token update error:', error);
        }
    };
    
    return (
        <div className="p-4 md:p-6">
            {/* Header */}
            <div className="mb-6">
                <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium mb-2">
                    {DiscussionRoomData?.coachingOption}
                </div>
                <h1 className="text-2xl font-bold text-gray-900">
                    {DiscussionRoomData?.topic}
                </h1>
            </div>

            <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
                {/* Main Video/Avatar Section */}
                <div className='lg:col-span-2'>
                    <div className='h-[55vh] md:h-[60vh] bg-gradient-to-br from-slate-100 to-purple-50 border border-gray-100 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden shadow-lg'>
                        {/* Background decorations */}
                        <div className="absolute inset-0 overflow-hidden">
                            <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-purple-200/30 to-transparent rounded-full blur-3xl"></div>
                            <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-pink-200/30 to-transparent rounded-full blur-3xl"></div>
                        </div>

                        {/* Expert Avatar */}
                        <div className="relative z-10 flex flex-col items-center">
                            <div className={`relative ${isSpeaking ? 'animate-pulse' : ''}`}>
                                <div className={`absolute inset-0 rounded-full blur-xl transition-all duration-300 ${
                                    isSpeaking 
                                        ? 'bg-gradient-to-r from-purple-400/60 to-pink-400/60 scale-110' 
                                        : enableMic 
                                            ? 'bg-gradient-to-r from-green-400/40 to-emerald-400/40' 
                                            : 'bg-gray-300/30'
                                }`}></div>
                                {expert?.avatar && (
                                    <Image 
                                        src={expert.avatar} 
                                        alt='Avatar' 
                                        width={160} 
                                        height={160}
                                        className='relative h-28 w-28 md:h-36 md:w-36 rounded-full object-cover ring-4 ring-white shadow-xl'
                                    />
                                )}
                            </div>
                            <h2 className='mt-4 text-lg font-semibold text-gray-700'>{expert?.name}</h2>
                            
                            {/* Status Indicators */}
                            {isSpeaking && (
                                <span className="mt-2 inline-flex items-center gap-1.5 text-sm text-purple-600 bg-purple-50 px-3 py-1 rounded-full">
                                    <Volume2 className="w-4 h-4 animate-pulse" />
                                    Speaking...
                                </span>
                            )}
                            {isProcessing && !isSpeaking && (
                                <span className="mt-2 inline-flex items-center gap-1.5 text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                                    <Loader2Icon className="w-4 h-4 animate-spin" />
                                    Thinking...
                                </span>
                            )}
                            {enableMic && !isSpeaking && !isProcessing && (
                                <span className="mt-2 inline-flex items-center gap-1.5 text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full">
                                    <Mic className="w-4 h-4" />
                                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                    Listening...
                                </span>
                            )}
                        </div>

                        {/* User Webcam */}
                        <div className='absolute bottom-4 right-4 md:bottom-6 md:right-6 rounded-xl overflow-hidden shadow-lg ring-2 ring-white'>
                            <Webcam 
                                height={80}
                                width={120}
                                className='rounded-xl'
                                audio={false}
                            />
                        </div>

                        {/* Connection Status */}
                        <div className="absolute top-4 left-4 md:top-6 md:left-6">
                            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
                                enableMic 
                                    ? 'bg-green-100 text-green-700' 
                                    : 'bg-gray-100 text-gray-500'
                            }`}>
                                <span className={`w-2 h-2 rounded-full ${enableMic ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></span>
                                {enableMic ? 'Connected' : 'Disconnected'}
                            </div>
                        </div>
                    </div>

                    {/* Control Buttons */}
                    <div className='mt-5 flex items-center justify-center gap-4'>
                        {!enableMic ? (
                            <Button 
                                onClick={connectToServer} 
                                disabled={loading}
                                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-3 gap-2 rounded-full shadow-lg hover:shadow-xl transition-all"
                            >
                                {loading ? (
                                    <Loader2Icon className='w-4 h-4 animate-spin'/>
                                ) : (
                                    <Mic className='w-4 h-4'/>
                                )}
                                Start Session
                            </Button>
                        ) : (
                            <Button 
                                variant="destructive" 
                                onClick={disconnect} 
                                disabled={loading}
                                className="px-8 py-3 gap-2 rounded-full shadow-lg"
                            > 
                                {loading ? (
                                    <Loader2Icon className='w-4 h-4 animate-spin'/>
                                ) : (
                                    <MicOff className='w-4 h-4'/>
                                )}
                                End Session
                            </Button>
                        )}
                    </div>

                    {/* Transcription Preview */}
                    {transcribe && (
                        <div className="mt-4 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
                            <p className="text-sm text-gray-500 mb-1 flex items-center gap-2">
                                <Mic className="w-3 h-3" />
                                You're saying:
                            </p>
                            <p className="text-gray-700">{transcribe}</p>
                        </div>
                    )}
                </div>

                {/* Chat Section */}
                <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm h-fit">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                        Conversation
                    </h3>
                    <ChatBox 
                        conversation={conversation} 
                        enableFeedbackNotes={enableFeedbackNotes}
                        coachingOption={DiscussionRoomData?.coachingOption}
                    />
                </div>  
            </div>
        </div>
    )
}
export default DiscussRoom;