import { createMemoryRouter } from 'react-router-dom';
import { EditorPage } from './pages/EditorPage';

export const router = createMemoryRouter([
  {
    path: '/',
    element: <EditorPage />,
  },
]);
