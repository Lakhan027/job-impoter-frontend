  import { useRouter } from "next/router";
  import useSWR from "swr";
  import axios from "axios";
  import Layout from "../../components/Layout";

  const fetcher = (url) => axios.get(url).then((res) => res.data);

  export default function ImportDetails() {
    const router = useRouter();
    const { id } = router.query;
    const { data, error, isLoading } = useSWR(
      id ? `/api/proxy/api/imports/${id}` : null,
      fetcher
    );

    if (error) return <Layout title="Import Detail">Failed to load</Layout>;
    if (isLoading) return <Layout title="Import Detail">Loading...</Layout>;

    const log = data;

    return (
      <Layout title="Import Detail">
        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="text-2xl font-bold mb-4">Import Summary</h2>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            <Card label="Total Fetched" value={log.totalFetched} />
            <Card label="Imported" value={log.totalImported} />
            <Card label="New Jobs" value={log.newJobs} />
            <Card label="Updated" value={log.updatedJobs} />
            <Card label="Failed Jobs" value={log.failedJobs?.length || 0} />
          </div>

          {log.failedJobs?.length > 0 && (
            <>
              <h3 className="text-lg font-semibold mb-2">Failed Jobs</h3>
              <table className="w-full border text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="p-2 text-left">GUID</th>
                    <th className="p-2 text-left">Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {log.failedJobs.map((f, i) => (
                    <tr key={i} className="border-t">
                      <td className="p-2">{f.guid || "-"}</td>
                      <td className="p-2 text-red-600">{f.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      </Layout>
    );
  }

  function Card({ label, value }) {
    return (
      <div className="bg-gray-100 p-3 rounded-lg text-center">
        <p className="text-gray-500 text-sm">{label}</p>
        <p className="text-lg font-semibold">{value}</p>
      </div>
    );
  }
