import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../App";
import axios from "axios";
import { toast } from "sonner";
import Layout from "../components/Layout";
import { AlertTriangle, TrendingUp, ShieldAlert, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const UserDashboard = () => {
  const { token, API, user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [recentAccidents, setRecentAccidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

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
      setRecentAccidents(accidentsRes.data.slice(0, 5));
    } catch (error) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Layout><div className="p-8">Loading...</div></Layout>;
  }

  return (
    <Layout>
      <div className="p-8" data-testid="user-dashboard">
        <div className="mb-8">
          <h1 className="text-4xl font-black mb-2">Welcome, {user?.name}</h1>
          <p className="text-slate-600">Your personal accident monitoring dashboard</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card-tactical p-6 stat-card" data-testid="stat-total-accidents">
            <div className="flex items-center justify-between mb-4">
              <ShieldAlert className="text-slate-900" size={24} />
              <span className="text-3xl font-black">{stats?.total_accidents || 0}</span>
            </div>
            <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Total Accidents</p>
          </div>

          <div className="card-tactical p-6 stat-card" data-testid="stat-critical">
            <div className="flex items-center justify-between mb-4">
              <AlertTriangle className="text-red-600" size={24} />
              <span className="text-3xl font-black text-red-600">{stats?.critical || 0}</span>
            </div>
            <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Critical</p>
          </div>

          <div className="card-tactical p-6 stat-card" data-testid="stat-serious">
            <div className="flex items-center justify-between mb-4">
              <TrendingUp className="text-amber-500" size={24} />
              <span className="text-3xl font-black text-amber-500">{stats?.serious || 0}</span>
            </div>
            <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Serious</p>
          </div>

          <div className="card-tactical p-6 stat-card" data-testid="stat-alerts">
            <div className="flex items-center justify-between mb-4">
              <Bell className="text-teal-600" size={24} />
              <span className="text-3xl font-black">{stats?.total_alerts || 0}</span>
            </div>
            <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Alerts Sent</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card-tactical p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-4">
            <Button
              onClick={() => navigate("/detect")}
              className="btn-primary"
              data-testid="btn-report-accident"
            >
              Report New Accident
            </Button>
            <Button
              onClick={() => navigate("/contacts")}
              variant="outline"
              data-testid="btn-manage-contacts"
            >
              Manage Emergency Contacts
            </Button>
            <Button
              onClick={() => navigate("/alerts")}
              variant="outline"
              data-testid="btn-view-alerts"
            >
              View All Alerts
            </Button>
          </div>
        </div>

        {/* Recent Accidents */}
        <div className="card-tactical p-6">
          <h2 className="text-2xl font-bold mb-4">Recent Accident Events</h2>
          {recentAccidents.length === 0 ? (
            <p className="text-slate-600">No accidents recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full data-table" data-testid="recent-accidents-table">
                <thead>
                  <tr>
                    <th className="text-left p-3">Date/Time</th>
                    <th className="text-left p-3">Location</th>
                    <th className="text-left p-3">Severity</th>
                    <th className="text-left p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAccidents.map((accident) => (
                    <tr key={accident.id} data-testid={`accident-row-${accident.id}`}>
                      <td className="p-3 mono text-sm">
                        {new Date(accident.created_at).toLocaleString()}
                      </td>
                      <td className="p-3 text-sm">
                        Lat: {accident.location.lat?.toFixed(4)}, Lng: {accident.location.lng?.toFixed(4)}
                      </td>
                      <td className="p-3">
                        <span className={`severity-badge-${accident.severity.toLowerCase()}`}>
                          {accident.severity}
                        </span>
                      </td>
                      <td className="p-3 text-sm capitalize">{accident.status}</td>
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

export default UserDashboard;