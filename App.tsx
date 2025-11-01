
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { enhanceImage, analyzeImage } from './services/geminiService';
import { fileToGenerativePart } from './utils/fileUtils';
import type { EnhancementMetadata } from './types';

// --- SVG Icon Components ---
const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M9 4.5a.75.75 0 01.721.544l.813 2.846a3.75 3.75 0 00B2.58 2.58l2.846.813a.75.75 0 010 1.442l-2.846.813a3.75 3.75 0 00-2.58 2.58l-.813 2.846a.75.75 0 01-1.442 0l-.813-2.846a3.75 3.75 0 00-2.58-2.58l-2.846-.813a.75.75 0 010-1.442l2.846-.813a3.75 3.75 0 002.58-2.58l.813-2.846A.75.75 0 019 4.5zM18 1.5a.75.75 0 01.728.568l.258 1.036a3 3 0 002.046 2.046l1.036.258a.75.75 0 010 1.456l-1.036.258a3 3 0 00-2.046 2.046l-.258 1.036a.75.75 0 01-1.456 0l-.258-1.036a3 3 0 00-2.046-2.046l-1.036-.258a.75.75 0 010-1.456l1.036-.258a3 3 0 002.046-2.046l.258-1.036A.75.75 0 0118 1.5zM16.5 15a.75.75 0 01.712.551l.57 2.001a2.25 2.25 0 001.527 1.527l2.001.57a.75.75 0 010 1.423l-2.001.57a2.25 2.25 0 00-1.527 1.527l-.57 2.001a.75.75 0 01-1.423 0l-.57-2.001a2.25 2.25 0 00-1.527-1.527l-2.001-.57a.75.75 0 010-1.423l2.001-.57a2.25 2.25 0 001.527-1.527l.57-2.001a.75.75 0 01.712-.551z" clipRule="evenodd" />
    </svg>
);

const UploadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l-3.75 3.75M12 9.75l3.75 3.75M3 17.25V6.75A2.25 2.25 0 015.25 4.5h13.5A2.25 2.25 0 0121 6.75v10.5A2.25 2.25 0 0118.75 19.5H5.25A2.25 2.25 0 013 17.25z" />
    </svg>
);

const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
);

// --- UI Components ---

const Header: React.FC = () => (
    <header className="py-6 text-center">
        <div className="flex items-center justify-center gap-3">
            <SparklesIcon className="w-10 h-10 text-cyan-400" />
            <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                HDClassics Enhancer
            </h1>
        </div>
        <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
            Breathe new life into your old photos. Restore details, fix colors, and upscale to high-definition with AI.
        </p>
    </header>
);

interface ImageUploaderProps {
    onFileSelect: (file: File) => void;
    isLoading: boolean;
    upscaleFactor: 2 | 4;
    setUpscaleFactor: (factor: 2 | 4) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onFileSelect, isLoading, upscaleFactor, setUpscaleFactor }) => {
    const [isDragging, setIsDragging] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onFileSelect(e.target.files[0]);
        }
    };

    const handleDragEvent = (e: React.DragEvent<HTMLDivElement>, isOver: boolean) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(isOver);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        handleDragEvent(e, false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            onFileSelect(e.dataTransfer.files[0]);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto flex flex-col items-center p-8 bg-gray-800/50 rounded-2xl border border-gray-700 shadow-2xl">
            <div
                className={`w-full p-10 border-2 border-dashed rounded-lg transition-colors duration-300 text-center cursor-pointer
                ${isDragging ? 'border-cyan-400 bg-gray-700/50' : 'border-gray-600 hover:border-cyan-500'}`}
                onDragEnter={(e) => handleDragEvent(e, true)}
                onDragLeave={(e) => handleDragEvent(e, false)}
                onDragOver={(e) => handleDragEvent(e, true)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
            >
                <input type="file" accept="image/*" ref={inputRef} onChange={handleFileChange} className="hidden" disabled={isLoading} />
                <UploadIcon className="w-12 h-12 mx-auto text-gray-400" />
                <p className="mt-4 text-lg font-semibold text-gray-200">Drag & drop your photo here</p>
                <p className="text-gray-400">or click to select a file</p>
                <p className="text-xs text-gray-500 mt-2">Supports JPG, PNG, WEBP, etc.</p>
            </div>

            <div className="mt-6 w-full">
                <p className="text-center font-medium text-gray-300 mb-3">Enhancement Options</p>
                <div className="flex justify-center bg-gray-700 p-1 rounded-lg">
                    <button
                        onClick={() => setUpscaleFactor(2)}
                        disabled={isLoading}
                        className={`px-6 py-2 w-1/2 rounded-md text-sm font-semibold transition-colors ${upscaleFactor === 2 ? 'bg-cyan-500 text-white shadow-md' : 'text-gray-300 hover:bg-gray-600'}`}
                    >
                        2x Upscale
                    </button>
                    <button
                        onClick={() => setUpscaleFactor(4)}
                        disabled={isLoading}
                        className={`px-6 py-2 w-1/2 rounded-md text-sm font-semibold transition-colors ${upscaleFactor === 4 ? 'bg-cyan-500 text-white shadow-md' : 'text-gray-300 hover:bg-gray-600'}`}
                    >
                        4x Upscale
                    </button>
                </div>
            </div>
        </div>
    );
};


interface ResultDisplayProps {
    originalFile: File;
    enhancedImage: string | null;
    isLoading: boolean;
    error: string | null;
    metadata: EnhancementMetadata | null;
    onReset: () => void;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ originalFile, enhancedImage, isLoading, error, metadata, onReset }) => {
    const originalImageUrl = URL.createObjectURL(originalFile);

    const handleDownload = () => {
        if (!enhancedImage) return;
        const link = document.createElement('a');
        link.href = enhancedImage;
        const nameParts = originalFile.name.split('.');
        nameParts.pop();
        const name = nameParts.join('.');
        link.download = `hdclassics_enhanced_${name}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="w-full flex flex-col items-center">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
                {/* Original Image */}
                <div className="flex flex-col items-center">
                    <h2 className="text-2xl font-bold text-gray-300 mb-4">Original</h2>
                    <div className="w-full aspect-square bg-gray-800 rounded-lg overflow-hidden shadow-lg">
                        <img src={originalImageUrl} alt="Original" className="w-full h-full object-contain" />
                    </div>
                </div>

                {/* Enhanced Image */}
                <div className="flex flex-col items-center">
                    <h2 className="text-2xl font-bold text-gray-300 mb-4">HD Enhanced</h2>
                    <div className="w-full aspect-square bg-gray-800 rounded-lg overflow-hidden shadow-lg flex items-center justify-center relative">
                        {isLoading && (
                            <div className="flex flex-col items-center text-cyan-400">
                                <svg className="animate-spin h-10 w-10" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <p className="mt-4 font-semibold">Enhancing your photo...</p>
                            </div>
                        )}
                        {error && <p className="text-red-400 text-center p-4">{error}</p>}
                        {enhancedImage && <img src={enhancedImage} alt="Enhanced" className="w-full h-full object-contain" />}
                    </div>
                </div>
            </div>

            {enhancedImage && metadata && (
                 <div className="mt-8 p-6 bg-gray-800/50 rounded-2xl border border-gray-700 w-full max-w-4xl">
                    <p className="text-center text-green-400 font-semibold">
                       “Image successfully enhanced — restored details, colors corrected, and converted to HD. Natural and clean result ready for download.”
                    </p>
                    <div className="mt-6 flex flex-col md:flex-row gap-6 items-center">
                        <button
                            onClick={handleDownload}
                            className="w-full md:w-auto flex-grow bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition-transform transform hover:scale-105"
                        >
                            <DownloadIcon className="w-6 h-6"/>
                            Download HD Image
                        </button>
                        <ul className="text-sm text-gray-400 space-y-1 w-full md:w-auto">
                            <li><strong>Processing Time:</strong> {metadata.processing_time_ms}ms</li>
                            <li><strong>Face Detected:</strong> {metadata.face_detected ? 'Yes' : 'No'}</li>
                            <li><strong>Upscale Factor:</strong> {metadata.upscale_factor}</li>
                            <li><strong>Engine Version:</strong> {metadata.version}</li>
                        </ul>
                    </div>
                </div>
            )}
            
            <button
                onClick={onReset}
                className="mt-8 bg-gray-700 hover:bg-gray-600 text-gray-200 font-bold py-3 px-8 rounded-lg transition-colors"
            >
                Enhance Another Photo
            </button>
        </div>
    );
};


// --- Main App Component ---

const App: React.FC = () => {
    const [originalFile, setOriginalFile] = useState<File | null>(null);
    const [enhancedImage, setEnhancedImage] = useState<string | null>(null);
    const [metadata, setMetadata] = useState<EnhancementMetadata | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [upscaleFactor, setUpscaleFactor] = useState<2 | 4>(2);
    
    const handleFileSelect = (file: File) => {
        if (isLoading) return;
        setOriginalFile(file);
        setEnhancedImage(null);
        setError(null);
        setMetadata(null);
    };

    const handleReset = () => {
        setOriginalFile(null);
        setEnhancedImage(null);
        setError(null);
        setIsLoading(false);
        setMetadata(null);
    };

    const handleEnhance = useCallback(async () => {
        if (!originalFile) return;

        setIsLoading(true);
        setError(null);
        const startTime = Date.now();

        try {
            const imagePart = await fileToGenerativePart(originalFile);
            
            const [enhancedImageResult, analysisResult] = await Promise.all([
                enhanceImage(imagePart, upscaleFactor),
                analyzeImage(imagePart)
            ]);

            setEnhancedImage(enhancedImageResult);

            const endTime = Date.now();
            setMetadata({
                processing_time_ms: endTime - startTime,
                face_detected: analysisResult.face_detected,
                upscale_factor: `${upscaleFactor}x`,
                version: "HDClassics-v1.0"
            });

        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "An unknown error occurred during enhancement.");
        } finally {
            setIsLoading(false);
        }
    }, [originalFile, upscaleFactor]);

    useEffect(() => {
        if (originalFile) {
            handleEnhance();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [originalFile]); // We only want this to run when the file changes, not when handleEnhance is redefined.

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 p-4 sm:p-6 md:p-8">
            <div className="max-w-7xl mx-auto">
                <Header />
                <main className="mt-10 flex flex-col items-center">
                    {!originalFile ? (
                        <ImageUploader 
                            onFileSelect={handleFileSelect} 
                            isLoading={isLoading}
                            upscaleFactor={upscaleFactor}
                            setUpscaleFactor={setUpscaleFactor}
                        />
                    ) : (
                        <ResultDisplay 
                            originalFile={originalFile}
                            enhancedImage={enhancedImage}
                            isLoading={isLoading}
                            error={error}
                            metadata={metadata}
                            onReset={handleReset}
                        />
                    )}
                </main>
                 <footer className="text-center mt-12 text-gray-500 text-sm">
                    <p>Powered by Google Gemini. All images are processed securely and are not stored.</p>
                </footer>
            </div>
        </div>
    );
};

export default App;
