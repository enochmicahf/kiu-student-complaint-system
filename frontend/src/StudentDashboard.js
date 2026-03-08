import React, { useEffect, useState } from 'react';
import api from './api';

const StudentDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [categories, setCategories] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ category_id: '', title: '', description: '', supporting_file_url: '' });
  const [feedbackData, setFeedbackData] = useState({ complaint_id: null, rating: 5, comments: '' });

  useEffect(() => {
    fetchComplaints();
    fetchCategories();
    fetchNotifications();
  }, []);

  const fetchComplaints = async () => {
    const res = await api.get('/complaints');
    setComplaints(res.data);
  };

  const fetchNotifications = async () => {
    const res = await api.get('/notifications');
    setNotifications(res.data);
  };

  const fetchCategories = async () => {
    const res = await api.get('/categories');
    setCategories(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/complaints', formData);
    setShowForm(false);
    fetchComplaints();
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    await api.post(`/complaints/${feedbackData.complaint_id}/feedback`, {
      rating: feedbackData.rating,
      comments: feedbackData.comments
    });
    setFeedbackData({ complaint_id: null, rating: 5, comments: '' });
    fetchComplaints();
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {notifications.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold mb-2">Notifications</h2>
          <div className="space-y-2">
            {notifications.map(n => (
              <div key={n.id} className={`p-3 rounded border ${n.is_read ? 'bg-gray-50' : 'bg-blue-50 border-blue-200'}`}>
                {n.message}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">My Complaints</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : 'New Complaint'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md mb-8 max-w-2xl">
          <div className="mb-4">
            <label className="block mb-1">Category</label>
            <select
              className="w-full border p-2 rounded"
              onChange={(e) => setFormData({...formData, category_id: e.target.value})}
              required
            >
              <option value="">Select Category</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="mb-4">
            <label className="block mb-1">Title</label>
            <input
              type="text" className="w-full border p-2 rounded"
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              required
            />
          </div>
          <div className="mb-4">
            <label className="block mb-1">Description</label>
            <textarea
              className="w-full border p-2 rounded h-32"
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              required
            ></textarea>
          </div>
          <div className="mb-4">
            <label className="block mb-1">Supporting File URL (Optional)</label>
            <input
              type="url" className="w-full border p-2 rounded"
              placeholder="https://example.com/file.pdf"
              onChange={(e) => setFormData({...formData, supporting_file_url: e.target.value})}
            />
          </div>
          <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Submit</button>
        </form>
      )}

      <div className="grid gap-4">
        {complaints.map(c => (
          <div key={c.id} className="bg-white p-4 rounded shadow-sm border-l-4 border-blue-500">
            <div className="flex justify-between">
              <h3 className="font-bold text-lg">{c.title}</h3>
              <span className={`px-2 py-1 rounded text-sm ${
                c.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                c.status === 'resolved' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
              }`}>{c.status}</span>
            </div>
            <p className="text-gray-600 text-sm mb-2">{c.category_name} | {new Date(c.created_at).toLocaleDateString()}</p>
            <p className="text-gray-800 mb-2">{c.description}</p>
            {c.supporting_file_url && (
              <p className="mb-4"><a href={c.supporting_file_url} target="_blank" rel="noreferrer" className="text-blue-600 text-sm hover:underline">View Attachment</a></p>
            )}

            {c.status === 'resolved' && !c.feedback && (
              <button
                onClick={() => setFeedbackData({...feedbackData, complaint_id: c.id})}
                className="text-blue-600 hover:underline text-sm font-bold"
              >
                Provide Feedback
              </button>
            )}

            {c.feedback && (
              <div className="mt-4 p-3 bg-gray-50 rounded">
                <p className="text-sm font-bold">Your Feedback:</p>
                <p className="text-sm">Rating: {c.feedback.rating}/5</p>
                <p className="text-sm">{c.feedback.comments}</p>
              </div>
            )}

            {feedbackData.complaint_id === c.id && (
              <form onSubmit={handleFeedbackSubmit} className="mt-4 p-4 border rounded bg-gray-50">
                <h4 className="font-bold mb-2">Submit Feedback</h4>
                <div className="mb-2">
                  <label className="block text-sm">Rating (1-5)</label>
                  <input
                    type="number" min="1" max="5"
                    className="border p-1 rounded w-16"
                    value={feedbackData.rating}
                    onChange={(e) => setFeedbackData({...feedbackData, rating: e.target.value})}
                  />
                </div>
                <div className="mb-2">
                  <label className="block text-sm">Comments</label>
                  <textarea
                    className="w-full border p-2 rounded text-sm"
                    value={feedbackData.comments}
                    onChange={(e) => setFeedbackData({...feedbackData, comments: e.target.value})}
                  ></textarea>
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="bg-blue-600 text-white px-3 py-1 rounded text-sm">Submit</button>
                  <button type="button" onClick={() => setFeedbackData({complaint_id: null})} className="text-gray-600 text-sm">Cancel</button>
                </div>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentDashboard;
