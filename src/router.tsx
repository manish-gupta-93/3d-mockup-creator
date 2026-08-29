import { createMemoryRouter } from 'react-router-dom';
import { EditorPage } from './pages/EditorPage';
import { BoardPage } from './pages/BoardPage';
import { AppShell } from './components/AppShell';

export const router = createMemoryRouter([
  {
    element: <AppShell />,
    children: [
      {
        path: '/',
        element: <EditorPage />,
      },
      {
        path: '/board',
        element: <BoardPage />,
      },
    ],
  },
]);
