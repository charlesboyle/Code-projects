import { useTreeStore } from '../../hooks/useTreeStore';
import { searchPersons, formatPersonName, formatDateRange, getInitials } from '../../lib/treeUtils';
import { useReactFlow } from '@xyflow/react';

export default function SearchPanel() {
  const tree = useTreeStore(s => s.tree);
  const searchQuery = useTreeStore(s => s.searchQuery);
  const setSearchQuery = useTreeStore(s => s.setSearchQuery);
  const selectPerson = useTreeStore(s => s.selectPerson);
  const selectedPersonId = useTreeStore(s => s.selectedPersonId);
  const { setCenter } = useReactFlow();

  if (!tree) return null;

  const results = searchPersons(tree.persons, searchQuery);
  const personCount = Object.keys(tree.persons).length;

  const handleSelect = (personId: string) => {
    selectPerson(personId);
    const person = tree.persons[personId];
    if (person?.position) {
      setCenter(person.position.x + 100, person.position.y + 50, { zoom: 1.2, duration: 500 });
    }
  };

  return (
    <div className="absolute top-14 left-4 z-10 w-64 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-h-[calc(100vh-120px)] flex flex-col">
      {/* Search input */}
      <div className="p-3 border-b border-gray-200 dark:border-gray-700">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search people..."
            className="w-full pl-10 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
          {searchQuery ? `${results.length} of ${personCount} people` : `${personCount} people`}
        </div>
      </div>

      {/* Results */}
      <div className="overflow-y-auto flex-1">
        {results.map(person => (
          <button
            key={person.id}
            onClick={() => handleSelect(person.id)}
            className={`
              w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors
              ${selectedPersonId === person.id ? 'bg-blue-50 dark:bg-blue-900/30' : ''}
            `}
          >
            {person.photoUrl ? (
              <img src={person.photoUrl} alt="" className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
            ) : (
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0
                ${person.gender === 'male' ? 'bg-blue-500' :
                  person.gender === 'female' ? 'bg-pink-500' :
                  person.gender === 'other' ? 'bg-purple-500' : 'bg-gray-500'}
              `}>
                {getInitials(person)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {formatPersonName(person)}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {formatDateRange(person)}
              </div>
            </div>
          </button>
        ))}
        {results.length === 0 && searchQuery && (
          <div className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">
            No results found
          </div>
        )}
      </div>
    </div>
  );
}
