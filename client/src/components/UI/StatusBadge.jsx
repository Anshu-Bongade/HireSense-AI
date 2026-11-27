export default function StatusBadge({ status }) {
  const styles = {
    'Applied': 'bg-blue-50 text-blue-700',
    'Under Review': 'bg-amber-50 text-amber-700',
    'Shortlisted': 'bg-indigo-50 text-indigo-700',
    'Interview Scheduled': 'bg-violet-50 text-violet-700',
    'Selected': 'bg-green-50 text-green-700',
    'Rejected': 'bg-red-50 text-red-700',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-700'}`}>
      {status}
    </span>
  );
}
