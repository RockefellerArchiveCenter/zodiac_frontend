"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Alert from "./Alert";

// Construct fully qualified datatables URL
export function constructUrl(path) {
  const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL; // API base URL from .env file
  const apiUrl = new URL(
    `${baseURL.replace(/\/$/, "")}/${path.replace(/^\/+/, "")}`,
  ); // Construct full URL path
  apiUrl.searchParams.append("format", "datatables"); // Add datatables format parameter to existing search params
  return apiUrl.href;
}

// Construct columns from configuration
export function constructColumns(columnsConfig) {
  return columnsConfig.map((col) => {
    if (col.type === "link") {
      // Add ability to specify link in column data
      return {
        ...col,
        render: (data, type, row) => {
          const identifier = row[col.identifierKey];
          return `<a href="${col.linkPrefix}${identifier}">${data}</a>`;
        },
      };
    }
    return col;
  });
}

// Dynamic import of DataTable component (see https://datatables.net/forums/discussion/79941/)
const DataTable = dynamic(
  async () => {
    const dtReact = import("datatables.net-react");
    const dtNet = import(`datatables.net-dt`);

    const [reactMod, dtNetMod] = await Promise.all([dtReact, dtNet]);

    reactMod.default.use(dtNetMod.default);
    return reactMod.default;
  },
  {
    ssr: false, // Disable server-side rendering to avoid hydration issues
    loading: () => <p className="loading-text loading-dots">Loading table</p>,
  },
);

export default function Table({ apiPath, columnsConfig, order }) {
  const apiUrl = constructUrl(apiPath);
  const columns = constructColumns(columnsConfig);
  const [error, setError] = useState("");

  return (
    <>
      <div role="status">{error && <Alert message={error} />}</div>
      {!error && (
        <DataTable
          columns={columns}
          data={[]}
          className="table table-striped"
          options={{
            processing: true,
            paging: true,
            serverSide: true,
            ajax: {
              url: apiUrl,
              error: (jqXHR, textStatus, errorThrown) => {
                if (jqXHR.status == 0) {
                  setError(
                    `Could not fetch data from ${apiUrl}. Network error, check connection.`,
                  );
                } else {
                  setError(
                    `Could not fetch data from ${apiUrl}. ${jqXHR.status}: ${errorThrown}`,
                  );
                }
              },
            },
            searching: true,
            order: order,
            ordering: true,
            lengthMenu: [10, 25, 50, 100],
            language: {
              emptyTable: "No data available",
            },
            layout: {
              topEnd: {
                search: {
                  text: "Search all fields and identifiers",
                },
              },
            },
          }}
        >
          {/* datatables.net-react requires a child element */}
          <></>
        </DataTable>
      )}
    </>
  );
}
