import React from 'react';

interface FilterBarProps {
  filters: { name?: string; email?: string; address?: string; role?: string };
  onFilterChange: (key: string, value: string) => void;
  onClear: () => void;
  showRoleFilter?: boolean;
}

export default function FilterBar({ filters, onFilterChange, onClear, showRoleFilter = false }: FilterBarProps) {
  return (
    <div className="bg-white p-4 rounded-lg shadow mb-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <input
          type="text"
          placeholder="Filter by name..."
          value={filters.name || ''}
          onChange={(e) => onFilterChange('name', e.target.value)}
          className="border rounded-md px-3 py-2"
        />
        <input
          type="text"
          placeholder="Filter by email..."
          value={filters.email || ''}
          onChange={(e) => onFilterChange('email', e.target.value)}
          className="border rounded-md px-3 py-2"
        />
        <input
          type="text"
          placeholder="Filter by address..."
          value={filters.address || ''}
          onChange={(e) => onFilterChange('address', e.target.value)}
          className="border rounded-md px-3 py-2"
        />
        {showRoleFilter && (
          <select
            value={filters.role || ''}
            onChange={(e) => onFilterChange('role', e.target.value)}
            className="border rounded-md px-3 py-2"
          >
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="normal_user">Normal User</option>
            <option value="store_owner">Store Owner</option>
          </select>
        )}
      </div>
      <button onClick={onClear} className="mt-3 text-sm text-blue-600 hover:text-blue-800">
        Clear Filters
      </button>
    </div>
  );
}
