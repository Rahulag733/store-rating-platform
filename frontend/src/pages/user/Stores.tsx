import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { storesApi, ratingsApi } from '../../services/api';
import { Store, PaginationParams } from '../../types';
import Pagination from '../../components/Pagination';
import StarRating from '../../components/StarRating';
import toast from 'react-hot-toast';

export default function UserStores() {
  const queryClient = useQueryClient();
  const [params, setParams] = useState<PaginationParams>({ page: 1, limit: 10, sortBy: 'name', sortOrder: 'ASC' });
  const [searchName, setSearchName] = useState('');
  const [searchAddress, setSearchAddress] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['stores', params],
    queryFn: () => storesApi.getAll(params).then((res) => res.data),
  });

  const ratingMutation = useMutation({
    mutationFn: ({ storeId, value }: { storeId: string; value: number }) => ratingsApi.submit(storeId, value),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['stores'] }); toast.success('Rating submitted successfully'); },
    onError: () => toast.error('Failed to submit rating'),
  });

  const handleSearch = () => {
    setParams((prev) => ({ ...prev, name: searchName, address: searchAddress, page: 1 }));
  };

  const clearSearch = () => {
    setSearchName('');
    setSearchAddress('');
    setParams({ page: 1, limit: 10, sortBy: 'name', sortOrder: 'ASC' });
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Browse Stores</h1>
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input type="text" placeholder="Search by name..." value={searchName} onChange={(e) => setSearchName(e.target.value)} className="border rounded-md px-3 py-2" />
          <input type="text" placeholder="Search by address..." value={searchAddress} onChange={(e) => setSearchAddress(e.target.value)} className="border rounded-md px-3 py-2" />
          <div className="flex gap-2">
            <button onClick={handleSearch} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Search</button>
            <button onClick={clearSearch} className="px-4 py-2 border rounded-md hover:bg-gray-50">Clear</button>
          </div>
        </div>
      </div>
      {isLoading ? (
        <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.data.map((store: Store) => (
              <div key={store.id} className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-2">{store.name}</h3>
                <p className="text-gray-500 text-sm mb-4">{store.address || 'No address'}</p>
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm text-gray-500">Overall Rating</span>
                    <div className="flex items-center gap-1">
                      <StarRating rating={Math.round(store.averageRating || 0)} readonly size="sm" />
                      <span className="text-sm">({(store.averageRating || 0).toFixed(1)})</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Your Rating</span>
                    <StarRating rating={store.userRating || 0} onRatingChange={(value) => ratingMutation.mutate({ storeId: store.id, value })} size="sm" />
                  </div>
                </div>
              </div>
            ))}
          </div>
          {data?.data.length === 0 && <div className="text-center py-8 text-gray-500">No stores found</div>}
          {data?.meta && <Pagination currentPage={data.meta.page} totalPages={data.meta.totalPages} onPageChange={(page) => setParams((prev) => ({ ...prev, page }))} />}
        </>
      )}
    </div>
  );
}
