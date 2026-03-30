import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './routes/HomePage';
import TreeEditorPage from './routes/TreeEditorPage';
import SharedTreePage from './routes/SharedTreePage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tree/:treeId" element={<TreeEditorPage />} />
        <Route path="/shared/:treeId" element={<SharedTreePage />} />
      </Routes>
    </BrowserRouter>
  );
}
