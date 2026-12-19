// import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import 'react-loading-skeleton/dist/skeleton.css'
import App from './App.tsx'
import { Provider } from 'react-redux'
import { GoogleOAuthProvider } from '@react-oauth/google';
import { ConfigProvider } from 'antd';
import store from './store/index.ts'

// Shared Ant Design theme so antd inputs, pickers, modals and buttons
// match the Tailwind brand palette (see tailwind.config.js).
const antdTheme = {
    token: {
        colorPrimary: '#0891b2',
        colorLink: '#0891b2',
        colorBorder: '#cbd5e1',
        colorText: '#0f172a',
        colorTextPlaceholder: '#94a3b8',
        borderRadius: 10,
        controlHeight: 40,
        controlHeightLG: 48,
        fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    },
    components: {
        Select: { controlHeight: 48, optionSelectedBg: '#ecfeff' },
        DatePicker: { controlHeight: 48 },
        Modal: { borderRadiusLG: 16 },
        Button: { fontWeight: 600 },
    },
};

createRoot(document.getElementById('root')!).render(
    // <StrictMode>
    <Provider store={store}>
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
            <ConfigProvider theme={antdTheme}>
                <App />
            </ConfigProvider>
        </GoogleOAuthProvider>
    </Provider>
    // </StrictMode>,
)
