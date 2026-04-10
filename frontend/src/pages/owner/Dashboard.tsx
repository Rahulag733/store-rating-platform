import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { storesApi } from '../../services/api';
import StarRating from '../../components/StarRating';
import DataTable from '../../components/DataTable';
import { Rating } from '../../types';

export default function OwnerDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['myStoreRatings'],
    queryFn: () => storesApi.getMyStoreRatings().then((res) => res.data),
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!data?.store) {
    return <div className="text-center py-8 text-gray-500">No store assigned to your account.</div>;
  }

  const columns = [
    { key: 'user', label: 'User Name', render: (rating: Rating) => rating.user?.name || '-' },
    { key: 'email', label: 'User Email', render: (rating: Rating) => rating.user?.email || '-' },
    { key: 'rating', label: 'Rating', render: (rating: Rating) => <StarRating rating={rating.value} readonly size="sm" /> },
    { key: 'createdAt', label: 'Date', render: (rating: Rating) => new Date(rating.createdAt).toLocaleDateString() },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Store Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-2">{data.store.name}</h2>
          <p className="text-gray-500">Your Store</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-3">
            <StarRating rating={Math.round(data.store.averageRating || 0)} readonly />
            <span className="text-2xl font-bold">{(data.store.averageRating || 0).toFixed(1)}</span>
          </div>
          <p className="text-gray-500 mt-1">Average Rating ({data.ratings?.length || 0} reviews)</p>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b"><h2 className="text-lg font-semibold">User Ratings</h2></div>
        <DataTable columns={columns} data={data.ratings || []} isLoading={false} />
      </div>
    </div>
  );
}
