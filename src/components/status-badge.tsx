interface StatusBadgeProps {
    status: string
  }
  
  export default function StatusBadge({ status }: StatusBadgeProps) {
    const styles: Record<string, string> = {
      active: "bg-green-100 text-green-800 border border-green-200",
      pending: "bg-yellow-100 text-yellow-800 border border-yellow-200",
      "pending-confirmation": "bg-yellow-100 text-yellow-800 border border-yellow-200",
      completed: "bg-gray-100 text-gray-700 border border-gray-200",
      "pending-signature": "bg-blue-100 text-blue-800 border border-blue-200",
    }
  
    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${styles[status] || styles.pending}`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1).replace("-", " ")}
      </span>
    )
  }
  