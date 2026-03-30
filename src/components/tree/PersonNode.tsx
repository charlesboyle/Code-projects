import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { Person } from '../../types';
import { formatPersonName, formatDateRange, getInitials } from '../../lib/treeUtils';
import { useTreeStore } from '../../hooks/useTreeStore';

type PersonNodeData = Person & { isSelected?: boolean };

function PersonNodeComponent({ data, id }: NodeProps) {
  const person = data as unknown as PersonNodeData;
  const permission = useTreeStore(s => s.permission);
  const startEditPerson = useTreeStore(s => s.startEditPerson);
  const selectPerson = useTreeStore(s => s.selectPerson);
  const selectedPersonId = useTreeStore(s => s.selectedPersonId);

  const isSelected = selectedPersonId === id;
  const canEdit = permission === 'owner' || permission === 'editor';

  const genderColor =
    person.gender === 'male' ? 'border-node-male' :
    person.gender === 'female' ? 'border-node-female' :
    person.gender === 'other' ? 'border-node-other' :
    'border-node-default';

  const genderBg =
    person.gender === 'male' ? 'bg-blue-50 dark:bg-blue-950' :
    person.gender === 'female' ? 'bg-pink-50 dark:bg-pink-950' :
    person.gender === 'other' ? 'bg-purple-50 dark:bg-purple-950' :
    'bg-gray-50 dark:bg-gray-800';

  return (
    <div
      className={`
        rounded-lg border-2 shadow-md cursor-pointer transition-all duration-200 w-[200px]
        ${genderColor} ${genderBg}
        ${isSelected ? 'ring-2 ring-blue-400 shadow-lg scale-105' : 'hover:shadow-lg hover:scale-[1.02]'}
        bg-white dark:bg-gray-900
      `}
      onClick={(e) => {
        e.stopPropagation();
        selectPerson(id);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        if (canEdit) startEditPerson(id);
      }}
    >
      <Handle type="target" position={Position.Top} className="!bg-gray-400 !w-3 !h-3 !border-2 !border-white dark:!border-gray-900" />
      <Handle type="source" position={Position.Bottom} className="!bg-gray-400 !w-3 !h-3 !border-2 !border-white dark:!border-gray-900" />
      <Handle
        type="source"
        position={Position.Right}
        id="spouse-right"
        className="!bg-amber-400 !w-2.5 !h-2.5 !border-2 !border-white dark:!border-gray-900"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="spouse-left"
        className="!bg-amber-400 !w-2.5 !h-2.5 !border-2 !border-white dark:!border-gray-900"
      />

      <div className="p-3 flex items-center gap-3">
        {/* Avatar */}
        <div className="flex-shrink-0">
          {person.photoUrl ? (
            <img
              src={person.photoUrl}
              alt={formatPersonName(person)}
              className="w-12 h-12 rounded-full object-cover border-2 border-white dark:border-gray-700 shadow-sm"
            />
          ) : (
            <div className={`
              w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-sm shadow-sm
              ${person.gender === 'male' ? 'bg-blue-500' :
                person.gender === 'female' ? 'bg-pink-500' :
                person.gender === 'other' ? 'bg-purple-500' : 'bg-gray-500'}
            `}>
              {getInitials(person)}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 text-left">
          <div className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">
            {formatPersonName(person)}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
            {formatDateRange(person)}
          </div>
          {person.notes && (
            <div className="text-xs text-gray-400 dark:text-gray-500 truncate mt-0.5 italic">
              {person.notes}
            </div>
          )}
        </div>

        {/* Edit icon */}
        {canEdit && (
          <button
            className="flex-shrink-0 text-gray-400 hover:text-blue-500 transition-colors p-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900"
            onClick={(e) => {
              e.stopPropagation();
              startEditPerson(id);
            }}
            title="Edit person"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

export default memo(PersonNodeComponent);
