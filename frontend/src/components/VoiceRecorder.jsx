import React, { useState, useEffect } from 'react';
import './VoiceRecorder.css';

const VoiceRecorder = ({ onTranscript, language = 'en-US' }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [recognition, setRecognition] = useState(null);
    const [transcript, setTranscript] = useState('');
    const [isSupported, setIsSupported] = useState(true);

    useEffect(() => {
        // Check if browser supports Speech Recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setIsSupported(false);
            return;
        }

        const recognitionInstance = new SpeechRecognition();
        recognitionInstance.continuous = true;
        recognitionInstance.interimResults = true;
        recognitionInstance.lang = language;

        recognitionInstance.onresult = (event) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcriptPiece = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcriptPiece + ' ';
                } else {
                    interimTranscript += transcriptPiece;
                }
            }

            const fullTranscript = finalTranscript || interimTranscript;
            setTranscript(fullTranscript);
            onTranscript(fullTranscript);
        };

        recognitionInstance.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            if (event.error === 'no-speech') {
                // User didn't speak, just stop recording
                setIsRecording(false);
            } else {
                alert('Error with speech recognition: ' + event.error);
                setIsRecording(false);
            }
        };

        recognitionInstance.onend = () => {
            setIsRecording(false);
        };

        setRecognition(recognitionInstance);
    }, [language, onTranscript]);

    const startRecording = () => {
        if (recognition) {
            setTranscript('');
            recognition.start();
            setIsRecording(true);
        }
    };

    const stopRecording = () => {
        if (recognition) {
            recognition.stop();
            setIsRecording(false);
        }
    };

    const toggleRecording = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    if (!isSupported) {
        return (
            <div className="voice-recorder unsupported">
                <p>⚠️ Voice recording is not supported in your browser.</p>
                <small>Please use Chrome, Edge, or Safari for voice input.</small>
            </div>
        );
    }

    return (
        <div className="voice-recorder">
            <button
                type="button"
                className={`voice-btn ${isRecording ? 'recording' : ''}`}
                onClick={toggleRecording}
                title={isRecording ? 'Stop Recording' : 'Start Voice Recording'}
            >
                {isRecording ? (
                    <>
                        <span className="recording-pulse"></span>
                        <span className="mic-icon">🎤</span>
                        <span className="recording-text">Recording...</span>
                    </>
                ) : (
                    <>
                        <span className="mic-icon">🎤</span>
                        <span className="recording-text">Voice Input</span>
                    </>
                )}
            </button>

            {isRecording && (
                <div className="recording-indicator">
                    <div className="sound-wave">
                        <span></span>
                        <span></span>
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                    <p>Listening... Speak clearly into your microphone</p>
                </div>
            )}

            {transcript && !isRecording && (
                <div className="transcript-preview">
                    <small>Captured text:</small>
                    <p>{transcript}</p>
                </div>
            )}
        </div>
    );
};

export default VoiceRecorder;
