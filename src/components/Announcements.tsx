import { useEffect, useState } from 'react';
import { Megaphone } from 'lucide-react';
import apiClient from '../api/client';

interface Announcement {
  id: number;
  title: string;
  message: string;
  created_by_username: string;
  created_at: string;
}

interface AnnouncementsProps {
  schoolId?: number | null;
  canPost?: boolean;
}

function Announcements({ schoolId, canPost = false }: AnnouncementsProps) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const fetchAnnouncements = async () => {
    try {
      const response = await apiClient.get('/announcements/');
      const filtered = schoolId
        ? response.data.filter((a: any) => a.school === schoolId)
        : response.data;
      setAnnouncements(filtered);
    } catch (err) {
      setError('Could not load announcements.');
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [schoolId]);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/announcements/', {
        title,
        message,
        school_id: schoolId,
      });
      setTitle('');
      setMessage('');
      setShowForm(false);
      fetchAnnouncements();
    } catch (err) {
      setError('Could not post announcement.');
    }
  };

  const fieldClass =
    'w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition';

  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide flex items-center gap-1.5">
          <Megaphone size={14} className="text-purple-600" />
          Announcements
        </h3>
        {canPost && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="text-xs bg-violet-600 text-white px-2.5 py-1 rounded-md font-medium hover:bg-violet-700 transition"
          >
            {showForm ? 'Cancel' : '+ New'}
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handlePost} className="bg-gray-50 border rounded-md p-3 mb-3 space-y-2">
          <input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={fieldClass}
          />
          <textarea
            placeholder="Message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className={fieldClass}
            rows={3}
          />
          <button
            type="submit"
            className="bg-violet-600 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-violet-700 transition"
          >
            Post
          </button>
        </form>
      )}

      {error && <p className="text-red-600 text-sm">{error}</p>}

      {announcements.length === 0 ? (
        <p className="text-sm text-gray-500">No announcements yet.</p>
      ) : (
        <ul className="space-y-3">
          {announcements.map((a) => (
            <li key={a.id} className="border border-purple-100 rounded-lg p-3 bg-white">
              <p className="text-sm font-medium text-gray-800">{a.title}</p>
              <p className="text-sm text-gray-600 mt-0.5">{a.message}</p>
              <p className="text-xs text-gray-400 mt-1">
                {a.created_by_username} · {new Date(a.created_at).toLocaleDateString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Announcements;