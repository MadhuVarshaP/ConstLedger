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
      default: "bg-red-100 text-red-800 border border-red-200",
    }
    
    const displayStatus = status.toUpperCase() === "DEFAULT" ? "DEFAULT" : status
  
    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${styles[status] || styles.pending}`}
      >
        {displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1).replace("-", " ")}
      </span>
    )
  }
  