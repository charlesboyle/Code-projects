import TreeEditorPage from './TreeEditorPage';

// SharedTreePage uses the same component as TreeEditorPage
// The permission system handles read-only vs edit mode
export default function SharedTreePage() {
  return <TreeEditorPage />;
}
