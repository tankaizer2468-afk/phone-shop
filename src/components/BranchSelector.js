'use client';

import { useState } from 'react';
import { OpenStreetMapProvider } from 'leaflet-geosearch';

export default function BranchSelector({ initialValue, onBranchSelect }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [selectedBranch, setSelectedBranch] = useState(initialValue || null);

    const handleSearch = async () => {
        if (!query.trim()) return;

        setIsSearching(true);
        try {
            const provider = new OpenStreetMapProvider();
            // Prepend "LBC" to ensure we find LBC branches
            const searchResults = await provider.search({ query: `LBC ${query} Philippines` });
            setResults(searchResults);
        } catch (error) {
            console.error("Search error:", error);
        } finally {
            setIsSearching(false);
        }
    };

    const handleSelect = (result) => {
        const branchData = {
            label: result.label,
            lat: result.y,
            lng: result.x
        };
        setSelectedBranch(branchData);
        onBranchSelect(branchData);
        setResults([]); // Clear results after selection
        setQuery(''); // Clear query
    };

    const handleClear = () => {
        setSelectedBranch(null);
        onBranchSelect(null);
    };

    return (
        <div style={{ marginBottom: '1rem' }}>
            {selectedBranch ? (
                <div style={{
                    padding: '1rem',
                    backgroundColor: '#e8f5e9',
                    border: '1px solid #c8e6c9',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    <div>
                        <strong style={{ color: '#2e7d32', display: 'block', marginBottom: '0.25rem' }}>✅ Selected Branch:</strong>
                        <span style={{ color: '#1b5e20' }}>{selectedBranch.label}</span>
                    </div>
                    <button
                        onClick={handleClear}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: '#d32f2f',
                            cursor: 'pointer',
                            padding: '0.5rem',
                            fontWeight: 'bold'
                        }}
                    >
                        Change
                    </button>
                </div>
            ) : (
                <>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Enter City or Area (e.g., Imus Cavite)"
                            style={{
                                flex: 1,
                                padding: '0.75rem',
                                border: '1px solid #ccc',
                                borderRadius: '4px',
                                fontSize: '1rem'
                            }}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        />
                        <button
                            onClick={handleSearch}
                            disabled={isSearching}
                            style={{
                                padding: '0.75rem 1.5rem',
                                backgroundColor: 'var(--brand-green)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontWeight: 'bold'
                            }}
                        >
                            {isSearching ? 'Searching...' : 'Search'}
                        </button>
                    </div>

                    {results.length > 0 && (
                        <div style={{
                            marginTop: '0.5rem',
                            border: '1px solid #eee',
                            borderRadius: '4px',
                            maxHeight: '250px',
                            overflowY: 'auto',
                            backgroundColor: 'white',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                        }}>
                            {results.map((result, index) => (
                                <div
                                    key={index}
                                    onClick={() => handleSelect(result)}
                                    style={{
                                        padding: '0.75rem',
                                        borderBottom: '1px solid #eee',
                                        cursor: 'pointer',
                                        transition: 'background-color 0.2s',
                                        color: '#333'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    {result.label}
                                </div>
                            ))}
                        </div>
                    )}

                    {results.length === 0 && !isSearching && query && (
                        <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#666' }}>
                            Search for your city to see LBC branches.
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
