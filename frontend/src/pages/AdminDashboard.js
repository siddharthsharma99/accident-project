import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../App";
import axios from "axios";
import { toast } from "sonner";
import Layout from "../components/Layout";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { AlertTriangle, TrendingUp, Bell, Filter, Activity } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const AdminDashboard = () => {
  const { token, API, user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [accidents, setAccidents] = useState([]);
  const [filteredAccidents, setFilteredAccidents] = useState([]);
  const [severityFilter, setSeverityFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (severityFilter === "all") {
      setFilteredAccidents(accidents);
    } else {
      setFilteredAccidents(accidents.filter(acc => acc.severity === severityFilter));
    }
  }, [severityFilter, accidents]);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, accidentsRes] = await Promise.all([
        axios.get(`${API}/dashboard/stats`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API}/accidents`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setStats(statsRes.data);
      setAccidents(accidentsRes.data);
      setFilteredAccidents(accidentsRes.data);
    } catch (error) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Layout><div className="p-8">Loading admin dashboard...</div></Layout>;
  }

  return (
    <Layout>
      <div className="p-8" data-testid="admin-dashboard">
        <div className="mb-8">
          <h1 className="text-4xl font-black mb-2">Admin Command Center</h1>
          <p className="text-slate-600">System-wide accident monitoring and emergency response coordination</p>
        </div>

        {/* Bento Grid Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card-tactical p-6 stat-card" data-testid="admin-stat-total">
            <div className="flex items-center justify-between mb-4">
              <Activity className="text-slate-900" size={28} />
              <span className="text-4xl font-black">{stats?.total_accidents || 0}</span>
            </div>
            <p className="text-sm font-bold text-slate-600 uppercase tracking-wider">Total Incidents</p>
          </div>

          <div className="card-tactical p-6 stat-card" data-testid="admin-stat-critical">
            <div className="flex items-center justify-between mb-4">
              <AlertTriangle className="text-red-600" size={28} />
              <span className="text-4xl font-black text-red-600">{stats?.critical || 0}</span>
            </div>
            <p className="text-sm font-bold text-slate-600 uppercase tracking-wider">Critical</p>
          </div>

          <div className="card-tactical p-6 stat-card" data-testid="admin-stat-serious">
            <div className="flex items-center justify-between mb-4">
              <TrendingUp className="text-amber-500" size={28} />
              <span className="text-4xl font-black text-amber-500">{stats?.serious || 0}</span>
            </div>
            <p className="text-sm font-bold text-slate-600 uppercase tracking-wider">Serious</p>
          </div>

          <div className="card-tactical p-6 stat-card" data-testid="admin-stat-alerts">
            <div className="flex items-center justify-between mb-4">
              <Bell className="text-teal-600" size={28} />
              <span className="text-4xl font-black">{stats?.total_alerts || 0}</span>
            </div>
            <p className="text-sm font-bold text-slate-600 uppercase tracking-wider">Alerts Sent</p>
          </div>
        </div>

        {/* Map Visualization */}
        {accidents.length > 0 && (
          <div className="card-tactical p-6 mb-8" data-testid="accident-map-panel">
            <h2 className="text-2xl font-bold mb-4 border-b border-slate-100 pb-3">ACCIDENT LOCATION MAP</h2>
            <MapContainer
              center={[accidents[0]?.location.lat || 37.7749, accidents[0]?.location.lng || -122.4194]}
              zoom={10}
              style={{ height: "400px", width: "100%" }}
              data-testid="accident-map"
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap contributors'
              />
              {accidents.map((acc) => (
                acc.location.lat && acc.location.lng && (
                  <Marker key={acc.id} position={[acc.location.lat, acc.location.lng]}>
                    <Popup>
                      <strong>{acc.severity} Accident</strong><br />
                      {new Date(acc.created_at).toLocaleString()}
                    </Popup>
                  </Marker>
                )
              ))}
            </MapContainer>
          </div>
        )}

        {/* Accident Records Table */}
        <div className="card-tactical p-6">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <h2 className="text-2xl font-bold">ALL ACCIDENT RECORDS</h2>
            <div className="flex items-center gap-2">
              <Filter size={20} />
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger className="w-[180px]" data-testid="severity-filter">
                  <SelectValue placeholder="Filter by severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="Critical">Critical</SelectItem>
                  <SelectItem value="Serious">Serious</SelectItem>
                  <SelectItem value="Minor">Minor</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {filteredAccidents.length === 0 ? (
            <p className="text-slate-600">No accidents found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full data-table" data-testid="accidents-table">
                <thead>
                  <tr>
                    <th className="text-left p-3">Timestamp</th>
                    <th className="text-left p-3">User ID</th>
                    <th className="text-left p-3">Location</th>
                    <th className="text-left p-3">Severity</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-left p-3">AI Reasoning</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAccidents.map((accident) => (
                    <tr key={accident.id} data-testid={`accident-row-${accident.id}`}>
                      <td className="p-3 mono text-xs">
                        {new Date(accident.created_at).toLocaleString()}
                      </td>
                      <td className="p-3 mono text-xs truncate max-w-[100px]">
                        {accident.user_id.substring(0, 8)}...
                      </td>
                      <td className="p-3 text-xs">
                        {accident.location.lat?.toFixed(4)}, {accident.location.lng?.toFixed(4)}
                      </td>
                      <td className="p-3">
                        <span className={`severity-badge-${accident.severity.toLowerCase()}`}>
                          {accident.severity}
                        </span>
                      </td>
                      <td className="p-3 text-xs capitalize">{accident.status}</td>
                      <td className="p-3 text-xs max-w-xs truncate">
                        {accident.ai_reasoning?.substring(0, 100)}...
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;