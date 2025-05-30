import { useEffect } from 'react';
import { useURLSync } from '../hooks/useSearch';
import { useSearch } from '../context/SearchContext';

const SearchInitializer = ({ children }) => {
  const { initializeSearch } = useSearch();
  
  // Initialize search data (categories and price range) on mount
  useEffect(() => {
    initializeSearch();
  }, [initializeSearch]);
  
  // Initialize URL sync once at the app level
  useURLSync();
  
  return children;
};

export default SearchInitializer;
