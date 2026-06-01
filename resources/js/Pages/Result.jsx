import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, Link } from '@inertiajs/react';
import { useState } from 'react';

// Make sure to add 'auth' to your destructured props array at the top!
export default function Result({ 
    auth,
    gameId,
    playerUsername,
    finalScore, 
    roundsCount = 5, 
    averagePoints, 
    roundsHistory = [], 
    isPersonalBest = false, 
    leaderboardRank = null,
    isSharedView = false 
}) {
    const [copied, setCopied] = useState(false);
    const tier = getPerformanceTier(finalScore);

    const handleShare = () => {
        const shareUrl = `${window.location.origin}/game/${gameId}/shared`;
        navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
    };

    // --- RENDER INNER VIEW BODY CODE ---
    const pageContent = (
        <div className="py-12 bg-gray-50 min-h-[calc(100vh-65px)] font-sans">
            <div className="mx-auto max-w-xl px-4 space-y-4">
                
                {isPersonalBest && (
                    <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white p-4 rounded-2xl shadow-xl flex items-center gap-4 border border-amber-400">
                        <span className="text-3xl">🎉</span>
                        <div>
                            <h4 className="font-black text-lg tracking-wide">New personal best!</h4>
                            <p className="text-xs text-amber-50 font-medium">Congratulations! You've pushed your geographic limits.</p>
                        </div>
                    </div>
                )}

                {leaderboardRank !== null && (
                    <div className="bg-gradient-to-r from-red-600 to-rose-600 text-white p-4 rounded-2xl shadow-xl flex items-center gap-4 border border-red-500">
                        <span className="text-3xl">🏅</span>
                        <div>
                            <h4 className="font-black text-base tracking-wide">You have achieved a new overall high score!</h4>
                            <p className="text-xs text-red-100 font-medium mt-0.5">
                                Your score is now <span className="font-mono font-black underline bg-white/20 px-1.5 py-0.5 rounded text-sm">#{leaderboardRank}</span> on the leaderboard!
                            </p>
                        </div>
                    </div>
                )}

                <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 p-8 relative">
                    <div className="absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-red-500 via-orange-500 to-emerald-500"></div>

                    <div className="text-center">
                        <span className="text-5xl inline-block mb-3 animate-bounce">🏆</span>
                        <h3 className="text-2xl font-black text-gray-900 mb-1">
                            {isSharedView ? `${playerUsername}'s Match` : 'Match Concluded!'}
                        </h3>
                        <p className="text-gray-400 text-xs font-semibold mb-6">ALL {roundsCount} LOCATIONS EVALUATED</p>

                        <div className="bg-red-50 border border-red-100 p-5 rounded-2xl mb-6">
                            <span className="block text-xs uppercase font-black text-red-500 tracking-widest mb-1">Final Score Accumulated</span>
                            <span className="text-5xl font-black font-mono text-red-600">{finalScore}</span>
                            {!isSharedView && (
                                <span className="text-xs font-bold text-red-400 block mt-1">Avg Round Yield: {averagePoints} pts</span>
                            )}
                        </div>
                    </div>

                    <div className="mb-6">
                        <h4 className="text-sm font-black text-gray-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                            <span>📍</span> Round-by-Round Breakdown
                        </h4>
                        <div className="bg-gray-50 border border-gray-100 rounded-2xl divide-y divide-gray-200/60 overflow-hidden">
                            {roundsHistory.map((round) => (
                                <div key={round.id} className="p-3.5 flex justify-between items-center text-sm hover:bg-gray-100/40 transition">
                                    <div className="flex flex-col gap-0.5">
                                        <span className="font-bold text-gray-800">
                                            Round {round.round_number}: <span className="font-medium text-gray-500 text-xs">{round.location_name}</span>
                                        </span>
                                        {round.distance !== null && (
                                            <span className="text-xs text-slate-400 font-mono">Miss precision: {round.distance} px</span>
                                        )}
                                    </div>
                                    <div>
                                        {round.is_submitted ? (
                                            <span className="font-mono font-black text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-md text-xs">
                                                +{round.points_earned} pts
                                            </span>
                                        ) : (
                                            <span className="font-mono font-bold text-red-500 bg-red-50 border border-red-100 px-2.5 py-1 rounded-md text-xs">Timed Out</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mb-8 border-t border-dashed border-gray-200 pt-5 text-center">
                        <h4 className={`text-lg font-black mb-1 ${tier.color}`}>{tier.title}</h4>
                        <p className="text-xs text-gray-500 max-w-xs mx-auto">{tier.desc}</p>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                        <button
                            onClick={handleShare}
                            className={`w-full py-3 font-bold rounded-xl transition text-xs uppercase tracking-wider ${
                                copied ? 'bg-emerald-600 text-white shadow-md' : 'bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 shadow-sm'
                            }`}
                        >
                            {copied ? 'Link Copied! ✓' : 'Share Results Link 🔗'}
                        </button>

                        {!isSharedView && auth?.user ? (
                            <>
                                <button
                                    onClick={() => router.post('/game/start')}
                                    className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl shadow-lg transition uppercase tracking-wider text-xs"
                                >
                                    Play Again 🎯
                                </button>
                                <div className="grid grid-cols-2 gap-3">
                                    <button onClick={() => router.get('/leaderboard')} className="py-2.5 bg-white hover:bg-gray-50 text-gray-700 font-bold border border-gray-200 rounded-xl transition text-xs shadow-sm">Leaderboard 📊</button>
                                    <button onClick={() => router.get('/game')} className="py-2.5 bg-white hover:bg-gray-50 text-gray-700 font-bold border border-gray-200 rounded-xl transition text-xs shadow-sm">Dashboard 🏠</button>
                                </div>
                            </>
                        ) : (
                            <Link
                                href="/"
                                className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl shadow-lg transition text-center uppercase tracking-wider text-xs block"
                            >
                                Create Account & Play 🗺️
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );

    // --- CONDITIONALLY SWAP WRAPPING LAYOUTS SAFELY ---
    if (auth?.user) {
        return (
            <AuthenticatedLayout 
                header={<h2 className="text-xl font-black text-red-600 uppercase tracking-wide">Match Final Report</h2>}
            >
                <Head title="Match Results" />
                {pageContent}
            </AuthenticatedLayout>
        );
    }

    // Public visitor layout frame (Prevents Auth Layout property reading error crashes)
    return (
        <div className="min-h-screen bg-gray-50">
            <Head title="Shared Match View" />
            <nav className="bg-white border-b border-gray-100 p-4 shadow-sm flex justify-between items-center px-8">
                <span className="font-black text-red-600 uppercase tracking-wider">🗺️ GeoGuessr Clone</span>
                <Link href="/" className="text-xs font-bold text-gray-600 hover:text-red-600 transition">Sign In / Register →</Link>
            </nav>
            {pageContent}
        </div>
    );
}

function getPerformanceTier(score) {
    if (score >= 20000) return { title: '🌍 Geo-God!', desc: 'Flawless spatial awareness! Map mastery absolute.', color: 'text-emerald-600' };
    if (score >= 12000) return { title: '🧭 Expert Scout', desc: 'Impressive landmarks reading and precision coordinates.', color: 'text-blue-600' };
    return { title: '🗺️ Lost Wanderer', desc: 'Good effort! Study map borders to improve.', color: 'text-gray-600' };
}