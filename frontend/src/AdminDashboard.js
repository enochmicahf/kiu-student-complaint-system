import React, { useEffect, useState } from 'react';
import api from './api';

const AdminDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    fetchComplaints();
    fetchSummary();
  }, []);

  const fetchComplaints = async () => {
    const res = await api.get('/complaints');
    setComplaints(res.data);
  };

  const fetchSummary = async () => {
    const res = await api.get('/reports/summary');
    setSummary(res.data);
  };

  const updateStatus = async (id, status) => {
    await api.patch(`/complaints/${id}/status`, { status });
    fetchComplaints();
    fetchSummary();
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded shadow-md border-t-4 border-blue-600">
            <h3 className="text-gray-500 uppercase text-sm font-bold">Total Complaints</h3>
            <p className="text-3xl font-bold">{summary.total}</p>
          </div>
          {summary.byStatus.map(s => (
            <div key={s.status} className="bg-white p-6 rounded shadow-md border-t-4 border-green-600">
              <h3 className="text-gray-500 uppercase text-sm font-bold">{s.status}</h3>
              <p className="text-3xl font-bold">{s.count}</p>
            </div>
          ))}
          <div className="bg-white p-6 rounded shadow-md border-t-4 border-orange-500">
            <h3 className="text-gray-500 uppercase text-sm font-bold">Avg Response Time</h3>
            <p className="text-3xl font-bold">{summary.avgResponseTime}h</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded shadow-md overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4">Student</th>
              <th className="p-4">Category</th>
              <th className="p-4">Title</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {complaints.map(c => (
              <tr key={c.id} className="border-b">
                <td className="p-4">{c.student_name}</td>
                <td className="p-4">{c.category_name}</td>
                <td className="p-4 font-medium">{c.title}</td>
                <td className="p-4">
                   <span className="px-2 py-1 rounded text-xs bg-gray-100">{c.status}</span>
                </td>
                <td className="p-4">
                  <select
                    className="border rounded p-1 text-sm"
                    value={c.status}
                    onChange={(e) => updateStatus(c.id, e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In-Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
