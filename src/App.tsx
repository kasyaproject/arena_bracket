import { QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import { AppLayout } from '@/components/app-layout'
import { ProtectedRoute } from '@/components/protected-route'
import { BracketPublicPage } from '@/featured/bracket-public'
import { GameHubPage } from '@/featured/game-hub'
import { LoginPage } from '@/featured/login'
import { TournamentDetailPage } from '@/featured/tournament-detail'
import { TournamentListPage } from '@/featured/tournament-list'
import { queryClient } from '@/lib/query-client'

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/b/:slug',
    element: <BracketPublicPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: '/',
            element: <GameHubPage />,
          },
          {
            path: '/games/:gameId',
            element: <TournamentListPage />,
          },
          {
            path: '/tournaments/:id',
            element: <TournamentDetailPage />,
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
