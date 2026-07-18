import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import './index.css'
import App from './App.jsx'
import { useThemeStore } from './store/useThemeStore'
import { useTenantStore } from './store/useTenantStore'

// Sync theme before first paint (no extra hook-only components)
useThemeStore.getState().init()

const queryClient = new QueryClient({
    defaultOptions: {
        queries: { retry: 1, staleTime: 30_000 },
    },
})

/** Keep document title in sync with tenant without a separate init component */
function DocumentTitleSync() {
    useEffect(() => {
        const setTitle = () => {
            const tenant = useTenantStore.getState().tenant
            document.title = tenant?.name ? `BrewTracks | ${tenant.name}` : 'BrewTracks'
        }
        setTitle()
        return useTenantStore.subscribe(setTitle)
    }, [])
    return null
}

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <BrowserRouter>
            <QueryClientProvider client={queryClient}>
                <DocumentTitleSync />
                <App />
                <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
            </QueryClientProvider>
        </BrowserRouter>
    </StrictMode>,
)
