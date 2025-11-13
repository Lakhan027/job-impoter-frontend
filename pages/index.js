import { useState } from "react";
import useSWR from "swr";
import axios from "axios";
import Link from "next/link";
import { RefreshCcw, Clock, FileText } from "lucide-react";

const fetcher = (url) => axios.get(url).then((res) => res.data);

export default function ImportLogs() {
  const { data, error, mutate, isLoading } = useSWR(
    "/api/proxy/api/imports",
    fetcher
  );
  const [loading, setLoading] = useState(false);

  const handleStartImport = async () => {
    try {
      setLoading(true);
      await axios.post("/api/proxy/api/imports/start");
      mutate();
      alert("✅ Import started successfully!");
    } catch (err) {
      console.error(err);
      alert("❌ Failed to start import");
    } finally {
      setLoading(false);
    }
  };

  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center text-red-500 text-lg font-semibold">
        ❌ Failed to load import logs
      </div>
    );

  if (isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500 text-lg font-semibold">
        Loading...
      </div>
    );

  const imports = data?.items || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
              <FileText size={26} className="text-blue-600" />
              Job Import Logs
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Manage and track your job import activities
            </p>
          </div>

          <button
            onClick={handleStartImport}
            disabled={loading}
            className={`mt-4 md:mt-0 px-6 py-2.5 text-white rounded-xl shadow-md font-semibold transition-all duration-200 flex items-center gap-2 ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 active:scale-95"
            }`}
          >
            <RefreshCcw
              size={18}
              className={`${loading ? "animate-spin" : ""}`}
            />
            {loading ? "Starting..." : "Start Import"}
          </button>
        </div>

        {/* Logs Table */}
        <div className="bg-white/70 backdrop-blur-lg shadow-xl rounded-2xl overflow-hidden border border-gray-100">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-blue-100 to-purple-100">
              <tr>
                <th className="p-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                  <Clock className="inline mr-2 text-blue-600" size={16} />
                  Timestamp
                </th>
                <th className="p-3 text-center text-sm font-semibold text-gray-700 uppercase tracking-wider">
                  Total
                </th>
                <th className="p-3 text-center text-sm font-semibold text-gray-700 uppercase tracking-wider">
                  New
                </th>
                <th className="p-3 text-center text-sm font-semibold text-gray-700 uppercase tracking-wider">
                  Updated
                </th>
                <th className="p-3 text-center text-sm font-semibold text-gray-700 uppercase tracking-wider">
                  Failed
                </th>
                <th className="p-3 text-center text-sm font-semibold text-gray-700 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {imports.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center text-gray-500 py-6 font-medium"
                  >
                    No import history found.
                  </td>
                </tr>
              ) : (
                imports.map((log) => (
                  <tr
                    key={log._id}
                    className="hover:bg-blue-50/50 transition-all duration-200"
                  >
                    <td className="p-3 text-gray-700 font-medium">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="p-3 text-center text-gray-800 font-semibold">
                      {log.totalFetched || 0}
                    </td>
                    <td className="p-3 text-center">
                      <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                        {log.newJobs || 0}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
                        {log.updatedJobs || 0}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          (log.failedJobs?.length || 0) > 0
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {log.failedJobs?.length || 0}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <Link
                        href={`/imports/${log._id}`}
                        className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline transition"
                      >
                        View Details →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="text-center mt-10 text-gray-500 text-sm">
          © {new Date().getFullYear()} Job Importer Admin | Crafted with ❤️ by
          Lakhan
        </div>
      </div>
    </div>
  );
}
