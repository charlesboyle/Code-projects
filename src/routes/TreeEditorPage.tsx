import { useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ReactFlowProvider } from '@xyflow/react';
import FamilyTreeCanvas from '../components/tree/FamilyTreeCanvas';
import TreeToolbar from '../components/tree/TreeToolbar';
import SearchPanel from '../components/tree/SearchPanel';
import PersonForm from '../components/forms/PersonForm';
import ShareDialog from '../components/forms/ShareDialog';
import { useTreeStore } from '../hooks/useTreeStore';

export default function TreeEditorPage() {
  const { treeId } = useParams<{ treeId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const loadTree = useTreeStore(s => s.loadTree);
  const tree = useTreeStore(s => s.tree);
  const darkMode = useTreeStore(s => s.darkMode);

  useEffect(() => {
    if (!treeId) {
      navigate('/');
      return;
    }
    const token = searchParams.get('token') || undefined;
    const success = loadTree(treeId, token);
    if (!success) {
      navigate('/');
    }
  }, [treeId]);

  if (!tree) return null;

  return (
    <div className={`h-screen flex flex-col ${darkMode ? 'dark' : ''}`}>
      <ReactFlowProvider>
        <TreeToolbar />
        <div className="flex-1 relative bg-tree-bg dark:bg-tree-bg-dark">
          <FamilyTreeCanvas />
          <SearchPanel />
        </div>
        <PersonForm />
        <ShareDialog />
      </ReactFlowProvider>
    </div>
  );
}
