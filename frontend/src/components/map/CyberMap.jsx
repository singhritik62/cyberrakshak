import React, { useEffect, useState } from 'react';
import Map, { Marker, Popup, Source, Layer } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import axios from 'axios';

const MAPBOX_TOKEN = 'pk.eyJ1IjoieGdob3VsNjIiLCJhIjoiY21tanY1NTl2MWYxNDJyczZza3R3ZmRpYSJ9.wsNr8UnzUfgC1OdSdhEYDA'; // Replace with actual token

const CyberMap = () => {
  const [threats, setThreats] = useState([]);
  const [reports, setReports] = useState([]);
  const [heatmap, setHeatmap] = useState([]);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [viewState, setViewState] = useState({
    longitude: 78.9629, // Center of India
    latitude: 20.5937,
    zoom: 4
  });

  useEffect(() => {
    fetchMapData();
  }, []);

  const fetchMapData = async () => {
    try {
      const response = await axios.get('http://localhost:5003/api/stats/map');
      setThreats(response.data.threats || []);
      setReports(response.data.reports || []);
      setHeatmap(response.data.heatmap || []);
    } catch (error) {
      console.error('Error fetching map data:', error);
    }
  };

  const getThreatColor = (severity) => {
    switch (severity) {
      case 'critical': return '#ef4444';
      case 'high': return '#f97316';
      case 'medium': return '#eab308';
      case 'low': return '#22c55e';
      default: return '#6b7280';
    }
  };

  const heatmapLayer = {
    id: 'heatmap',
    type: 'heatmap',
    source: 'heatmap-data',
    paint: {
      'heatmap-weight': [
        'interpolate',
        ['linear'],
        ['get', 'count'],
        0, 0,
        100, 1
      ],
      'heatmap-intensity': [
        'interpolate',
        ['linear'],
        ['zoom'],
        0, 1,
        9, 3
      ],
      'heatmap-color': [
        'interpolate',
        ['linear'],
        ['heatmap-density'],
        0, 'rgba(34,197,94,0)',
        0.2, 'rgba(34,197,94,0.2)',
        0.4, 'rgba(251,191,36,0.4)',
        0.6, 'rgba(249,115,22,0.6)',
        0.8, 'rgba(239,68,68,0.8)',
        1, 'rgba(239,68,68,1)'
      ],
      'heatmap-radius': [
        'interpolate',
        ['linear'],
        ['zoom'],
        0, 2,
        9, 20
      ],
      'heatmap-opacity': 0.7
    }
  };

  return (
    <div className="w-full h-full relative">
      <Map
        {...viewState}
        onMove={evt => setViewState(evt.viewState)}
        style={{ width: '100%', height: '100%' }}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        mapboxAccessToken={MAPBOX_TOKEN}
        interactiveLayerIds={['heatmap']}
        onClick={(e) => {
          if (e.features && e.features.length > 0) {
            setSelectedPoint(e.features[0]);
          } else {
            setSelectedPoint(null);
          }
        }}
      >
        {/* Heatmap Layer */}
        <Source id="heatmap-data" type="geojson" data={{
          type: 'FeatureCollection',
          features: heatmap.map(state => ({
            type: 'Feature',
            properties: { count: state.count, state: state.state },
            geometry: {
              type: 'Point',
              coordinates: getStateCoordinates(state.state)
            }
          }))
        }}>
          <Layer {...heatmapLayer} />
        </Source>

        {/* Threat Markers */}
        {threats.map((threat) => (
          threat.location?.coordinates && (
            <Marker
              key={threat._id}
              longitude={threat.location.coordinates.lng}
              latitude={threat.location.coordinates.lat}
              onClick={e => {
                e.originalEvent.stopPropagation();
                setSelectedPoint(threat);
              }}
            >
              <div
                className="w-4 h-4 rounded-full border-2 border-white shadow-lg cursor-pointer"
                style={{ backgroundColor: getThreatColor(threat.severity) }}
              />
            </Marker>
          )
        ))}

        {/* Report Markers */}
        {reports.map((report) => (
          report.location?.coordinates && (
            <Marker
              key={report._id}
              longitude={report.location.coordinates.lng}
              latitude={report.location.coordinates.lat}
              onClick={e => {
                e.originalEvent.stopPropagation();
                setSelectedPoint(report);
              }}
            >
              <div className="w-3 h-3 bg-blue-500 rounded-full border border-white shadow-lg cursor-pointer" />
            </Marker>
          )
        ))}

        {/* Popup */}
        {selectedPoint && (
          <Popup
            longitude={selectedPoint.location?.coordinates?.lng || selectedPoint.geometry?.coordinates[0]}
            latitude={selectedPoint.location?.coordinates?.lat || selectedPoint.geometry?.coordinates[1]}
            onClose={() => setSelectedPoint(null)}
            className="cyber-popup"
          >
            <div className="p-2">
              <h3 className="font-bold text-green-400">
                {selectedPoint.title || selectedPoint.properties?.state || 'Location'}
              </h3>
              <p className="text-sm text-gray-300">
                {selectedPoint.type || selectedPoint.description || `Reports: ${selectedPoint.properties?.count || 0}`}
              </p>
              {selectedPoint.severity && (
                <span className={`text-xs px-2 py-1 rounded ${
                  selectedPoint.severity === 'critical' ? 'bg-red-600' :
                  selectedPoint.severity === 'high' ? 'bg-orange-600' :
                  selectedPoint.severity === 'medium' ? 'bg-yellow-600' : 'bg-green-600'
                }`}>
                  {selectedPoint.severity}
                </span>
              )}
            </div>
          </Popup>
        )}
      </Map>

      {/* Legend */}
      <div className="absolute top-4 right-4 glass p-3 rounded-lg">
        <h4 className="text-green-400 font-bold mb-2">Legend</h4>
        <div className="space-y-1 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span>Critical Threats</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
            <span>High Threats</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>User Reports</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-2 bg-gradient-to-r from-green-400 to-red-500 rounded"></div>
            <span>Risk Heatmap</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper function to get approximate coordinates for Indian states
const getStateCoordinates = (state) => {
  const coords = {
    'Maharashtra': [75.7139, 19.7515],
    'Uttar Pradesh': [80.9462, 26.8467],
    'Bihar': [85.3131, 25.0961],
    'West Bengal': [87.8550, 22.9868],
    'Madhya Pradesh': [78.6569, 22.9734],
    'Tamil Nadu': [78.6569, 11.1271],
    'Rajasthan': [74.2179, 27.0238],
    'Karnataka': [75.7139, 15.3173],
    'Gujarat': [71.1924, 22.2587],
    'Andhra Pradesh': [79.7400, 15.9129]
  };
  return coords[state] || [78.9629, 20.5937]; // Default to center of India
};

export default CyberMap;