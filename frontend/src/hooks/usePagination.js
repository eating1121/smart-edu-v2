import { useState, useCallback } from 'react';

/**
 * Pagination state management hook.
 * Follows the API pagination spec (page starts at 1).
 */
export function usePagination(initialPage = 1, initialSize = 20) {
  const [pagination, setPagination] = useState({
    page: initialPage,
    size: initialSize,
    totalElements: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(false);

  const setPage = useCallback((page) => {
    setPagination((prev) => ({ ...prev, page }));
  }, []);

  const setSize = useCallback((size) => {
    setPagination((prev) => ({ ...prev, page: 1, size }));
  }, []);

  const setTotal = useCallback((totalElements, totalPages) => {
    setPagination((prev) => ({ ...prev, totalElements, totalPages }));
  }, []);

  const onTableChange = useCallback((pag) => {
    setPagination((prev) => ({
      ...prev,
      page: pag.current,
      size: pag.pageSize,
    }));
  }, []);

  const reset = useCallback(() => {
    setPagination({
      page: initialPage,
      size: initialSize,
      totalElements: 0,
      totalPages: 0,
    });
  }, [initialPage, initialSize]);

  return {
    pagination,
    loading,
    setLoading,
    setPage,
    setSize,
    setTotal,
    onTableChange,
    reset,
  };
}
