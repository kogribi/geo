import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, Link } from '@inertiajs/react';

export default function Leaderboard({ auth, leaderboard = [] }) {
    const podiumPlayers = leaderboard.slice(0, 3);
    const regularPlayers = leaderboard.slice(3);

    const podiumStyles = [
        { bg: 'bg-amber-100 border-amber-500', text: 'text-amber-700', badge: '🥇', height: 'h-40' },
        { bg: 'bg-slate-100 border-slate-400', text: 'text-slate-700', badge: '🥈', height: 'h-32' },
        { bg: 'bg-orange-100 border-orange-400', text: 'text-orange-700', badge: '🥉', height: 'h-24' }
    ];

    // --- EMBED ENTIRE INTERIOR COMPONENT BODY HERE ---
    const pageContent = (
        <div className="py-12 bg-gray-50 min-h-[calc(100vh-65px)] font-sans">
            <div className="mx-auto max-w-4xl sm:px-6 lg:px-8 space-y-8">
                
                {podiumPlayers.length > 0 && (
                    <div className="grid grid-cols-3 gap-4 items-end max-w-xl mx-auto pt-6 text-center">
                        {/* 2nd */}
                        {podiumPlayers[1] && (
                            <div className="flex flex-col items-center">
                                <div className="text-sm font-bold text-gray-600 truncate max-w-[100px]">{podiumPlayers[1].user.name}</div>
                                <div className="text-xs font-mono font-bold text-red-500 mb-2">{podiumPlayers[1].score} pts</div>
                                <div className={`w-full ${podiumStyles[1].height} ${podiumStyles[1].bg} border-t-4 rounded-t-2xl flex flex-col justify-center items-center shadow-md`}>
                                    <span className="text-3xl">{podiumStyles[1].badge}</span>
                                    <span className={`text-xl font-black ${podiumStyles[1].text}`}>2nd</span>
                                </div>
                            </div>
                        )}
                        {/* 1st */}
                        {podiumPlayers[0] && (
                            <div className="flex flex-col items-center">
                                <div className="text-base font-black text-gray-900 truncate max-w-[120px]">{podiumPlayers[0].user.name}</div>
                                <div className="text-sm font-mono font-black text-red-600 mb-2">{podiumPlayers[0].score} pts</div>
                                <div className={`w-full ${podiumStyles[0].height} ${podiumStyles[0].bg} border-t-4 rounded-t-2xl flex flex-col justify-center items-center shadow-xl ring-4 ring-amber-400/30`}>
                                    <span className="text-4xl animate-bounce mb-1">{podiumStyles[0].badge}</span>
                                    <span className={`text-2xl font-black ${podiumStyles[0].text}`}>1st</span>
                                </div>
                            </div>
                        )}
                        {/* 3rd */}
                        {podiumPlayers[2] && (
                            <div className="flex flex-col items-center">
                                <div className="text-sm font-bold text-gray-600 truncate max-w-[100px]">{podiumPlayers[2].user.name}</div>
                                <div className="text-xs font-mono font-bold text-red-500 mb-2">{podiumPlayers[2].score} pts</div>
                                <div className={`w-full ${podiumStyles[2].height} ${podiumStyles[2].bg} border-t-4 rounded-t-2xl flex flex-col justify-center items-center shadow-md`}>
                                    <span className="text-3xl">{podiumStyles[2].badge}</span>
                                    <span className={`text-xl font-black ${podiumStyles[2].text}`}>3rd</span>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                    <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">🎯 Global High Scores</h3>
                        {auth?.user ? (
                            <button onClick={() => router.get('/game')} className="text-sm font-bold text-red-600 hover:text-red-700 transition">Return to Arena →</button>
                        ) : (
                            <Link href="/" className="text-sm font-bold text-red-600 hover:text-red-700 transition">Sign In to Play →</Link>
                        )}
                    </div>

                    <div className="divide-y divide-gray-100">
                        {leaderboard.map((record, index) => (
                            <div key={record.id} className="p-4 flex justify-between items-center hover:bg-gray-50/60 transition group">
                                <div className="flex items-center gap-4">
                                    <span className={`w-7 h-7 flex items-center justify-center font-mono font-black text-sm rounded-full ${index < 3 ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-500'}`}>{index + 1}</span>
                                    <span className="font-bold text-gray-800">{record.user.name}</span>
                                </div>
                                <span className="text-base font-black font-mono text-red-600 bg-red-50 px-3 py-1 rounded-md">{record.score} pts</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );

    // Safeguard condition logic wrapper
    if (auth?.user) {
        return (
            <AuthenticatedLayout header={<h2 className="text-xl font-black text-red-600 uppercase tracking-wide">Global Rankings</h2>}>
                <Head title="Leaderboard" />
                {pageContent}
            </AuthenticatedLayout>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Head title="Global Rankings" />
            <nav className="bg-white border-b border-gray-100 p-4 shadow-sm flex justify-between items-center px-8">
                <span className="font-black text-red-600 uppercase tracking-wider">🗺️ Global Leaderboard</span>
                <Link href="/" className="text-xs font-bold text-gray-600 hover:text-red-600 transition">Sign In & Play →</Link>
            </nav>
            {pageContent}
        </div>
    );
}