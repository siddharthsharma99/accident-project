import React, { useState, useContext } from "react";
import { AuthContext } from "../App";
import axios from "axios";
import { toast } from "sonner";
import Layout from "../components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { Activity, MapPin, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  return position === null ? null : (
    <Marker position={position}>
    </Marker>
  );
}

const AccidentDetection = () => {
  const { token, API } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState({ lat: 37.7749, lng: -122.4194 });
  const [formData, setFormData] = useState({
    speed: "",
    acceleration: "",
    impact: ""
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const speedArr = formData.speed.split(',').map(v => parseFloat(v.trim()));
      const accelArr = formData.acceleration.split(',').map(v => parseFloat(v.trim()));
      const impactArr = formData.impact.split(',').map(v => parseFloat(v.trim()));

      if (speedArr.length < 5 || accelArr.length < 5 || impactArr.length < 5) {
        toast.error("Please provide at least 5 data points for each parameter");
        setLoading(false);
        return;
      }

      const payload = {
        location: {
          lat: position.lat,
          lng: position.lng
        },
        time_series_data: {
          speed: speedArr,
          acceleration: accelArr,
          impact: impactArr
        }
      };

      const response = await axios.post(`${API}/accidents/detect`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success(`Accident detected! Severity: ${response.data.severity}`);
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Detection failed");
    } finally {
      setLoading(false);
    }
  };

  const generateSampleData = (severity) => {
    let speedData, accelData, impactData;

    if (severity === 'minor') {
      speedData = Array.from({ length: 10 }, () => (Math.random() * 30 + 10).toFixed(1)).join(', ');
      accelData = Array.from({ length: 10 }, () => (Math.random() * 4 - 2).toFixed(1)).join(', ');
      impactData = Array.from({ length: 10 }, () => (Math.random() * 25 + 5).toFixed(1)).join(', ');
    } else if (severity === 'serious') {
      speedData = Array.from({ length: 10 }, () => (Math.random() * 40 + 40).toFixed(1)).join(', ');
      accelData = Array.from({ length: 10 }, () => (Math.random() * 6 - 4).toFixed(1)).join(', ');
      impactData = Array.from({ length: 10 }, () => (Math.random() * 40 + 30).toFixed(1)).join(', ');
    } else {
      speedData = Array.from({ length: 10 }, () => (Math.random() * 50 + 90).toFixed(1)).join(', ');
      accelData = Array.from({ length: 10 }, () => (Math.random() * 5 - 10).toFixed(1)).join(', ');
      impactData = Array.from({ length: 10 }, () => (Math.random() * 30 + 70).toFixed(1)).join(', ');
    }

    setFormData({
      speed: speedData,
      acceleration: accelData,
      impact: impactData
    });

    toast.info(`Sample ${severity} accident data generated`);
  };

  return (
    <Layout>
      <div className="p-8" data-testid="accident-detection-page">
        <div className="mb-8">
          <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
            <Activity className="text-red-600" size={40} />
            Accident Detection System
          </h1>
          <p className="text-slate-600">Input time-series data for LSTM analysis and AI reasoning</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <div className="card-tactical p-6" data-testid="detection-form">
            <h2 className="text-2xl font-bold mb-4 border-b border-slate-100 pb-3">TIME-SERIES DATA INPUT</h2>

            <div className="mb-6">
              <p className="text-sm text-slate-600 mb-3">Generate sample data for testing:</p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => generateSampleData('minor')}
                  data-testid="btn-sample-minor"
                >
                  Minor Sample
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => generateSampleData('serious')}
                  data-testid="btn-sample-serious"
                >
                  Serious Sample
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => generateSampleData('critical')}
                  data-testid="btn-sample-critical"
                >
                  Critical Sample
                </Button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="speed" className="font-semibold flex items-center gap-2">
                  <Zap size={16} /> Speed Data (km/h)
                </Label>
                <Textarea
                  id="speed"
                  placeholder="Enter comma-separated values (e.g., 45.2, 48.5, 52.0, 55.3, 58.7, 62.1, 65.0, 67.8, 70.2, 72.5)"
                  className="input-tactical mt-2 mono text-sm"
                  value={formData.speed}
                  onChange={(e) => setFormData({ ...formData, speed: e.target.value })}
                  rows={3}
                  required
                  data-testid="input-speed"
                />
                <p className="text-xs text-slate-500 mt-1">Minimum 5 data points required</p>
              </div>

              <div>
                <Label htmlFor="acceleration" className="font-semibold flex items-center gap-2">
                  <Zap size={16} /> Acceleration Data (m/s²)
                </Label>
                <Textarea
                  id="acceleration"
                  placeholder="Enter comma-separated values (e.g., 2.5, 1.8, 0.5, -1.2, -3.5, -5.8, -7.2, -8.9, -9.5, -10.0)"
                  className="input-tactical mt-2 mono text-sm"
                  value={formData.acceleration}
                  onChange={(e) => setFormData({ ...formData, acceleration: e.target.value })}
                  rows={3}
                  required
                  data-testid="input-acceleration"
                />
                <p className="text-xs text-slate-500 mt-1">Minimum 5 data points required</p>
              </div>

              <div>
                <Label htmlFor="impact" className="font-semibold flex items-center gap-2">
                  <Zap size={16} /> Impact Force (G)
                </Label>
                <Textarea
                  id="impact"
                  placeholder="Enter comma-separated values (e.g., 15.2, 18.5, 22.3, 28.7, 35.5, 42.8, 50.2, 58.9, 65.3, 72.0)"
                  className="input-tactical mt-2 mono text-sm"
                  value={formData.impact}
                  onChange={(e) => setFormData({ ...formData, impact: e.target.value })}
                  rows={3}
                  required
                  data-testid="input-impact"
                />
                <p className="text-xs text-slate-500 mt-1">Minimum 5 data points required</p>
              </div>

              <Button
                type="submit"
                className="btn-destructive w-full text-lg"
                disabled={loading}
                data-testid="btn-submit-detection"
              >
                {loading ? "Analyzing..." : "🚨 Run Detection Analysis"}
              </Button>
            </form>
          </div>

          {/* Map Section */}
          <div className="card-tactical p-6" data-testid="location-panel">
            <h2 className="text-2xl font-bold mb-4 border-b border-slate-100 pb-3 flex items-center gap-2">
              <MapPin size={24} /> ACCIDENT LOCATION
            </h2>

            <div className="mb-4">
              <Label className="font-semibold mb-2 block">Click on map to set location</Label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-slate-600">Latitude</Label>
                  <Input
                    type="number"
                    step="0.0001"
                    value={position.lat}
                    onChange={(e) => setPosition({ ...position, lat: parseFloat(e.target.value) })}
                    className="input-tactical mono text-sm"
                    data-testid="input-latitude"
                  />
                </div>
                <div>
                  <Label className="text-xs text-slate-600">Longitude</Label>
                  <Input
                    type="number"
                    step="0.0001"
                    value={position.lng}
                    onChange={(e) => setPosition({ ...position, lng: parseFloat(e.target.value) })}
                    className="input-tactical mono text-sm"
                    data-testid="input-longitude"
                  />
                </div>
              </div>
            </div>

            <MapContainer
              center={[position.lat, position.lng]}
              zoom={13}
              style={{ height: "400px", width: "100%" }}
              data-testid="location-map"
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap contributors'
              />
              <LocationMarker position={position} setPosition={setPosition} />
            </MapContainer>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AccidentDetection;