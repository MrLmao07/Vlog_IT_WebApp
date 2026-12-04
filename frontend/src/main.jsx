import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'

import App from './App.jsx'
import Homepage from './pages/homepage/Homepage.jsx'
import VlogsPage from './pages/vlogs_page/VlogsPage.jsx'
import ViewVlog from './pages/view_vlog/ViewVlog.jsx'
import Profile from './pages/profile/Profile.jsx'
import PostVlog from './pages/post_vlog/PostVlog.jsx'
import SignIn from './pages/sign_in/SignIn.jsx'
import SignUp from './pages/sign_up/SignUp.jsx'

import ProtectedRoute from './security/ProtectedRoute.jsx'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: <Homepage />,
      },
      {
        path: 'vlogs',
        element: <VlogsPage />,
      },
      {
        path: 'vlogs/:id',
        element: <ViewVlog />,
      },
      {
        path: 'profile',
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        ),
      },
      {
        path: 'post-vlog',
        element: (
          <ProtectedRoute>
            <PostVlog />
          </ProtectedRoute>
        ),
      },
      {
        path: 'signin',
        element: <SignIn />,
      },
      {
        path: 'signup',
        element: <SignUp />,
      },
    ],
  },
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)