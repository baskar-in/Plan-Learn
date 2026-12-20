import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import MasterLayout from './MasterLayout';
import ScrollToTop from './components/baseComponents/ScrollToTop';
import PageLoader from './components/baseComponents/PageLoader';

// Each page is downloaded only when it's visited, so the first load stays small.
// (For example, the date and time pickers only load on the Create plan page.)
const HomePage = lazy(() => import('./components/pageComponents/HomePage'));
const MyPlannerPage = lazy(() => import('./components/pageComponents/MyPlannerPage'));
const AddPlannerPage = lazy(() => import('./components/pageComponents/AddPlannerPage'));
const SignInPage = lazy(() => import('./components/pageComponents/SignInPage'));
const SignUpPage = lazy(() => import('./components/pageComponents/SignUpPage'));
const PlannerInfoPage = lazy(() => import('./components/pageComponents/PlannerInfoPage'));

function App() {
    return (
        <Router>
            <ScrollToTop />
            <Suspense fallback={<PageLoader />}>
                <Routes>
                    <Route path='/sign-in' element={<SignInPage />} />
                    <Route path='/sign-up' element={<SignUpPage />} />
                    <Route path='/' element={<MasterLayout />}>
                        <Route index element={<HomePage />} />
                        <Route path='/create' element={<AddPlannerPage />} />
                        <Route path='/my-plans' element={<MyPlannerPage />} />
                        <Route path='/my-plans/:id' element={<PlannerInfoPage />} />
                    </Route>
                </Routes>
            </Suspense>
            <ToastContainer
                position="top-center"
                aria-label="Toastify"
            />
        </Router>
    )
}

export default App
