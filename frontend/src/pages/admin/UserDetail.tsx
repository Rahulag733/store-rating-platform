import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { usersApi } from '../../services/api';
import StarRating from '../../components/StarRating';

export default function AdminUserDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: user, isLoading } = useQuery({
    queryKey: ['user', id],
    queryFn: () => usersApi.getOne(id!).then((res) => res.data),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) return <div>User not found</div>;

  const storeRating = user.store?.ratings?.length
    ? user.store.ratings.reduce((sum, r) => sum + r.value, 0) / user.store.ratings.length
    : 0;

  return (
    <div>
      <div className="mb-4">
        <Link to="/admin/users" className="text-blue-600 hover:text-blue-800">← Back to Users</Link>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold mb-6">User Details</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-500">Name</label>
            <p className="text-lg">{user.name}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Email</label>
            <p className="text-lg">{user.email}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Address</label>
            <p className="text-lg">{user.address || '-'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Role</label>
            <span className={`px-3 py-1 rounded text-sm font-medium ${
              user.role === 'admin' ? 'bg-red-100 text-red-800'
              : user.role === 'store_owner' ? 'bg-green-100 text-green-800'
              : 'bg-blue-100 text-blue-800'
            }`}>
              {user.role.replace('_', ' ')}
            </span>
          </div>
          {user.role === 'store_owner' && user.store && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-500">Store Name</label>
                <p className="text-lg">{user.store.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Store Rating</label>
                <div className="flex items-center gap-2">
                  <StarRating rating={Math.round(storeRating)} readonly />
                  <span className="text-lg">({storeRating.toFixed(1)})</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
