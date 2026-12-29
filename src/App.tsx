import { QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { AppLayout } from '@/components/app-layout'
import { ProtectedRoute } from '@/components/protected-route'
import { BracketPublicPage } from '@/featured/bracket-public'
import { GameHubPage } from '@/featured/game-hub'
import { JoinEditorPage } from '@/featured/join-editor'
import { LoginPage } from '@/featured/login'
import { MyTournamentsPage } from '@/featured/my-tournaments'
import { NotFoundPage } from '@/featured/not-found'
import { TournamentDetailPage } from '@/featured/tournament-detail'
import { TournamentListPage } from '@/featured/tournament-list'
import { UnauthorizedPage } from '@/featured/unauthorized'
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
      {
        path: '/unauthorized',
        element: <UnauthorizedPage />,
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: '/my-tournaments',
            element: <MyTournamentsPage />,
          },
          {
            path: '/invite/:token',
            element: <JoinEditorPage />,
          },
        ],
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
])

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
