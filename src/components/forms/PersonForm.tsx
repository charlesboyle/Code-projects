import { useState, useEffect, useRef } from 'react';
import { useTreeStore } from '../../hooks/useTreeStore';
import type { Person } from '../../types';

export default function PersonForm() {
  const showPersonForm = useTreeStore(s => s.showPersonForm);
  const editingPersonId = useTreeStore(s => s.editingPersonId);
  const tree = useTreeStore(s => s.tree);
  const addPerson = useTreeStore(s => s.addPerson);
  const updatePerson = useTreeStore(s => s.updatePerson);
  const removePerson = useTreeStore(s => s.removePerson);
  const setShowPersonForm = useTreeStore(s => s.setShowPersonForm);
  const selectedPersonId = useTreeStore(s => s.selectedPersonId);

  const existingPerson = editingPersonId && tree ? tree.persons[editingPersonId] : null;

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [deathDate, setDeathDate] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other' | ''>('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [addAsChild, setAddAsChild] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (existingPerson) {
      setFirstName(existingPerson.firstName);
      setLastName(existingPerson.lastName);
      setBirthDate(existingPerson.birthDate || '');
      setDeathDate(existingPerson.deathDate || '');
      setGender(existingPerson.gender || '');
      setPhotoUrl(existingPerson.photoUrl || '');
      setNotes(existingPerson.notes || '');
      setAddAsChild(false);
    } else {
      setFirstName('');
      setLastName('');
      setBirthDate('');
      setDeathDate('');
      setGender('');
      setPhotoUrl('');
      setNotes('');
      setAddAsChild(!!selectedPersonId);
    }
  }, [existingPerson, showPersonForm, selectedPersonId]);

  if (!showPersonForm) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('Photo must be under 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() && !lastName.trim()) return;

    const personData: Partial<Person> = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      birthDate: birthDate || undefined,
      deathDate: deathDate || undefined,
      gender: gender || undefined,
      photoUrl: photoUrl || undefined,
      notes: notes.trim() || undefined,
    };

    if (existingPerson) {
      updatePerson(existingPerson.id, personData);
    } else {
      const parentId = addAsChild && selectedPersonId ? selectedPersonId : undefined;
      addPerson(personData, parentId);
    }

    setShowPersonForm(false);
  };

  const handleDelete = () => {
    if (!existingPerson) return;
    if (confirm(`Remove ${firstName} ${lastName} from the tree? This will also remove all their relationships.`)) {
      removePerson(existingPerson.id);
      setShowPersonForm(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowPersonForm(false)}>
      <div
        className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {existingPerson ? 'Edit Person' : 'Add Person'}
            </h2>
            <button
              onClick={() => setShowPersonForm(false)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Photo */}
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0">
                {photoUrl ? (
                  <img src={photoUrl} alt="Photo" className="w-16 h-16 rounded-full object-cover border-2 border-gray-200 dark:border-gray-700" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-500 dark:text-gray-400">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                )}
              </div>
              <div className="flex-1 space-y-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                >
                  Upload Photo
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                {photoUrl && (
                  <button
                    type="button"
                    onClick={() => setPhotoUrl('')}
                    className="block text-sm text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            {/* Name */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  placeholder="First name"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  placeholder="Last name"
                />
              </div>
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gender</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setGender(gender === 'male' ? '' : 'male')}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all border ${
                    gender === 'male'
                      ? 'bg-blue-100 dark:bg-blue-900 border-blue-500 text-blue-700 dark:text-blue-300'
                      : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  Male
                </button>
                <button
                  type="button"
                  onClick={() => setGender(gender === 'female' ? '' : 'female')}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all border ${
                    gender === 'female'
                      ? 'bg-pink-100 dark:bg-pink-900 border-pink-500 text-pink-700 dark:text-pink-300'
                      : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  Female
                </button>
                <button
                  type="button"
                  onClick={() => setGender(gender === 'other' ? '' : 'other')}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all border ${
                    gender === 'other'
                      ? 'bg-purple-100 dark:bg-purple-900 border-purple-500 text-purple-700 dark:text-purple-300'
                      : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  Other
                </button>
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Birth Date</label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={e => setBirthDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Death Date</label>
                <input
                  type="date"
                  value={deathDate}
                  onChange={e => setDeathDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes</label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm resize-none"
                placeholder="Additional notes..."
              />
            </div>

            {/* Add as child option (when adding new person with selection) */}
            {!existingPerson && selectedPersonId && tree?.persons[selectedPersonId] && (
              <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <input
                  type="checkbox"
                  checked={addAsChild}
                  onChange={e => setAddAsChild(e.target.checked)}
                  className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500"
                />
                Add as child of {tree.persons[selectedPersonId].firstName || 'selected person'}
              </label>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-2">
              {existingPerson ? (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                >
                  Delete
                </button>
              ) : (
                <div />
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowPersonForm(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm"
                >
                  {existingPerson ? 'Save' : 'Add Person'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
