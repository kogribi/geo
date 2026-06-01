import { router } from '@inertiajs/react'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function StartGame() {

    const startGame = () => {
        router.post('/games')
    }

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Game
                </h2>
            }
        >
        <div className="min-h-screen flex items-center justify-center bg-red-50">

            <div className="bg-white p-10 rounded-2xl shadow-xl text-center">

                <h1 className="text-5xl font-bold text-red-600 mb-4">
                    GeoGuessr Clone
                </h1>

                <button
                    onClick={startGame}
                    className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl"
                >
                    Start Game
                </button>

            </div>

        </div>
        </AuthenticatedLayout>
    )
}