// src/hooks/useInfiniteScroll.js
import { useState, useEffect, useCallback } from "react";

const useInfiniteScroll = (callback, options = {}) => {
  const [isFetching, setIsFetching] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);

  const { threshold = 100, rootMargin = "0px" } = options;

  const handleScroll = useCallback(() => {
    if (
      window.innerHeight + document.documentElement.scrollTop + threshold <
        document.documentElement.offsetHeight ||
      isFetching ||
      !hasMore
    ) {
      return;
    }
    setIsFetching(true);
  }, [isFetching, hasMore, threshold]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  useEffect(() => {
    if (!isFetching) return;
    
    const fetchMore = async () => {
      try {
        await callback(page + 1);
        setPage(prev => prev + 1);
      } catch (error) {
        console.error("Error fetching more:", error);
        setHasMore(false);
      } finally {
        setIsFetching(false);
      }
    };

    fetchMore();
  }, [isFetching, callback, page]);

  return {
    isFetching,
    hasMore,
    page,
    setIsFetching,
    setHasMore,
    setPage,
  };
};

export default useInfiniteScroll;