import { useEffect, useRef, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import axios from 'axios';

export default function Play({ gameId, roundNumber, locationImage, locationName, timeRemaining, totalScore }) {
    const mapRef = useRef(null);
    const canvasRef = useRef(null);

    const [viewMode, setViewMode] = useState('image'); // 'image' or 'map'
    const [timeLeft, setTimeLeft] = useState(timeRemaining);
    const [userGuess, setUserGuess] = useState(null); 
    const [roundSummary, setRoundSummary] = useState(null);

    // Zoom/Pan Matrix Tracking Parameters
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

    useEffect(() => { setTimeLeft(timeRemaining); }, [roundNumber, timeRemaining]);

    useEffect(() => {
        if (timeLeft <= 0 || roundSummary) return;
        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handleTimeOutAutoSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft, roundSummary]);

    const handleTimeOutAutoSubmit = async () => {
        try {
            const response = await axios.post(`/game/${gameId}/submit`, { guess_x: -1, guess_y: -1 });
            setRoundSummary(response.data);
        } catch (e) { console.error(e); }
    };

    const setupCanvasSize = () => {
        const map = mapRef.current;
        const canvas = canvasRef.current;
        if (map && canvas) {
            canvas.width = map.clientWidth;
            canvas.height = map.clientHeight;
        }
    };

    const handleMapClick = (e) => {
        if (roundSummary || timeLeft <= 0) return;
        const map = mapRef.current;
        const rect = map.getBoundingClientRect();
        setUserGuess({
            x: Math.round(e.clientX - rect.left),
            y: Math.round(e.clientY - rect.top)
        });
    };

    const submitGuessPayload = async () => {
        if (!userGuess || roundSummary) return;
        const map = mapRef.current;
        
        const scaleX = map.naturalWidth / map.clientWidth;
        const scaleY = map.naturalHeight / map.clientHeight;

        try {
            const response = await axios.post(`/game/${gameId}/submit`, {
                guess_x: Math.round(userGuess.x * scaleX),
                guess_y: Math.round(userGuess.y * scaleY)
            });
            setRoundSummary(response.data);
            drawResultLines(response.data);
        } catch (err) { console.error(err); }
    };

    const drawResultLines = (summary) => {
        const map = mapRef.current;
        const canvas = canvasRef.current;
        if (!map || !canvas || !userGuess) return;

        const ctx = canvas.getContext('2d');
        setupCanvasSize();

        const scaleX = map.clientWidth / map.naturalWidth;
        const scaleY = map.clientHeight / map.naturalHeight;

        const targetX = summary.actual_x * scaleX;
        const targetY = summary.actual_y * scaleY;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw dotted connection vector trace
        ctx.beginPath();
        ctx.moveTo(userGuess.x, userGuess.y);
        ctx.lineTo(targetX, targetY);
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 4]);
        ctx.stroke();

        // User Guess (Red Dot)
        ctx.beginPath(); ctx.arc(userGuess.x, userGuess.y, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.fill(); ctx.stroke();

        // Real Location (Green Dot)
        ctx.beginPath(); ctx.arc(targetX, targetY, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#16a34a'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.fill(); ctx.stroke();
    };

    const advanceNextMatchRound = () => {
        setUserGuess(null); setRoundSummary(null); setViewMode('image'); setZoom(1); setPan({ x: 0, y: 0 });
        router.post(`/game/${gameId}/next`);
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-bold text-red-600">Round {roundNumber} of 5</h2>}>
            <Head title="Playing Match" />
            <div className="min-h-screen bg-white p-4 flex flex-col items-center select-none font-sans">
                
                {/* Navbar Dashboard */}
                <div className="w-full max-w-5xl bg-red-600 text-white p-4 rounded-xl shadow-lg flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
                    <div className="text-sm font-semibold uppercase tracking-wide">
                        Total Score: <span className="font-mono text-xl font-black">{roundSummary ? roundSummary.total_score : totalScore}</span>
                    </div>
                    
                    <div className="bg-white text-red-600 px-5 py-1.5 rounded-full font-black text-lg flex items-center gap-2 shadow-inner border border-red-100">
                        ⏱️ <span className="font-mono">{timeLeft}s</span>
                    </div>

                    <div className="flex gap-2 bg-red-700/50 p-1 rounded-xl border border-red-500/30">
                        <button onClick={() => setViewMode('image')} className={`px-4 py-1.5 rounded-lg font-bold text-sm transition-all ${viewMode === 'image' ? 'bg-white text-red-600 shadow' : 'text-red-100 hover:text-white'}`}>Clue Image</button>
                        <button onClick={() => setViewMode('map')} className={`px-4 py-1.5 rounded-lg font-bold text-sm transition-all ${viewMode === 'map' ? 'bg-white text-red-600 shadow' : 'text-red-100 hover:text-white'}`}>World Map</button>
                    </div>
                </div>

                <div className="w-full max-w-5xl flex flex-col items-center">
                    {/* Mode A: Zoomable Clue Viewer */}
                    {viewMode === 'image' && (
                        <div className="w-full flex flex-col items-center gap-2 transition-opacity duration-200">
                            <h3 className="text-lg font-bold text-gray-700">Target Location: {locationName}</h3>
                            <div 
                                className="w-full h-[550px] bg-gray-100 rounded-2xl shadow-inner border-4 border-red-50 overflow-hidden relative cursor-grab active:cursor-grabbing"
                                onMouseDown={(e) => { if (zoom > 1) { setIsDragging(true); setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y }); } }}
                                onMouseMove={(e) => { if (isDragging) setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y }); }}
                                onMouseUp={() => setIsDragging(false)} onMouseLeave={() => setIsDragging(false)}
                            >
                                <img 
                                    src={`/storage/locations/${locationImage}`} 
                                    alt="Clue Prompt Card" 
                                    className="w-full h-full object-contain pointer-events-none origin-center transition-transform duration-75 ease-out"
                                    style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
                                />
                                <div className="absolute bottom-4 right-4 flex flex-col gap-2 bg-white/90 p-2 rounded-xl backdrop-blur border shadow-md">
                                    <button onClick={() => setZoom(z => Math.min(z + 0.5, 4))} className="w-10 h-10 bg-red-600 hover:bg-red-700 text-white font-black rounded-lg text-lg shadow-sm transition">+</button>
                                    <button onClick={() => setZoom(z => { const n = Math.max(z - 0.5, 1); if(n===1) setPan({x:0,y:0}); return n; })} className="w-10 h-10 bg-red-600 hover:bg-red-700 text-white font-black rounded-lg text-lg shadow-sm transition">-</button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Mode B: Guess Canvas Grid */}
                    {viewMode === 'map' && (
                        <div className="w-full flex flex-col items-center gap-4 transition-opacity duration-200">
                            <div className="relative inline-block mx-auto rounded-2xl overflow-hidden border-4 border-red-600 shadow-2xl max-w-full" onClick={handleMapClick} style={{ cursor: roundSummary ? 'default' : 'crosshair' }}>
                                <img ref={mapRef} src="/maps/world_map.webp" alt="Map Arena" className="block max-w-full h-auto pointer-events-none" onLoad={setupCanvasSize} />
                                <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full pointer-events-none"></canvas>
                                {userGuess && !roundSummary && (
                                    <div className="absolute w-4 h-4 bg-red-600 border-2 border-white rounded-full -translate-x-1/2 -translate-y-1/2 shadow animate-ping" style={{ top: userGuess.y, left: userGuess.x }}></div>
                                )}
                            </div>

                            <div className="w-full flex justify-center">
                                {userGuess && !roundSummary && (
                                    <button onClick={submitGuessPayload} className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white text-lg font-black rounded-xl shadow-lg transform hover:-translate-y-0.5 transition active:translate-y-0 uppercase tracking-wide">Submit Guess Location 🎯</button>
                                )}
                                {roundSummary && (
                                    <div className="bg-slate-900 text-white p-5 rounded-xl shadow-xl flex flex-col sm:flex-row items-center gap-6 max-w-xl w-full border border-slate-800 transform transition-all duration-300 scale-100">
                                        <div className="flex-1 text-center sm:text-left">
                                            <h4 className="text-red-500 font-black text-base uppercase tracking-wider mb-1">Round Analysis</h4>
                                            <p className="text-slate-300 text-sm">Miss Distance: <span className="text-white font-mono font-bold">{roundSummary.distance} px</span></p>
                                            <p className="text-slate-300 text-sm">Points Earned: <span className="text-green-400 font-mono font-bold">+{roundSummary.points_earned}</span></p>
                                        </div>
                                        <button onClick={advanceNextMatchRound} className="w-full sm:w-auto px-6 py-3 bg-green-600 hover:bg-green-500 text-white font-black rounded-xl shadow transition whitespace-nowrap">
                                            {roundNumber === 5 ? 'Finish Game 🏁' : 'Next Round →'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
