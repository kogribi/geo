import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';

export default function Game({ history = [], errors }) {
    
    const handleStartGame = () => {
        router.post('/game/start', {}, {
            onError: (err) => {
                console.error("Redirect lifecycle block: ", err);
                alert("Failed to initialize match. Check database seed levels.");
            },
            onSuccess: () => {
                console.log("Game successfully started!");
            }
        });
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-black text-red-600 uppercase tracking-wide">Player Command Center</h2>}
        >
            <Head title="Dashboard" />

            <div className="py-12 bg-gray-50 min-h-[calc(100vh-65px)] font-sans">
                <div className="mx-auto max-w-5xl sm:px-6 lg:px-8 space-y-6">
                    
                    {/* Error Alerts Banner */}
                    {errors && errors.start_failure && (
                        <div className="p-4 bg-red-100 border-l-4 border-red-600 text-red-800 rounded-lg text-sm font-bold shadow-sm">
                            ⚠️ {errors.start_failure}
                        </div>
                    )}

                    {/* Action Panel Call to Action */}
                    <div className="overflow-hidden bg-white shadow-xl border-t-4 border-red-600 rounded-2xl p-8 text-center">
                        <h3 className="text-2xl font-black text-gray-900 mb-2">Ready to Test Your Geography Skills?</h3>
                        <p className="text-gray-500 max-w-md mx-auto mb-6 text-sm">
                            You will face 5 random locations. You have exactly 60 seconds per round to place your guess marker on the map canvas.
                        </p>
                        
                        <button 
                            type="button"
                            onClick={handleStartGame}
                            className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white text-lg font-black rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 uppercase tracking-wider"
                        >
                            Start New Match 🎯
                        </button>
                    </div>

                    {/* Historical Match Logs Container */}
                    <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <span>📜</span> Personal Match Logs
                        </h3>
                        
                        {history.length === 0 ? (
                            <div className="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                <p className="text-gray-400 text-sm italic">No entries found. Play your first match to log score rankings!</p>
                            </div>
                        ) : (
                            <div className="overflow-hidden rounded-xl border border-gray-100 divide-y divide-gray-100 shadow-sm">
                                {history.map((game) => (
                                    <div 
                                        key={game.id} 
                                        onClick={() => router.get(`/game/${game.id}/review`)}
                                        className="flex justify-between items-center p-4 bg-white hover:bg-red-50/40 transition group cursor-pointer"
                                        title="Click to view full match breakdown"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-2 bg-red-600 rounded-full group-hover:scale-125 transition"></div>
                                            <span className="text-sm font-semibold text-gray-600 group-hover:text-gray-900 transition">{game.date}</span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className="text-base font-bold font-mono text-red-600 bg-red-50 px-3 py-1 rounded-md">
                                                {game.score} <span className="text-xs font-normal text-red-400">pts</span>
                                            </span>
                                            <span className="text-gray-300 group-hover:text-red-500 transition-colors text-sm">→</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}