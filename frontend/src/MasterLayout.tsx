import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import PageLoader from './components/baseComponents/PageLoader';
import Header from './components/groupComponents/Header';

const MasterLayout = () => {
    return (
        <div className='flex min-h-[100vh] flex-col bg-slate-50'>
            <Header />
            <main className="flex-1">
                {/* Keeps the header and footer on screen while a page's code loads. */}
                <Suspense fallback={<PageLoader />}>
                    <Outlet />
                </Suspense>
            </main>
            <footer className="border-t border-slate-200 bg-white">
                <div className="page-container flex flex-col items-center justify-between gap-2 py-6 text-sm text-slate-500 sm:flex-row">
                    <p>© {new Date().getFullYear()} Plan & Learn</p>
                    <p>Study plans generated with Gemini AI</p>
                </div>
            </footer>
        </div>
    )
}

export default MasterLayout
