'use client';

import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-geosearch/dist/geosearch.css';
import L from 'leaflet';
import { GeoSearchControl, OpenStreetMapProvider } from 'leaflet-geosearch';

// Fix for Leaflet marker icons in Next.js/React
const icon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

function SearchField({ onLocationSelect, setPosition }) {
    const map = useMap();

    useEffect(() => {
        const provider = new OpenStreetMapProvider();

        const searchControl = new GeoSearchControl({
            provider: provider,
            style: 'bar',
            showMarker: false, // We use our own marker
            keepResult: false,
        });

        map.addControl(searchControl);

        map.on('geosearch/showlocation', (result) => {
            const { x, y } = result.location;
            const newPos = { lat: y, lng: x };
            setPosition(newPos);
            onLocationSelect(newPos);
        });

        return () => {
            map.removeControl(searchControl);
            map.off('geosearch/showlocation');
        };
    }, [map, onLocationSelect, setPosition]);

    return null;
}

function LocationMarker({ position, setPosition, onLocationSelect }) {
    const map = useMapEvents({
        click(e) {
            setPosition(e.latlng);
            onLocationSelect(e.latlng);
            map.flyTo(e.latlng, map.getZoom());
        },
    });

    return position === null ? null : (
        <Marker position={position} icon={icon}></Marker>
    );
}

export default function LocationPicker({ initialPosition, onLocationSelect }) {
    // Default to Manila if no position
    const defaultCenter = { lat: 14.5995, lng: 120.9842 };
    const [position, setPosition] = useState(initialPosition || null);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) {
        return <div style={{ height: '300px', backgroundColor: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555' }}>Loading Map...</div>;
    }

    return (
        <>
            <style jsx global>{`
                .leaflet-control-geosearch form {
                    background: white;
                    color: black;
                    border: 1px solid #ccc;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.2);
                }
                .leaflet-control-geosearch form input {
                    color: black !important;
                    outline: none;
                }
                .leaflet-control-geosearch .results {
                    background: white;
                    border: 1px solid #ccc;
                    margin-top: 2px;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                    z-index: 10000; /* Ensure it's on top of everything */
                    max-height: 200px; /* Prevent it from being too long */
                    overflow-y: auto;
                }
                .leaflet-control-geosearch .results > * {
                    color: black !important;
                    border-bottom: 1px solid #eee;
                    padding: 8px;
                    cursor: pointer;
                    font-size: 14px;
                    background: white;
                    display: block; /* Ensure they take up space */
                }
                .leaflet-control-geosearch .results > *:hover {
                    background-color: #f0f0f0;
                    color: #000 !important;
                }
                .leaflet-control-geosearch .results.active {
                    padding: 0;
                    display: block; /* Ensure it shows */
                }
                /* Ensure marker icon is visible */
                .leaflet-marker-icon {
                    filter: drop-shadow(0 2px 2px rgba(0,0,0,0.3));
                }
            `}</style>
            {/* Added styling to map container specifically for z-indexing contexts */}
            <div style={{ height: '350px', width: '100%', borderRadius: '8px', overflow: 'visible', border: '1px solid #ccc', marginBottom: '1rem', position: 'relative', zIndex: 1, backgroundColor: '#f5f5f5' }}>
                <MapContainer
                    center={position || defaultCenter}
                    zoom={13}
                    style={{ height: '100%', width: '100%' }}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <SearchField onLocationSelect={onLocationSelect} setPosition={setPosition} />
                    <LocationMarker
                        position={position}
                        setPosition={setPosition}
                        onLocationSelect={onLocationSelect}
                    />
                </MapContainer>
            </div>
        </>
    );
}
